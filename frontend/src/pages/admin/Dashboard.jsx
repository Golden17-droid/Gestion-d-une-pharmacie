import { useState, useEffect } from 'react';
import { Users, Pill, ShoppingCart, AlertTriangle, TrendingUp, TrendingDown, Calendar, Clock, RefreshCw } from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import api from '../../services/api';

export default function AdminDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDashboardData = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const response = await api.get('/dashboard/stats');
            setData(response.data);
            setError(null);
        } catch (err) {
            console.error('Erreur chargement dashboard:', err);
            if (!isSilent) setError('Impossible de charger les statistiques.');
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        // Rafraîchissement automatique toutes les 5 secondes
        const interval = setInterval(() => fetchDashboardData(true), 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading && !data) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <RefreshCw className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                <p className="text-gray-500 animate-pulse font-medium">Analyse des données en cours...</p>
            </div>
        );
    }

    if (error && !data) {
        return (
            <div className="bg-red-50 border border-red-100 p-10 rounded-2xl text-center">
                <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-red-900">Une erreur est survenue</h3>
                <p className="text-red-600 mb-6">{error || 'Données indisponibles'}</p>
                <button
                    onClick={fetchDashboardData}
                    className="bg-red-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-red-700 transition-colors"
                >
                    Réessayer
                </button>
            </div>
        );
    }

    const { summary, sales, recentActivity } = data;
    const weeklyData = sales.weekly;
    const maxSales = Math.max(...weeklyData.map(d => d.revenue), 1000); // 1000 pour éviter division par zero

    // Calcul des tendances
    const revenueTrend = sales.lastMonth.revenue > 0
        ? Math.round(((sales.month.revenue - sales.lastMonth.revenue) / sales.lastMonth.revenue) * 100)
        : 0;

    const transactionTrend = sales.lastMonth.count > 0
        ? Math.round(((sales.month.count - sales.lastMonth.count) / sales.lastMonth.count) * 100)
        : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400">Bienvenue, Administrateur</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Médicaments"
                    value={summary.totalMedicines.toLocaleString()}
                    icon={Pill}
                    color="blue"
                />
                <StatCard
                    title="Total Pharmaciens"
                    value={summary.totalPharmacists.toLocaleString()}
                    icon={Users}
                    color="green"
                />
                <StatCard
                    title="Revenue Aujourd'hui"
                    value={`Ar ${summary.todayRevenue.toLocaleString()}`}
                    icon={ShoppingCart}
                    color="yellow"
                    trend={revenueTrend}
                />
                <StatCard
                    title="Alertes Stock"
                    value={summary.lowStockCount.toLocaleString()}
                    icon={AlertTriangle}
                    color="red"
                />
            </div>

            {/* Graphique + Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Graphique des ventes */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">Ventes des 7 derniers jours</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Performance en temps réel</p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">Ar {sales.weekly.reduce((acc, curr) => acc + parseFloat(curr.revenue), 0).toLocaleString()}</p>
                            <p className={`text-sm flex items-center justify-end gap-1 ${revenueTrend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {revenueTrend >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                {Math.abs(revenueTrend)}% vs mois dernier
                            </p>
                        </div>
                    </div>

                    {/* Bar Chart */}
                    <div className="flex items-end justify-between gap-2 h-48 mt-4 px-2">
                        {weeklyData.map((data, index) => (
                            <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                <div className="w-full flex flex-col items-center">
                                    <span className="text-[10px] text-gray-400 mb-1">
                                        {data.revenue >= 1000 ? `${(data.revenue / 1000).toFixed(0)}k` : data.revenue}
                                    </span>
                                    <div
                                        className={`w-full max-w-[30px] rounded-t-lg transition-all duration-500 cursor-pointer border dark:border-gray-800 ${index === weeklyData.length - 1 ? 'bg-blue-600 shadow-md' : 'bg-blue-300 dark:bg-blue-900/40 hover:bg-blue-400 dark:hover:bg-blue-600/50'
                                            }`}
                                        style={{ height: `${Math.max((data.revenue / maxSales) * 140, 4)}px` }}
                                        title={`${data.transactions} transactions - Ar ${data.revenue.toLocaleString()}`}
                                    ></div>
                                </div>
                                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{data.day}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Résumé rapide */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Résumé du Mois</h3>
                    <div className="space-y-4">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
                            <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Chiffre d'affaires</p>
                            <p className="text-2xl font-bold text-blue-900 dark:text-blue-200">Ar {sales.month.revenue.toLocaleString()}</p>
                            <p className={`text-xs flex items-center gap-1 mt-1 ${revenueTrend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {revenueTrend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {Math.abs(revenueTrend)}% vs mois dernier
                            </p>
                        </div>
                        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-900/30">
                            <p className="text-sm text-green-600 dark:text-green-400 mb-1">Transactions</p>
                            <p className="text-2xl font-bold text-green-900 dark:text-green-200">{sales.month.count}</p>
                            <p className={`text-xs flex items-center gap-1 mt-1 ${transactionTrend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                <TrendingUp className="w-3 h-3" /> {transactionTrend}% vs mois dernier
                            </p>
                        </div>
                        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-900/30">
                            <p className="text-sm text-purple-600 dark:text-purple-400 mb-1">Panier Moyen</p>
                            <p className="text-2xl font-bold text-purple-900 dark:text-purple-200">
                                Ar {sales.month.count > 0 ? (sales.month.revenue / sales.month.count).toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0}
                            </p>
                            <p className="text-xs text-purple-600 dark:text-purple-400/70 mt-1 italic">Basé sur les ventes du mois</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Médicaments + Activité */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Médicaments */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Top Médicaments Vendus (Ce mois)</h3>
                    <div className="space-y-4">
                        {sales.topMedicines.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400 italic text-center py-10">Aucune vente enregistrée ce mois-ci</p>
                        ) : (
                            sales.topMedicines.map((med, index) => (
                                <div key={index} className="flex items-center gap-4 group">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-transform group-hover:scale-110 ${index === 0 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-500 shadow-sm border border-yellow-200 dark:border-yellow-900/50' :
                                        index === 1 ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600' :
                                            index === 2 ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-500 border border-orange-100 dark:border-orange-900/50' :
                                                'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                                        }`}>
                                        {index + 1}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{med.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{med.sold} unités vendues</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-900 dark:text-white">Ar {parseFloat(med.revenue).toLocaleString()}</p>
                                        <div className="w-24 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full mt-1 overflow-hidden">
                                            <div
                                                className="h-full bg-blue-500 rounded-full"
                                                style={{ width: `${(med.revenue / sales.topMedicines[0].revenue) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Activité Récente */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Activité Récente</h3>
                    <div className="space-y-6">
                        {recentActivity.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400 italic text-center py-10">Aucune activité récente</p>
                        ) : (
                            recentActivity.map((activity, index) => (
                                <div key={index} className="flex items-start gap-4 relative">
                                    {index !== recentActivity.length - 1 && (
                                        <div className="absolute left-4 top-10 bottom-0 w-px bg-gray-100 dark:bg-gray-700"></div>
                                    )}
                                    <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center p-1.5 ${activity.type === 'sale' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                                        activity.type === 'restock' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                            'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                        }`}>
                                        {activity.type === 'sale' ? <ShoppingCart className="w-4 h-4" /> : <RefreshCw className="w-4 h-4" />}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-900 dark:text-gray-100">
                                            <span className="font-bold">{activity.user}</span> {activity.action}
                                            {activity.amount && <span className="font-bold text-green-600 dark:text-green-400"> {activity.amount}</span>}
                                            {activity.item && <span className="font-medium text-blue-600 dark:text-blue-400"> ({activity.item})</span>}
                                        </p>
                                        <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 mt-1">
                                            <Clock className="w-3 h-3" /> {new Date(activity.time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} • {new Date(activity.time).toLocaleDateString('fr-FR')}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
