import { useState, useEffect } from 'react';
import { Download, FileText, Calendar, TrendingUp, ShoppingCart, Package, Users, Filter, Loader2 } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Rapports() {
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [salesData, setSalesData] = useState({
        totalRevenue: 0,
        totalTransactions: 0,
        averageBasket: 0,
        totalProductsSold: 0,
        topProducts: [],
        dailySales: [],
        byPharmacist: []
    });
    const [stockData, setStockData] = useState({
        totalProducts: 0,
        lowStock: 0,
        outOfStock: 0,
        expiringIn30Days: 0,
        totalValue: 0,
    });

    // Charger les données
    const fetchReportData = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/reports/stats', {
                params: { startDate: dateRange.start, endDate: dateRange.end }
            });
            setSalesData(response.data.salesData);
            setStockData(response.data.stockData);
        } catch (err) {
            console.error('Erreur chargement rapports:', err);
            setError('Erreur lors du chargement des données');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReportData();
    }, [dateRange]);

    const [exportingType, setExportingType] = useState(null); // 'excel' | 'pdf' | null

    const handleExport = (format) => {
        const token = localStorage.getItem('token');
        if (!token) {
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Vous devez être connecté pour exporter.'
            });
            return;
        }

        const url = `/api/reports/export/${format}?startDate=${dateRange.start}&endDate=${dateRange.end}&token=${token}`;

        // Déclencher le téléchargement dans la fenêtre actuelle
        // Comme le backend envoie "Content-Disposition: attachment", la page ne changera pas
        window.location.href = url;

        Swal.fire({
            icon: 'success',
            title: 'Export réussi !',
            text: `Le fichier ${format.toUpperCase()} a été téléchargé.`,
            timer: 2000,
            showConfirmButton: false
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                <span className="ml-2 text-gray-600">Chargement des rapports...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                {error}
                <button onClick={fetchReportData} className="ml-4 underline">Réessayer</button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Rapports & Statistiques</h1>
                    <p className="text-gray-500 dark:text-gray-400">Analysez les performances de votre pharmacie</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => handleExport('pdf')}
                        disabled={exportingType !== null}
                        className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                    >
                        {exportingType === 'pdf' ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                        Export PDF
                    </button>
                </div>
            </div>

            {/* Filtres */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filtres:</span>
                </div>
                <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <input
                        type="date"
                        value={dateRange.start}
                        onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                        className="px-3 py-1.5 bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white dark:[color-scheme:dark]"
                    />
                    <span className="text-gray-400 dark:text-gray-500">à</span>
                    <input
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                        className="px-3 py-1.5 bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white dark:[color-scheme:dark]"
                    />
                </div>
            </div>

            {/* Stats principales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-5 rounded-xl text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm">Chiffre d'Affaires</p>
                            <p className="text-2xl font-bold mt-1">Ar {salesData.totalRevenue.toLocaleString()}</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-blue-200" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 p-5 rounded-xl text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm">Transactions</p>
                            <p className="text-2xl font-bold mt-1">{salesData.totalTransactions}</p>
                        </div>
                        <ShoppingCart className="w-8 h-8 text-green-200" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-5 rounded-xl text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm">Panier Moyen</p>
                            <p className="text-2xl font-bold mt-1">Ar {salesData.averageBasket.toLocaleString()}</p>
                        </div>
                        <Package className="w-8 h-8 text-purple-200" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-5 rounded-xl text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-100 text-sm">Produits Vendus</p>
                            <p className="text-2xl font-bold mt-1">{salesData.totalProductsSold}</p>
                        </div>
                        <Package className="w-8 h-8 text-orange-200" />
                    </div>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Produits */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Top 5 Produits Vendus</h3>
                    <div className="space-y-4">
                        {salesData.topProducts.length > 0 ? salesData.topProducts.map((product, index) => (
                            <div key={index} className="flex items-center gap-4">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${index === 0 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                                    index === 1 ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400' :
                                        index === 2 ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                                            'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                                    }`}>
                                    {index + 1}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900 dark:text-white">{product.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{product.quantity} vendus</p>
                                </div>
                                <p className="font-bold text-gray-900 dark:text-white">Ar {product.revenue.toLocaleString()}</p>
                            </div>
                        )) : (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-4">Aucune vente sur cette période</p>
                        )}
                    </div>
                </div>

                {/* Ventes par jour */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Ventes Récentes par Jour</h3>
                    <div className="space-y-3">
                        {salesData.dailySales.length > 0 ? salesData.dailySales.map((day, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">{new Date(day.date).toLocaleDateString('fr-FR')}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{day.transactions} transactions</p>
                                </div>
                                <p className="font-bold text-green-600 dark:text-green-400">Ar {day.amount.toLocaleString()}</p>
                            </div>
                        )) : (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-4">Aucune vente récente</p>
                        )}
                    </div>
                </div>

                {/* Performance Pharmaciens */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" /> Performance par Pharmacien
                    </h3>
                    <div className="space-y-4">
                        {salesData.byPharmacist.length > 0 ? salesData.byPharmacist.map((pharmacist, index) => (
                            <div key={index}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                                            {pharmacist.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <span className="font-medium text-gray-900 dark:text-white">{pharmacist.name}</span>
                                    </div>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{pharmacist.transactions} ventes</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 dark:bg-blue-400 rounded-full"
                                            style={{ width: `${salesData.totalRevenue > 0 ? (pharmacist.sales / salesData.totalRevenue) * 100 : 0}% ` }}
                                        ></div>
                                    </div>
                                    <span className="text-sm font-bold text-gray-900 dark:text-white w-28 text-right">
                                        Ar {pharmacist.sales.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        )) : (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-4">Aucun pharmacien</p>
                        )}
                    </div>
                </div>

                {/* État du Stock */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">État du Stock</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <p className="text-sm text-blue-600 dark:text-blue-400">Total Produits</p>
                            <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">{stockData.totalProducts}</p>
                        </div>
                        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                            <p className="text-sm text-yellow-600 dark:text-yellow-400">Stock Faible</p>
                            <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-300">{stockData.lowStock}</p>
                        </div>
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                            <p className="text-sm text-red-600 dark:text-red-400">Rupture</p>
                            <p className="text-2xl font-bold text-red-900 dark:text-red-300">{stockData.outOfStock}</p>
                        </div>
                        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                            <p className="text-sm text-orange-600 dark:text-orange-400">Expire {"<"} 30j</p>
                            <p className="text-2xl font-bold text-orange-900 dark:text-orange-300">{stockData.expiringIn30Days}</p>
                        </div>
                    </div>
                    <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Valeur Totale du Stock</p>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">Ar {stockData.totalValue.toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
