import { useState, useEffect } from 'react';
import { AlertTriangle, Calendar, Trash2, Search, ArrowRight, RefreshCw, Package } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';

export default function ExpiryManagement() {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [expiringItems, setExpiringItems] = useState([]);
    const [quarantinedItems, setQuarantinedItems] = useState([]);
    const [loadingExpiring, setLoadingExpiring] = useState(true);
    const [loadingQuarantine, setLoadingQuarantine] = useState(true);
    const [processing, setProcessing] = useState(false);

    // Charger les médicaments expirés (strictement périmés, days=0)
    const fetchExpiring = async () => {
        try {
            setLoadingExpiring(true);
            const response = await api.get('/medicines/expiring?days=0');
            setExpiringItems(response.data.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement des médicaments expirés:', error);
        } finally {
            setLoadingExpiring(false);
        }
    };

    // Charger les articles en quarantaine
    const fetchQuarantine = async () => {
        try {
            setLoadingQuarantine(true);
            const response = await api.get('/quarantine/pending');
            setQuarantinedItems(response.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement de la quarantaine:', error);
        } finally {
            setLoadingQuarantine(false);
        }
    };

    useEffect(() => {
        fetchExpiring();
        fetchQuarantine();
    }, []);

    const handleQuarantine = async (item) => {
        if (!user?.id) {
            Swal.fire({
                icon: 'warning',
                title: 'Session expirée',
                text: 'Veuillez vous reconnecter',
                confirmButtonColor: '#0d9488'
            });
            return;
        }

        const result = await Swal.fire({
            title: 'Mise en quarantaine',
            html: `Mettre les lots périmés de <b>${item.name}</b> en quarantaine ?<br/><small>Seules les boîtes expirées seront déplacées.</small>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, mettre en quarantaine',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            setProcessing(true);
            try {
                await api.post('/quarantine', {
                    medicine_id: item.id,
                    reason: 'Périmé',
                    batch_number: item.code,
                    added_by: user.id
                });

                await fetchExpiring();
                await fetchQuarantine();

                Swal.fire({
                    icon: 'success',
                    title: 'Mis en quarantaine',
                    text: `Les lots périmés de ${item.name} ont bien été déplacés.`,
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Erreur:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: error.response?.data?.message || 'Erreur lors de la mise en quarantaine',
                    confirmButtonColor: '#0d9488'
                });
            } finally {
                setProcessing(false);
            }
        }
    };

    const handleDestroy = async (item) => {
        const result = await Swal.fire({
            title: 'Confirmer la destruction',
            html: `Marquer <b>${item.medicine_name}</b> comme détruit ?<br/><small>Cette action est irréversible.</small>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, détruire',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            try {
                await api.put(`/quarantine/${item.id}/destroy`);
                await fetchQuarantine();
                await fetchExpiring();

                Swal.fire({
                    icon: 'success',
                    title: 'Détruit',
                    text: 'L\'article a été marqué comme détruit.',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Erreur:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: 'Erreur lors du marquage',
                    confirmButtonColor: '#0d9488'
                });
            }
        }
    };

    const handleDestroyAll = async () => {
        const result = await Swal.fire({
            title: 'Tout détruire',
            html: `Détruire <b>tous les ${quarantinedItems.length} article(s)</b> en quarantaine ?<br/><small>Cette action est irréversible.</small>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, tout détruire',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            setProcessing(true);
            try {
                const response = await api.put('/quarantine/destroy-all');
                await fetchQuarantine();
                await fetchExpiring();

                Swal.fire({
                    icon: 'success',
                    title: 'Destruction complète',
                    text: response.data.message || 'Tous les articles ont été détruits.',
                    timer: 2500,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Erreur:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: error.response?.data?.message || 'Erreur lors de la destruction',
                    confirmButtonColor: '#0d9488'
                });
            } finally {
                setProcessing(false);
            }
        }
    };

    // Filtrer les médicaments expirés
    const filteredExpiring = expiringItems.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Calculer les jours restants avant expiration
    const getDaysUntilExpiry = (expiryDate) => {
        const today = new Date();
        const expiry = new Date(expiryDate);
        const diffTime = expiry - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const getExpiryColor = (days) => {
        if (days <= 0) return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30';
        if (days <= 30) return 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30';
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30';
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion des Périmés & Quarantaine</h1>
                    <p className="text-gray-500 dark:text-gray-400">Suivi des dates d'expiration et retraits de stock</p>
                </div>
                <button
                    onClick={() => { fetchExpiring(); fetchQuarantine(); }}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                    title="Rafraîchir"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Section Alertes Expiration */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-orange-50 dark:bg-orange-900/20">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-orange-800 dark:text-orange-400">
                                <AlertTriangle className="w-5 h-5" />
                                <h2 className="font-bold">Médicaments Périmés</h2>
                            </div>
                            <span className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                                {expiringItems.length} article(s)
                            </span>
                        </div>
                    </div>

                    <div className="p-4">
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <input
                                type="text"
                                placeholder="Rechercher un produit..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                        </div>

                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {loadingExpiring ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">Chargement...</div>
                            ) : filteredExpiring.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                    Aucun médicament périmé en rayon
                                </div>
                            ) : (
                                filteredExpiring.map((item) => {
                                    const daysLeft = getDaysUntilExpiry(item.expiry_date);
                                    return (
                                        <div key={item.id} className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900 dark:text-white">{item.name}</p>
                                                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {new Date(item.expiry_date).toLocaleDateString('fr-FR')}
                                                    </span>
                                                    <span>Code: {item.code}</span>
                                                    <span>Qté: {item.stock}</span>
                                                </div>
                                                <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${getExpiryColor(daysLeft)}`}>
                                                    {daysLeft <= 0 ? 'Expiré' : `${daysLeft} jours restants`}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => handleQuarantine(item)}
                                                disabled={processing}
                                                className="p-2 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors disabled:opacity-50"
                                                title="Mettre en quarantaine"
                                            >
                                                <ArrowRight className="w-5 h-5" />
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Section Quarantaine */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-red-50 dark:bg-red-900/20">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-red-800 dark:text-red-400">
                                <Trash2 className="w-5 h-5" />
                                <h2 className="font-bold">Zone de Quarantaine</h2>
                            </div>
                            <span className="text-sm text-red-600 dark:text-red-400 font-medium">
                                {quarantinedItems.length} article(s)
                            </span>
                        </div>
                    </div>

                    <div className="p-4">
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {loadingQuarantine ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">Chargement...</div>
                            ) : quarantinedItems.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    Aucun article en quarantaine
                                </div>
                            ) : (
                                quarantinedItems.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{item.medicine_name}</p>
                                            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                <span>Code: {item.medicine_code || item.batch_number}</span>
                                                <span className="text-red-600 dark:text-red-400 font-medium">{item.reason}</span>
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                Par: {item.added_by_name} - {new Date(item.created_at).toLocaleDateString('fr-FR')}
                                            </div>
                                        </div>
                                        <div className="text-right flex items-center gap-2">
                                            <div>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">{item.quantity}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">unités</p>
                                            </div>
                                            <button
                                                onClick={() => handleDestroy(item)}
                                                className="p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                                title="Marquer comme détruit"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {quarantinedItems.length > 0 && (
                        <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                            <button
                                onClick={handleDestroyAll}
                                disabled={processing}
                                className="w-full py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                                {processing ? 'Destruction en cours...' : `Tout détruire (${quarantinedItems.length})`}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
