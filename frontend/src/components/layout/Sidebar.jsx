import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Pill, Truck, ShoppingCart, LogOut, FileText, UserCheck, BarChart3, AlertTriangle, ShoppingBag, MessageSquare, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import Swal from 'sweetalert2';
import { useSidebar } from '../../context/SidebarContext';

export default function Sidebar({ role }) {
    const location = useLocation();
    const { logout } = useAuth();
    const { isSidebarOpen, closeSidebar } = useSidebar();

    const adminLinks = [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
        { name: 'Pharmaciens', path: '/admin/users', icon: Users },
        { name: 'Médicaments', path: '/admin/medicines', icon: Pill },
        { name: 'Fournisseurs', path: '/admin/suppliers', icon: Truck },
        { name: 'Réapprovisionnement', path: '/admin/restock', icon: Truck },
        { name: 'Historique Ventes', path: '/admin/sales', icon: ShoppingCart },
        { name: 'Messages', path: '/admin/messages', icon: MessageSquare },
        { name: 'Rapports', path: '/admin/rapports', icon: BarChart3 },
    ];

    const pharmacistLinks = [
        { name: 'Dashboard', path: '/pharmacist', icon: LayoutDashboard },
        { name: 'Nouvelle Vente', path: '/pharmacist/pos', icon: ShoppingCart },
        { name: 'Mes Ventes', path: '/pharmacist/sales', icon: FileText },
        { name: 'Périmés & Quarantaine', path: '/pharmacist/expiry', icon: AlertTriangle },

        { name: 'Messages', path: '/pharmacist/communication', icon: MessageSquare },
        { name: 'Réapprovisionnement', path: '/pharmacist/restock', icon: Truck },
    ];

    const links = role === 'admin' ? adminLinks : pharmacistLinks;

    return (
        <>
            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <div className={cn(
                "h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300 transform",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
            )}>
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                        <Pill className="w-8 h-8" />
                        <span className="text-xl font-bold dark:text-white">PharmaCare</span>
                    </div>
                    {/* Close button for mobile */}
                    <button onClick={closeSidebar} className="md:hidden text-gray-500 hover:text-gray-700">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {links.map((link) => {
                        const Icon = link.icon;
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={closeSidebar} // Close sidebar on link click (mobile)
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-blue-50 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
                                )}
                            >
                                <Icon className="w-5 h-5" />
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-100 dark:border-gray-800">
                    <button
                        onClick={async () => {
                            const result = await Swal.fire({
                                title: 'Déconnexion',
                                text: "Voulez-vous vraiment vous déconnecter ?",
                                icon: 'warning',
                                showCancelButton: true,
                                confirmButtonColor: '#d33',
                                cancelButtonColor: '#3085d6',
                                confirmButtonText: 'Oui, me déconnecter',
                                cancelButtonText: 'Annuler'
                            });

                            if (result.isConfirmed) {
                                logout();
                                const Toast = Swal.mixin({
                                    toast: true,
                                    position: 'top-end',
                                    showConfirmButton: false,
                                    timer: 3000,
                                    timerProgressBar: true
                                });
                                Toast.fire({
                                    icon: 'success',
                                    title: 'Déconnecté avec succès'
                                });
                            }
                        }}
                        className="flex items-center gap-3 px-4 py-3 w-full text-left text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        Déconnexion
                    </button>
                </div>
            </div>
        </>
    );
}
