import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl, cn } from './lib/utils';
import { useAuth } from './context/AuthContext';

import {
  LayoutDashboard,
  Users,
  Pill,
  Package,
  ShoppingCart,
  TruckIcon,
  AlertCircle,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children, currentPageName }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Mock alerts for now, but in a real app these would come from an API or context
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'stock_faible', medicine_name: 'Paracétamol', current_stock: 3, minimum_stock: 10, is_read: false },
    { id: 2, type: 'expiration', medicine_name: 'Amoxicilline', days_until_expiration: 5, is_read: false }
  ]);
  const unreadCount = alerts.filter(a => !a.is_read).length;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  const adminNavItems = [
    { name: 'Tableau de bord', path: 'Dashboard', icon: LayoutDashboard },
    { name: 'Pharmaciens', path: 'Pharmacists', icon: Users },
    { name: 'Médicaments', path: 'Medicines', icon: Pill },
    { name: 'Fournisseurs', path: 'Suppliers', icon: Package },
    { name: 'Approvisionnements', path: 'RestockRequests', icon: TruckIcon },
    { name: 'Ventes', path: 'Sales', icon: ShoppingCart },
    // { name: 'Alertes', path: 'Alerts', icon: AlertCircle },
  ];

  const pharmacistNavItems = [
    { name: 'Tableau de bord', path: 'PharmacistDashboard', icon: LayoutDashboard },
    { name: 'Vendre', path: 'Sell', icon: ShoppingCart },
    { name: 'Mes Ventes', path: 'MySales', icon: ShoppingCart },
    { name: 'Demander Appro', path: 'RequestRestock', icon: TruckIcon },
    // { name: 'Alertes', path: 'PharmacistAlerts', icon: AlertCircle },
  ];

  const navItems = isAdmin ? adminNavItems : pharmacistNavItems;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex transition-colors">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-gray-800 border-r border-slate-200 dark:border-gray-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 shadow-xl lg:shadow-none",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="h-20 flex items-center px-8 border-b border-slate-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 flex items-center justify-center shadow-lg shadow-teal-200 dark:shadow-teal-900/30">
                <Pill className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">PharmaGest</h1>
                <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">PRO EDITION</p>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
            <div className="text-xs font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-4 px-4">Menu Principal</div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPageName === item.path;
              return (
                <Link
                  key={item.path}
                  to={createPageUrl(item.path)}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                    isActive
                      ? "bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 font-semibold shadow-sm ring-1 ring-teal-100 dark:ring-teal-900/50"
                      : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-700/50 hover:text-slate-900 dark:hover:text-white"
                  )}
                >
                  <Icon className={cn("h-5 w-5 transition-colors", isActive ? "text-teal-600 dark:text-teal-400" : "text-slate-400 dark:text-gray-500 group-hover:text-slate-600 dark:group-hover:text-gray-300")} />
                  <span>{item.name}</span>
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-500" />}
                </Link>
              );
            })}
          </div>

          {/* User Profile in Sidebar (Mobile/Tablet only or alternative design) */}
          <div className="p-4 border-t border-slate-100 dark:border-gray-800 lg:hidden">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-gray-900/50">
              <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-700 dark:text-teal-400 font-bold">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{user?.name || 'Utilisateur'}</p>
                <p className="text-xs text-slate-500 dark:text-gray-400 truncate">{user?.email || 'email@example.com'}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-slate-200 dark:border-gray-800 sticky top-0 z-40 px-4 lg:px-8 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden -ml-2 hover:bg-slate-100 dark:hover:bg-gray-700"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-6 w-6 text-slate-600 dark:text-gray-300" />
            </Button>
            <h2 className="text-xl font-semibold text-slate-800 dark:text-white hidden sm:block">
              {navItems.find(i => i.path === currentPageName)?.name || 'Tableau de bord'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-700 rounded-full w-10 h-10">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0 rounded-xl shadow-xl border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800">
                <div className="p-4 border-b border-slate-100 dark:border-gray-700 flex justify-between items-center bg-slate-50/50 dark:bg-gray-900/50 rounded-t-xl">
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Notifications</h3>
                  {unreadCount > 0 && <Badge variant="secondary" className="bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900/30 border-0">{unreadCount} nouvelles</Badge>}
                </div>
                <div className="max-h-[300px] overflow-y-auto py-2">
                  {alerts.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-gray-400 text-sm">
                      <Bell className="h-8 w-8 mx-auto mb-3 text-slate-300 dark:text-gray-600" />
                      Aucune notification
                    </div>
                  ) : (
                    alerts.map(alert => (
                      <DropdownMenuItem key={alert.id} className="px-4 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-700/50 focus:bg-slate-50 dark:focus:bg-gray-700/50">
                        <div className="flex gap-3">
                          <div className={cn("mt-1 w-2 h-2 rounded-full shrink-0", alert.type === 'stock_faible' ? 'bg-orange-500' : 'bg-red-500')} />
                          <div>
                            <p className="text-sm font-medium text-slate-800 dark:text-white">{alert.medicine_name}</p>
                            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                              {alert.type === 'stock_faible'
                                ? `Stock critique: ${alert.current_stock} (min: ${alert.minimum_stock})`
                                : `Expire dans ${alert.days_until_expiration} jours`
                              }
                            </p>
                          </div>
                        </div>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="pl-2 pr-4 py-1.5 h-auto rounded-full hover:bg-slate-100 dark:hover:bg-gray-700 border border-transparent hover:border-slate-200 dark:hover:border-gray-600 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-medium shadow-sm">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="hidden md:block text-left">
                      <p className="text-sm font-medium text-slate-700 dark:text-gray-200 leading-none">{user?.name || 'Utilisateur'}</p>
                      <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 leading-none">{isAdmin ? 'Administrateur' : 'Pharmacien'}</p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-slate-400 hidden md:block" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-2">
                <DropdownMenuLabel className="text-xs font-normal text-slate-500 dark:text-gray-400 px-2 py-1.5">Mon Compte</DropdownMenuLabel>
                <DropdownMenuItem className="rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-700/50 focus:bg-slate-50 dark:focus:bg-gray-700/50">
                  <Settings className="h-4 w-4 mr-2 text-slate-500 dark:text-gray-400" />
                  Paramètres
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1 bg-slate-100 dark:bg-gray-700" />
                <DropdownMenuItem onClick={handleLogout} className="rounded-lg cursor-pointer text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 focus:text-red-700 dark:focus:text-red-300 focus:bg-red-50 dark:focus:bg-red-900/20">
                  <LogOut className="h-4 w-4 mr-2" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto animate-in fade-in duration-500 slide-in-from-bottom-4">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

