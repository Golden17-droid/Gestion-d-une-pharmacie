import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Mail, User, Eye, Lock, Loader2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function UsersPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Charger les utilisateurs depuis l'API
    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users');
            setUsers(response.data.data);
        } catch (error) {
            console.error('Erreur lors du chargement des utilisateurs:', error);
            setError('Erreur lors du chargement des utilisateurs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Filtrer les utilisateurs - exclure l'admin principal (admin@gmail.com)
    const filteredUsers = users
        .filter(user => user.email !== 'admin@gmail.com') // Exclure l'admin principal
        .filter(user =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
        );

    const [formData, setFormData] = useState({
        name: '', email: '', role: 'pharmacien', status: 'active', password: '', confirmPassword: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [showPasswordReset, setShowPasswordReset] = useState(false);

    const handleEdit = (user) => {
        setFormData({ ...user, password: '', confirmPassword: '' });
        setIsEditing(true);
        setEditId(user.id);
        setShowPasswordReset(false);
        setError('');
        setIsModalOpen(true);
    };

    const handleView = (user) => {
        setSelectedUser(user);
        setIsViewModalOpen(true);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Êtes-vous sûr ?',
            text: "Cette action est irréversible !",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer !',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/users/${id}`);
                setUsers(users.filter(u => u.id !== id));
                Swal.fire({
                    icon: 'success',
                    title: 'Supprimé !',
                    text: 'L\'utilisateur a été supprimé.',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Erreur lors de la suppression:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: 'Erreur lors de la suppression de l\'utilisateur',
                    confirmButtonColor: '#0d9488'
                });
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            if (isEditing) {
                // Mettre à jour l'utilisateur
                const response = await api.put(`/users/${editId}`, {
                    name: formData.name,
                    email: formData.email,
                    role: formData.role,
                    status: formData.status
                });

                // Si le mot de passe doit être changé
                if (showPasswordReset && formData.password) {
                    if (formData.password !== formData.confirmPassword) {
                        setError('Les mots de passe ne correspondent pas');
                        setSubmitting(false);
                        return;
                    }
                    await api.put(`/users/${editId}/password`, { password: formData.password });
                }

                setUsers(users.map(u => u.id === editId ? response.data.data : u));
            } else {
                // Créer un nouvel utilisateur
                if (formData.password !== formData.confirmPassword) {
                    setError('Les mots de passe ne correspondent pas');
                    setSubmitting(false);
                    return;
                }

                const response = await api.post('/users', {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                    status: formData.status
                });

                setUsers([response.data.data, ...users]);
            }

            setIsModalOpen(false);
            setIsEditing(false);
            setFormData({ name: '', email: '', role: 'pharmacien', status: 'active', password: '', confirmPassword: '' });
        } catch (error) {
            console.error('Erreur:', error);
            setError(error.response?.data?.message || 'Une erreur est survenue');
        } finally {
            setSubmitting(false);
        }
    };

    const openNewModal = () => {
        setFormData({ name: '', email: '', role: 'pharmacien', status: 'active', password: '', confirmPassword: '' });
        setIsEditing(false);
        setShowPasswordReset(true);
        setError('');
        setIsModalOpen(true);
    };


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pharmaciens & Utilisateurs</h1>
                    <p className="text-gray-500 dark:text-gray-400">Gérez le personnel de votre pharmacie</p>
                </div>
                <button
                    onClick={openNewModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Ajouter un Pharmacien
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Rechercher des pharmaciens..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
                            <span className="ml-2 text-gray-500 dark:text-gray-400">Chargement...</span>
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-3">Nom</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Rôle</th>
                                    <th className="px-6 py-3">Statut</th>
                                    <th className="px-6 py-3">Date d'ajout</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors text-gray-700 dark:text-gray-300">
                                        <td className="px-6 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <span className="font-medium text-gray-900 dark:text-white">{user.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-3 text-gray-500 dark:text-gray-400">{user.email}</td>
                                        <td className="px-6 py-3">
                                            <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-medium capitalize">
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${user.status === 'active' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-green-600 dark:bg-green-500' : 'bg-red-600 dark:bg-red-500'}`}></span>
                                                {user.status === 'active' ? 'Actif' : 'Inactif'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-gray-500 dark:text-gray-400">
                                            {user.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR') : '-'}
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => handleView(user)} className="p-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Voir détails">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleEdit(user)} className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors" title="Modifier">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(user.id)} className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors" title="Supprimer">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Edit/Create Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEditing ? "Modifier l'Utilisateur" : "Ajouter un Nouveau Pharmacien"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nom Complet</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                placeholder="Jean Dupont"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Adresse Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                placeholder="jean@pharma.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rôle</label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                            >
                                <option value="pharmacien">Pharmacien</option>
                                <option value="admin">Administrateur</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Statut du compte</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                            >
                                <option value="active">Actif (Accès autorisé)</option>
                                <option value="blocked">Inactif (Accès refusé)</option>
                            </select>
                        </div>
                    </div>

                    {isEditing && (
                        <div className="flex items-center gap-2 py-2">
                            <input
                                type="checkbox"
                                id="resetPassword"
                                checked={showPasswordReset}
                                onChange={(e) => setShowPasswordReset(e.target.checked)}
                                className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                            />
                            <label htmlFor="resetPassword" class="text-sm text-gray-700 dark:text-gray-300">Modifier le mot de passe</label>
                        </div>
                    )}

                    {(showPasswordReset || !isEditing) && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    {isEditing ? "Nouveau mot de passe" : "Mot de passe"}
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                        placeholder="••••••••"
                                        required={!isEditing}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirmer le mot de passe</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                    <input
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                        placeholder="••••••••"
                                        required={!isEditing}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg font-medium transition-colors"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                        >
                            {isEditing ? "Mettre à jour" : "Créer le compte"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* View Details Modal - Enterprise Design */}
            <Modal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                title="Dossier Pharmaceutique Utilisateur"
                size="70"
            >
                {selectedUser && (
                    <div className="bg-white dark:bg-gray-800 -m-6">
                        {/* Header with quick stats */}
                        <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-none mb-2">{selectedUser.name}</h3>
                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="flex items-center gap-1.5 font-mono">
                                        <Mail className="w-3.5 h-3.5" />
                                        {selectedUser.email}
                                    </span>
                                    <span className="text-gray-300 dark:text-gray-600">|</span>
                                    <span className="flex items-center gap-1.5">
                                        <span className={`w-2 h-2 rounded-full ${selectedUser.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                        <span className="uppercase tracking-wide text-xs font-semibold">{selectedUser.status === 'active' ? 'ACTIF' : 'INACTIF'}</span>
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`inline-block px-3 py-1 rounded border text-xs font-bold uppercase tracking-wider ${selectedUser.role === 'admin'
                                    ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800'
                                    : 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                                    }`}>
                                    {selectedUser.role}
                                </span>
                                <p className="text-xs text-gray-400 mt-2 font-mono">ID: #{selectedUser.id.toString().padStart(5, '0')}</p>
                            </div>
                        </div>

                        {/* Data Grid */}
                        <div className="p-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                                {/* Informational Section */}
                                <div>
                                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-3 mb-4 flex items-center gap-2">
                                        <User className="w-3.5 h-3.5" />
                                        Informations Personnelles
                                    </h4>
                                    <dl className="space-y-4">
                                        <div className="grid grid-cols-3 gap-4">
                                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Nom Complet</dt>
                                            <dd className="col-span-2 text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-1">{selectedUser.name}</dd>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</dt>
                                            <dd className="col-span-2 text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-1 font-mono">{selectedUser.email}</dd>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Créé le</dt>
                                            <dd className="col-span-2 text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-1 font-mono">
                                                {selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleDateString('fr-FR') : '-'}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                {/* Security Section */}
                                <div>
                                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-3 mb-4 flex items-center gap-2">
                                        <Lock className="w-3.5 h-3.5" />
                                        Sécurité & Accès
                                    </h4>
                                    <dl className="space-y-4">
                                        <div className="grid grid-cols-3 gap-4">
                                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Rôle Accès</dt>
                                            <dd className="col-span-2 text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-1 capitalize">{selectedUser.role}</dd>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">État du compte</dt>
                                            <dd className="col-span-2 text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-1">
                                                {selectedUser.status === 'active'
                                                    ? <span className="text-emerald-600 dark:text-emerald-400 font-medium">Opérationnel</span>
                                                    : <span className="text-red-600 dark:text-red-400 font-medium">Verrouillé</span>
                                                }
                                            </dd>
                                        </div>
                                        <div className="mt-6 p-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                                            {selectedUser.role === 'admin'
                                                ? "Cet utilisateur possède les privilèges d'administrateur complets sur le système."
                                                : "Cet utilisateur a un accès restreint aux fonctionnalités de vente et de stock."}
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="bg-gray-50 dark:bg-gray-800/80 px-8 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                            <button
                                onClick={() => setIsViewModalOpen(false)}
                                className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors shadow-sm"
                            >
                                Fermer
                            </button>
                            <button
                                onClick={() => {
                                    setIsViewModalOpen(false);
                                    handleEdit(selectedUser);
                                }}
                                className="px-4 py-2 bg-gray-900 dark:bg-blue-600 border border-transparent text-white rounded text-sm font-medium hover:bg-gray-800 dark:hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
                            >
                                <Edit2 className="w-3.5 h-3.5" />
                                Modifier le Compte
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
