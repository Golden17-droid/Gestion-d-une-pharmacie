import { useState, useEffect } from 'react';
import { ShoppingCart, Truck, AlertTriangle, Plus, TrendingUp, Clock, Pill, Target, MessageSquare, RefreshCw, Calendar } from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function PharmacistDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Objectif journalier (modifiable ou fixe)
    const objectifJournalier = 60000;

    const fetchDashboardData = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const response = await api.get('/dashboard/pharmacist-stats');
            setData(response.data);
            setError(null);
        } catch (err) {
            console.error('Erreur chargement dashboard pharmacien:', err);
            if (!isSilent) setError('Impossible de charger les données.');
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(() => fetchDashboardData(true), 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading && !data) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <RefreshCw className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                <p className="text-gray-500 animate-pulse font-medium">Préparation du comptoir...</p>
            </div>
        );
    }

    if (error && !data) {
        return (
            <div className="bg-red-50 border border-red-100 p-10 rounded-2xl text-center">
                <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-red-900">Une erreur est survenue</h3>
                <p className="text-red-600 mb-6">{error}</p>
                <button
                    onClick={() => fetchDashboardData()}
                    className="bg-red-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-red-700 transition-colors"
                >
                    Réessayer
                </button>
            </div>
        );
    }

    const { summary, performance, recentSales } = data;
    const maxAmount = Math.max(...performance.map(d => d.amount)) || 10000;
    const progressPercent = Math.min((summary.todayTotal / objectifJournalier) * 100, 100);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Pharmacien</h1>
                    <p className="text-gray-500 dark:text-gray-400">Prêt à effectuer des ventes ?</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Mes Ventes Aujourd'hui"
                    value={`Ar ${summary.todayTotal.toLocaleString()}`}
                    icon={ShoppingCart}
                    color="blue"
                />
                <StatCard
                    title="Mes Demandes en Attente"
                    value={summary.pendingRestocks.toString()}
                    icon={Truck}
                    color="yellow"
                />
                <StatCard
                    title="Alertes Critiques"
                    value={summary.criticalAlerts.toString()}
                    icon={AlertTriangle}
                    color="red"
                />
            </div>

            {/* Objectif + Mini graphique */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Objectif journalier */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="font-bold text-gray-900 dark:text-white">Objectif du Jour</h3>
                    </div>

                    <div className="mb-4">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-500 dark:text-gray-400">Progression</span>
                            <span className="font-medium text-gray-900 dark:text-white">{progressPercent.toFixed(0)}%</span>
                        </div>
                        <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ${progressPercent >= 100 ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]' :
                                    progressPercent >= 70 ? 'bg-blue-500' :
                                        progressPercent >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                style={{ width: `${progressPercent}%` }}
                            ></div>
                        </div>
                    </div>

                    <div className="flex justify-between text-sm">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400">Réalisé</p>
                            <p className="font-bold text-gray-900 dark:text-white">Ar {summary.todayTotal.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-gray-500 dark:text-gray-400">Objectif</p>
                            <p className="font-bold text-gray-900 dark:text-white">Ar {objectifJournalier.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Mini graphique semaine */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900 dark:text-white">Mes Ventes des 7 derniers jours</h3>
                        <div className="flex items-center gap-1 text-sm text-gray-400 dark:text-gray-500">
                            <TrendingUp className="w-4 h-4" />
                            <span>Mise à jour automatique</span>
                        </div>
                    </div>

                    <div className="flex items-end justify-between gap-3 h-32 px-2">
                        {performance.map((data, index) => {
                            const isToday = index === performance.length - 1;
                            return (
                                <div key={index} className="flex-1 flex flex-col items-center gap-2 group relative">
                                    {/* Tooltip visible au hover */}
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 font-medium">
                                        Ar {data.amount.toLocaleString()}
                                    </div>
                                    <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                        {data.amount > 0 ? `${(data.amount / 1000).toFixed(0)}k` : '-'}
                                    </span>
                                    <div
                                        className={`w-full max-w-[40px] rounded-t-lg transition-all duration-500 ${isToday ? 'bg-blue-600 shadow-md shadow-blue-500/20' : data.amount > 0 ? 'bg-blue-200 dark:bg-blue-900/40 group-hover:bg-blue-300 dark:group-hover:bg-blue-800/60' : 'bg-gray-100 dark:bg-gray-700'
                                            }`}
                                        style={{ height: `${data.amount > 0 ? (data.amount / maxAmount) * 80 : 10}px` }}
                                    ></div>
                                    <span className={`text-[10px] font-bold ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
                                        {data.day}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Actions + Ventes récentes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Actions Rapides */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Actions Rapides</h3>
                    <div className="space-y-3">
                        <Link to="/pharmacist/pos" className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl transition-all text-blue-700 dark:text-blue-400 font-medium group border border-transparent dark:border-blue-900/30">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg group-hover:bg-blue-200 dark:group-hover:bg-blue-800/60 transition-colors">
                                <ShoppingCart className="w-5 h-5" />
                            </div>
                            <span>Nouvelle Vente</span>
                        </Link>
                        <Link to="/pharmacist/restock" className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-xl transition-all text-green-700 dark:text-green-400 font-medium group border border-transparent dark:border-green-900/30">
                            <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg group-hover:bg-green-200 dark:group-hover:bg-green-800/60 transition-colors">
                                <Truck className="w-5 h-5" />
                            </div>
                            <span>Demander Réappro</span>
                        </Link>
                        <Link to="/pharmacist/expiry" className="flex items-center gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/40 rounded-xl transition-all text-orange-700 dark:text-orange-400 font-medium group border border-transparent dark:border-orange-900/30">
                            <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg group-hover:bg-orange-200 dark:group-hover:bg-orange-800/60 transition-colors">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <span>Vérifier Périmés</span>
                        </Link>
                        <Link to="/pharmacist/notifications" className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 rounded-xl transition-all text-purple-700 dark:text-purple-400 font-medium group border border-transparent dark:border-purple-900/30">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg group-hover:bg-purple-200 dark:group-hover:bg-purple-800/60 transition-colors">
                                <Bell className="w-5 h-5" />
                            </div>
                            <span>Notifications</span>
                        </Link>
                    </div>
                </div>

                {/* Ventes récentes du jour */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-gray-900 dark:text-white">Mes Ventes Récentes (Aujourd'hui)</h3>
                        <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-bold border dark:border-blue-800/50">
                            {summary.todayTotal.toLocaleString()} Ar au total
                        </span>
                    </div>

                    {recentSales.length > 0 ? (
                        <div className="space-y-4">
                            {recentSales.map((sale) => (
                                <div key={sale.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-600">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center shadow-sm border border-gray-100 dark:border-gray-700">
                                            <Pill className="w-6 h-6 text-blue-500 dark:text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white">Vente #{sale.id} - {sale.items || 'Client de passage'}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                                                <Clock className="w-3 h-3" /> {new Date(sale.time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-600 dark:text-green-400">Ar {sale.amount.toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}

                        </div>
                    ) : (
                        <div className="text-center text-gray-500 dark:text-gray-400 py-16">
                            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 dark:border-gray-700">
                                <ShoppingCart className="w-10 h-10 text-gray-300 dark:text-gray-500" />
                            </div>
                            <p className="font-medium text-gray-700 dark:text-gray-300">Aucune vente enregistrée aujourd'hui</p>
                            <Link to="/pharmacist/pos" className="text-blue-600 dark:text-blue-400 font-bold hover:underline mt-2 inline-block">
                                Commencer une vente maintenant
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Import manquant (Bell)
import { Bell } from 'lucide-react';
