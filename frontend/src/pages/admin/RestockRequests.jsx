import { useState, useEffect } from 'react';
import { Check, X, Truck, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function RestockRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Charger les demandes depuis l'API
    const fetchRequests = async () => {
        try {
            setLoading(true);
            const response = await api.get('/restock');
            setRequests(response.data);
            setError(null);
        } catch (err) {
            console.error('Erreur lors du chargement des demandes:', err);
            setError('Impossible de charger les demandes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleAction = async (id, action) => {
        try {
            if (action === 'approve') {
                await api.put(`/restock/${id}/approve`);
                Swal.fire({
                    icon: 'success',
                    title: 'Approuvé !',
                    text: 'La demande a été approuvée et le stock mis à jour.',
                    timer: 2000,
                    showConfirmButton: false
                });
            } else {
                await api.put(`/restock/${id}/reject`);
                Swal.fire({
                    icon: 'info',
                    title: 'Rejeté',
                    text: 'La demande de réapprovisionnement a été rejetée.',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
            // Recharger les demandes
            fetchRequests();
        } catch (err) {
            console.error('Erreur:', err);
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Erreur lors du traitement de la demande',
                confirmButtonColor: '#0d9488'
            });
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Chargement des demandes...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-red-500">{error}</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Validation des Réapprovisionnements</h1>
                    <p className="text-gray-500 dark:text-gray-400">Approuver ou rejeter les demandes de stock des pharmaciens</p>
                </div>
                <button
                    onClick={fetchRequests}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="Rafraîchir"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                            <tr>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Pharmacien</th>
                                <th className="px-6 py-3">Médicament</th>
                                <th className="px-6 py-3">Quantité</th>
                                <th className="px-6 py-3">Date Expiration</th>
                                <th className="px-6 py-3">Statut</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {requests.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                        Aucune demande de réapprovisionnement
                                    </td>
                                </tr>
                            ) : (
                                requests.map((req) => (
                                    <tr key={req.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-3 text-gray-500 dark:text-gray-400">
                                            {req.created_at ? new Date(req.created_at).toLocaleDateString('fr-FR') : '-'}
                                        </td>
                                        <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{req.pharmacist_name}</td>
                                        <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{req.medicine_name}</td>
                                        <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{req.quantity}</td>
                                        <td className="px-6 py-3">
                                            {req.expiry_date ? (
                                                <span className="font-medium text-blue-600 dark:text-blue-400">
                                                    {new Date(req.expiry_date).toLocaleDateString('fr-FR')}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 dark:text-gray-500 italic">Non renseignée</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border
                                                ${req.status === 'pending' ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800' :
                                                    req.status === 'approved' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' :
                                                        'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'}`}>
                                                {req.status === 'pending' ? 'En attente' : req.status === 'approved' ? 'Approuvé' : 'Rejeté'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            {req.status === 'pending' && (
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleAction(req.id, 'approve')}
                                                        className="p-1.5 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg border border-transparent hover:border-green-200 dark:hover:border-green-800 transition-all"
                                                        title="Approuver et Mettre à jour le Stock"
                                                    >
                                                        <Check className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(req.id, 'reject')}
                                                        className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg border border-transparent hover:border-red-200 dark:hover:border-red-800 transition-all"
                                                        title="Rejeter"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
