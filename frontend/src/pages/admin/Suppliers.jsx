import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Phone, Mail, MapPin, Eye, User, Building } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Suppliers() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Charger les fournisseurs depuis l'API
    const fetchSuppliers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/suppliers');
            setSuppliers(response.data);
            setError(null);
        } catch (err) {
            console.error('Erreur lors du chargement des fournisseurs:', err);
            setError('Impossible de charger les fournisseurs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const filteredSuppliers = suppliers.filter(sup =>
        sup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sup.contact && sup.contact.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const [formData, setFormData] = useState({
        name: '', contact: '', phone: '', email: '', address: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    const handleEdit = (supplier) => {
        setFormData({
            name: supplier.name || '',
            contact: supplier.contact || '',
            phone: supplier.phone || '',
            email: supplier.email || '',
            address: supplier.address || ''
        });
        setIsEditing(true);
        setEditId(supplier.id);
        setIsModalOpen(true);
    };

    const handleView = (supplier) => {
        setSelectedSupplier(supplier);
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
                await api.delete(`/suppliers/${id}`);
                setSuppliers(suppliers.filter(s => s.id !== id));
                Swal.fire({
                    icon: 'success',
                    title: 'Supprimé !',
                    text: 'Le fournisseur a été supprimé.',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (err) {
                console.error('Erreur lors de la suppression:', err);
                Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: 'Erreur lors de la suppression du fournisseur',
                    confirmButtonColor: '#0d9488'
                });
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                const response = await api.put(`/suppliers/${editId}`, formData);
                setSuppliers(suppliers.map(s => s.id === editId ? response.data : s));
            } else {
                const response = await api.post('/suppliers', formData);
                setSuppliers([...suppliers, response.data]);
            }
            setIsModalOpen(false);
            setIsEditing(false);
            setFormData({ name: '', contact: '', phone: '', email: '', address: '' });
            fetchSuppliers();

            Swal.fire({
                icon: 'success',
                title: 'Succès !',
                text: `Le fournisseur a été ${isEditing ? 'mis à jour' : 'ajouté'} avec succès.`,
                timer: 2000,
                showConfirmButton: false
            });
        } catch (err) {
            console.error('Erreur lors de la sauvegarde:', err);
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Erreur lors de la sauvegarde du fournisseur',
                confirmButtonColor: '#0d9488'
            });
        }
    };

    const openNewModal = () => {
        setFormData({ name: '', contact: '', phone: '', email: '', address: '' });
        setIsEditing(false);
        setIsModalOpen(true);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Chargement des fournisseurs...</div>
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
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fournisseurs</h1>
                    <p className="text-gray-500 dark:text-gray-400">Gérez les fournisseurs de médicaments</p>
                </div>
                <button
                    onClick={openNewModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Ajouter un Fournisseur
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Rechercher des fournisseurs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                    {filteredSuppliers.map((sup) => (
                        <div key={sup.id} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-6 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-gray-900/20 transition-shadow group relative">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{sup.name}</h3>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 bg-white dark:bg-gray-800 pl-2">
                                    <button onClick={() => handleView(sup)} className="p-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Voir détails"><Eye className="w-4 h-4" /></button>
                                    <button onClick={() => handleEdit(sup)} className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors" title="Modifier"><Edit2 className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(sup.id)} className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors" title="Supprimer"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>

                            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center shrink-0">
                                        <span className="font-bold text-gray-400 dark:text-gray-500">{sup.contact ? sup.contact.charAt(0) : '?'}</span>
                                    </div>
                                    <span>{sup.contact || '-'}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                                        <Phone className="w-4 h-4" />
                                    </div>
                                    <span className="font-mono">{sup.phone || '-'}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center shrink-0 text-green-600 dark:text-green-400">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <span>{sup.email || '-'}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center shrink-0 text-orange-600 dark:text-orange-400">
                                        <MapPin className="w-4 h-4" />
                                    </div>
                                    <span className="truncate">{sup.address || '-'}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEditing ? "Modifier le Fournisseur" : "Ajouter un Nouveau Fournisseur"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nom de l'Entreprise</label>
                        <div className="relative">
                            <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                placeholder="ex. PharmaDist"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Personne de Contact</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="text"
                                    value={formData.contact}
                                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Téléphone</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Adresse</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <textarea
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                rows="3"
                            ></textarea>
                        </div>
                    </div>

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
                            {isEditing ? "Mettre à jour" : "Enregistrer"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* View Details Modal - Enterprise Design */}
            <Modal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                title="Fiche Partenaire Commercial"
                size="70"
            >
                {selectedSupplier && (
                    <div className="bg-white dark:bg-gray-800 -m-6">
                        {/* Header Section */}
                        <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-start">
                            <div className="flex gap-5">
                                <div className="w-14 h-14 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded flex items-center justify-center text-lg font-bold text-gray-700 dark:text-gray-300 shadow-sm">
                                    {selectedSupplier.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-none mb-2">{selectedSupplier.name}</h3>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                        <span className="flex items-center gap-1.5">
                                            <User className="w-3.5 h-3.5" />
                                            {selectedSupplier.contact || '-'}
                                        </span>
                                        <span className="text-gray-300 dark:text-gray-600">|</span>
                                        <span className="uppercase tracking-wide text-xs font-semibold text-gray-500 dark:text-gray-400">Fournisseur Agréé</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="inline-flex items-center px-3 py-1 rounded border text-xs font-bold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 uppercase tracking-wider">
                                    Vérifié
                                </span>
                            </div>
                        </div>

                        {/* Contact Information Grid */}
                        <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700 border-b border-gray-200 dark:border-gray-700">
                            <div className="p-8 space-y-6">
                                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Coordonnées</h4>
                                <dl className="space-y-4">
                                    <div>
                                        <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Téléphone Principal</dt>
                                        <dd className="text-sm font-medium text-gray-900 dark:text-white font-mono flex items-center gap-2">
                                            <Phone className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                                            {selectedSupplier.phone || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Email Professionnel</dt>
                                        <dd className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                            <Mail className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                                            {selectedSupplier.email || '-'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            <div className="p-8 space-y-6">
                                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Localisation & Activité</h4>
                                <dl className="space-y-4">
                                    <div>
                                        <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Siège Social</dt>
                                        <dd className="text-sm font-medium text-gray-900 dark:text-white flex items-start gap-2">
                                            <MapPin className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500 mt-0.5" />
                                            {selectedSupplier.address || '-'}
                                        </dd>
                                    </div>
                                </dl>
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
                                    handleEdit(selectedSupplier);
                                }}
                                className="px-4 py-2 bg-gray-900 dark:bg-blue-600 border border-transparent text-white rounded text-sm font-medium hover:bg-gray-800 dark:hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
                            >
                                <Edit2 className="w-3.5 h-3.5" />
                                Modifier
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
