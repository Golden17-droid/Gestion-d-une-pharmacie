import { useState, useEffect } from 'react';
import { Search, Send, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Restock() {
    const [requests, setRequests] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const [selectedMedicineId, setSelectedMedicineId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [expiryDate, setExpiryDate] = useState('');

    // Récupérer l'ID utilisateur depuis le localStorage (connecté)
    const getUserId = () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.id;
    };

    // Charger les médicaments
    const fetchMedicines = async () => {
        try {
            const response = await api.get('/medicines');
            setMedicines(response.data.data || []);
        } catch (err) {
            console.error('Erreur chargement médicaments:', err);
        }
    };

    // Charger les demandes du pharmacien connecté
    const fetchMyRequests = async () => {
        try {
            setLoading(true);
            const userId = getUserId();
            if (userId) {
                const response = await api.get(`/restock/user/${userId}`);
                setRequests(response.data);
            }
            setError(null);
        } catch (err) {
            console.error('Erreur chargement demandes:', err);
            setError('Impossible de charger vos demandes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedicines();
        fetchMyRequests();
    }, []);

    const handleRequest = async (e) => {
        e.preventDefault();
        if (!selectedMedicineId || !quantity || !expiryDate) {
            Swal.fire({
                icon: 'warning',
                title: 'Formulaire incomplet',
                text: 'Veuillez remplir tous les champs (Médicament, Quantité et Date d\'expiration)',
                confirmButtonColor: '#0d9488'
            });
            return;
        }

        const userId = getUserId();
        if (!userId) {
            Swal.fire({
                icon: 'warning',
                title: 'Session expirée',
                text: 'Veuillez vous reconnecter',
                confirmButtonColor: '#0d9488'
            });
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/restock', {
                user_id: userId,
                medicine_id: parseInt(selectedMedicineId),
                quantity: parseInt(quantity),
                expiry_date: expiryDate
            });

            setSelectedMedicineId('');
            setQuantity('');
            setExpiryDate('');

            Swal.fire({
                icon: 'success',
                title: 'Demande envoyée !',
                text: 'Votre demande de réapprovisionnement a été envoyée à l\'administrateur.',
                timer: 2000,
                showConfirmButton: false
            });

            fetchMyRequests();
        } catch (err) {
            console.error('Erreur:', err);
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Erreur lors de l\'envoi de la demande',
                confirmButtonColor: '#0d9488'
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500 dark:text-gray-400">Chargement...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Demandes de Réapprovisionnement</h1>
                <p className="text-gray-500 dark:text-gray-400">Demander du nouveau stock à l'administrateur</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Request Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-bold text-gray-900 dark:text-white mb-4">Nouvelle Demande</h3>
                        <form onSubmit={handleRequest} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Médicament</label>
                                <select
                                    value={selectedMedicineId}
                                    onChange={(e) => setSelectedMedicineId(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    required
                                >
                                    <option value="">Sélectionner un Médicament</option>
                                    {medicines.map(med => (
                                        <option key={med.id} value={med.id}>
                                            {med.name} (Stock: {med.stock})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantité</label>
                                    <input
                                        type="number"
                                        value={quantity}
                                        onChange={(e) => setQuantity(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                                        placeholder="ex. 100"
                                        min="1"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date Expiration</label>
                                    <input
                                        type="date"
                                        value={expiryDate}
                                        onChange={(e) => setExpiryDate(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark]"
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-sm active:scale-[0.98]"
                            >
                                <Send className="w-4 h-4" />
                                {submitting ? 'Envoi...' : 'Envoyer la Demande'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Request History */}
                <div className="lg:col-span-2">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="font-bold text-gray-900 dark:text-white">Historique des Demandes</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                    <tr>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3">Médicament</th>
                                        <th className="px-6 py-3">Quantité</th>
                                        <th className="px-6 py-3">Statut</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {requests.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                                Aucune demande encore
                                            </td>
                                        </tr>
                                    ) : (
                                        requests.map((req) => (
                                            <tr key={req.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                <td className="px-6 py-3 text-gray-500 dark:text-gray-400">
                                                    {req.created_at ? new Date(req.created_at).toLocaleDateString('fr-FR') : '-'}
                                                </td>
                                                <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{req.medicine_name}</td>
                                                <td className="px-6 py-3 text-gray-900 dark:text-gray-300">{req.quantity}</td>
                                                <td className="px-6 py-3">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                                                        ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                                            req.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                                                'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                                                        {req.status === 'pending' && <AlertTriangle className="w-3 h-3" />}
                                                        {req.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                                                        {req.status === 'rejected' && <XCircle className="w-3 h-3" />}
                                                        {req.status === 'pending' ? 'En attente' : req.status === 'approved' ? 'Approuvé' : 'Rejeté'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
