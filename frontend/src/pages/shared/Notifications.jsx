import { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Package, CheckCircle, RefreshCw, Filter, Search } from 'lucide-react';
import api from '../../services/api';

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, warning, danger, success
    const [searchTerm, setSearchTerm] = useState('');

    const fetchNotifications = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const response = await api.get('/notifications');
            setNotifications(response.data.notifications);
        } catch (error) {
            console.error('Erreur chargement notifications:', error);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // Rafraîchissement automatique toutes les 5 secondes
        const interval = setInterval(() => fetchNotifications(true), 5000);
        return () => clearInterval(interval);
    }, []);

    const filteredNotifications = notifications.filter(notif => {
        const matchesFilter = filter === 'all' || notif.type === filter;
        const matchesSearch = notif.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            notif.desc.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getIcon = (type) => {
        switch (type) {
            case 'warning': return AlertTriangle;
            case 'danger': return AlertTriangle;
            case 'success': return CheckCircle;
            default: return Bell;
        }
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case 'warning': return 'Attention';
            case 'danger': return 'Critique';
            case 'success': return 'Succès';
            default: return 'Information';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Centre de Notifications</h1>
                    <p className="text-gray-500 dark:text-gray-400">Consultez l'historique complet des alertes et rappels</p>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                    <input
                        type="text"
                        placeholder="Rechercher une notification..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <Filter className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="flex-1 md:w-48 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="all">Tous les types</option>
                        <option value="danger">Critique (Rouge)</option>
                        <option value="warning">Attention (Orange)</option>
                        <option value="success">Information (Vert)</option>
                    </select>
                </div>
            </div>

            {/* Notifications Display */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                {loading ? (
                    <div className="p-20 text-center">
                        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">Chargement de vos alertes...</p>
                    </div>
                ) : filteredNotifications.length === 0 ? (
                    <div className="p-20 text-center">
                        <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Bell className="w-8 h-8 text-gray-300 dark:text-gray-500" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Aucune notification</h3>
                        <p className="text-gray-500 dark:text-gray-400">Il n'y a aucune alerte correspondant à vos critères.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50 dark:divide-gray-700">
                        {filteredNotifications.map((notif) => {
                            const Icon = getIcon(notif.type);
                            return (
                                <div key={notif.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
                                    <div className="flex gap-6">
                                        <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${notif.type === 'warning' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' :
                                            notif.type === 'danger' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                                                'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                            }`}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold mb-1 ${notif.type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' :
                                                        notif.type === 'danger' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' :
                                                            'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                                        }`}>
                                                        {getTypeLabel(notif.type)}
                                                    </span>
                                                    <h3 className="font-bold text-gray-900 dark:text-white text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                        {notif.title}
                                                    </h3>
                                                </div>
                                                <span className="text-sm text-gray-400 dark:text-gray-500 whitespace-nowrap">{notif.time}</span>
                                            </div>
                                            <p className="text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">{notif.desc}</p>


                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
