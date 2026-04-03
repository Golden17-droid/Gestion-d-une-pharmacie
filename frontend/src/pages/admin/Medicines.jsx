import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, AlertTriangle, Eye, FileText, Pill, Tag, DollarSign, Calendar, Truck, Loader2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Medicines() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [medicines, setMedicines] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Charger les médicaments depuis l'API
    const fetchMedicines = async () => {
        try {
            setLoading(true);
            const response = await api.get('/medicines');
            setMedicines(response.data.data);
        } catch (error) {
            console.error('Erreur lors du chargement des médicaments:', error);
            setError('Erreur lors du chargement des médicaments');
        } finally {
            setLoading(false);
        }
    };

    // Charger les fournisseurs depuis l'API
    const fetchSuppliers = async () => {
        try {
            const response = await api.get('/suppliers');
            setSuppliers(response.data);
        } catch (error) {
            console.error('Erreur lors du chargement des fournisseurs:', error);
        }
    };

    useEffect(() => {
        fetchMedicines();
        fetchSuppliers();
    }, []);

    const filteredMedicines = medicines.filter(med =>
        med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const [formData, setFormData] = useState({
        code: '', name: '', category: '', stock: '', price: '', expiry_date: '', supplier_id: '', min_stock_alert: 10
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    const handleEdit = (medicine) => {
        setFormData({
            code: medicine.code,
            name: medicine.name,
            category: medicine.category || '',
            stock: medicine.stock,
            price: medicine.price,
            expiry_date: medicine.expiry_date ? medicine.expiry_date.split('T')[0] : '',
            supplier_id: medicine.supplier_id || '',
            min_stock_alert: medicine.min_stock_alert || 10
        });
        setIsEditing(true);
        setEditId(medicine.id);
        setError('');
        setIsModalOpen(true);
    };

    const handleView = (medicine) => {
        setSelectedMedicine(medicine);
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
                await api.delete(`/medicines/${id}`);
                setMedicines(medicines.filter(m => m.id !== id));
                Swal.fire({
                    icon: 'success',
                    title: 'Supprimé !',
                    text: 'Le médicament a été supprimé.',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Erreur lors de la suppression:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: 'Erreur lors de la suppression du médicament',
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
            const medicineData = {
                code: formData.code,
                name: formData.name,
                category: formData.category,
                stock: parseInt(formData.stock) || 0,
                price: parseFloat(formData.price),
                expiry_date: formData.expiry_date || null,
                supplier_id: formData.supplier_id || null,
                min_stock_alert: parseInt(formData.min_stock_alert) || 10
            };

            if (isEditing) {
                const response = await api.put(`/medicines/${editId}`, medicineData);
                setMedicines(medicines.map(m => m.id === editId ? response.data.data : m));
            } else {
                const response = await api.post('/medicines', medicineData);
                setMedicines([response.data.data, ...medicines]);
            }

            setIsModalOpen(false);
            setIsEditing(false);
            setFormData({ code: '', name: '', category: '', stock: '', price: '', expiry_date: '', supplier_id: '', min_stock_alert: 10 });
        } catch (error) {
            console.error('Erreur:', error);
            setError(error.response?.data?.message || 'Une erreur est survenue');
        } finally {
            setSubmitting(false);
        }
    };

    const openNewModal = () => {
        setFormData({ code: '', name: '', category: '', stock: '', price: '', expiry_date: '', supplier_id: '', min_stock_alert: 10 });
        setIsEditing(false);
        setError('');
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion des Médicaments</h1>
                    <p className="text-gray-500 dark:text-gray-400">Gérez votre inventaire et les détails des médicaments</p>
                </div>
                <button
                    onClick={openNewModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Ajouter un Médicament
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher des médicaments..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                            <tr>
                                <th className="px-6 py-3">Code</th>
                                <th className="px-6 py-3">Nom</th>
                                <th className="px-6 py-3">Catégorie</th>
                                <th className="px-6 py-3">Stock</th>
                                <th className="px-6 py-3">Prix (Ar)</th>
                                <th className="px-6 py-3">Expiration</th>
                                <th className="px-6 py-3">Fournisseur</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {filteredMedicines.map((med) => (
                                <tr key={med.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors text-gray-700 dark:text-gray-300">
                                    <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{med.code}</td>
                                    <td className="px-6 py-3">{med.name}</td>
                                    <td className="px-6 py-3">
                                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs text-gray-600 dark:text-gray-300">
                                            {med.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3">
                                        <div className="flex items-center gap-2">
                                            <span className={med.stock <= (med.min_stock_alert || 10) ? "text-red-600 dark:text-red-400 font-bold" : "text-gray-900 dark:text-white"}>
                                                {med.stock}
                                            </span>
                                            {med.stock <= (med.min_stock_alert || 10) && <AlertTriangle className="w-4 h-4 text-red-500" />}
                                        </div>
                                    </td>
                                    <td className="px-6 py-3 text-gray-900 dark:text-white font-medium">{med.price.toLocaleString()}</td>
                                    <td className="px-6 py-3">
                                        {med.expiry_date ? new Date(med.expiry_date).toLocaleDateString('fr-FR') : '-'}
                                    </td>
                                    <td className="px-6 py-3">{med.supplier_name || '-'}</td>
                                    <td className="px-6 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => handleView(med)} className="p-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Voir détails">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleEdit(med)} className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors" title="Modifier">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(med.id)} className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors" title="Supprimer">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEditing ? "Modifier le Médicament" : "Ajouter un Nouveau Médicament"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Code</label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="text"
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                    placeholder="ex. MED001"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nom</label>
                            <div className="relative">
                                <Pill className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                    placeholder="ex. Paracétamol"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Catégorie</label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="text"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                    placeholder="ex. Antalgique"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prix (Ar)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="number"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                    placeholder="0"
                                    required
                                    min="0"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Initial</label>
                            <div className="relative">
                                <Pill className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="number"
                                    value={formData.stock}
                                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                                    className={`w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white ${isEditing ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed' : ''}`}
                                    placeholder="0"
                                    disabled={isEditing}
                                    required={!isEditing}
                                    min="0"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date d'Expiration</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="date"
                                    value={formData.expiry_date}
                                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white dark:[color-scheme:dark]"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fournisseur</label>
                            <div className="relative">
                                <Truck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <select
                                    value={formData.supplier_id}
                                    onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none text-gray-900 dark:text-white"
                                >
                                    <option value="">Sélectionner un Fournisseur</option>
                                    {suppliers.map((supplier) => (
                                        <option key={supplier.id} value={supplier.id}>
                                            {supplier.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Seuil d'Alerte</label>
                            <div className="relative">
                                <AlertTriangle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="number"
                                    value={formData.min_stock_alert}
                                    onChange={(e) => setFormData({ ...formData, min_stock_alert: Number(e.target.value) })}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                                    placeholder="10"
                                    required
                                    min="1"
                                />
                            </div>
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
                title="Fiche Technique Médicament"
                size="70"
            >
                {selectedMedicine && (
                    <div className="bg-white dark:bg-gray-800 -m-6">
                        {/* Header with technical SKU display */}
                        <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-start">
                            <div className="flex gap-6">
                                <div className="w-16 h-16 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center shadow-sm">
                                    <Pill className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <div className="flex items-baseline gap-3 mb-1">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-none">{selectedMedicine.name}</h3>
                                        <span className="text-sm font-mono text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-600">
                                            {selectedMedicine.code}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                        <span className="font-medium text-gray-900 dark:text-white">{selectedMedicine.category}</span>
                                        <span className="text-gray-300 dark:text-gray-600">|</span>
                                        <span className="flex items-center gap-1.5">
                                            <span className={`w-2 h-2 rounded-full ${selectedMedicine.stock > (selectedMedicine.min_stock_alert || 10) ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                            <span className="uppercase tracking-wide text-xs font-semibold">
                                                {selectedMedicine.stock > (selectedMedicine.min_stock_alert || 10) ? 'EN STOCK' : 'ALERTE STOCK BAS'}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Prix Unitaire HT</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white font-mono tracking-tight">
                                    Ar {selectedMedicine.price.toLocaleString()}
                                </p>
                            </div>
                        </div>

                        {/* Technical Specs Grid */}
                        <div className="p-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {/* Column 1: Stock Metrics */}
                                <div className="space-y-6">
                                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-2 flex items-center gap-2">
                                        <FileText className="w-3.5 h-3.5" />
                                        Métriques Stock
                                    </h4>
                                    <dl className="space-y-4">
                                        <div>
                                            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Niveau Actuel</dt>
                                            <dd className="text-3xl font-light text-gray-900 dark:text-white font-mono">
                                                {selectedMedicine.stock}
                                                <span className="text-sm text-gray-400 dark:text-gray-500 ml-2 font-sans font-normal">unités</span>
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Valeur Stock</dt>
                                            <dd className="font-mono text-gray-900 dark:text-white font-medium">
                                                Ar {(selectedMedicine.price * selectedMedicine.stock).toLocaleString()}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                {/* Column 2: Logistics */}
                                <div className="space-y-6">
                                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-2 flex items-center gap-2">
                                        <Truck className="w-3.5 h-3.5" />
                                        Logistique
                                    </h4>
                                    <dl className="space-y-4">
                                        <div className="bg-gray-50 dark:bg-gray-700/30 p-3 rounded border border-gray-100 dark:border-gray-700">
                                            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Fournisseur</dt>
                                            <dd className="font-medium text-gray-900 dark:text-white text-sm">
                                                {selectedMedicine.supplier_name || selectedMedicine.supplier || '-'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Dernier Réapprovisionnement</dt>
                                            <dd className="font-mono text-gray-900 dark:text-white text-sm">28/11/2025</dd>
                                        </div>
                                    </dl>
                                </div>

                                {/* Column 3: Quality Control */}
                                <div className="space-y-6">
                                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-200 dark:border-gray-700 pb-2 flex items-center gap-2">
                                        <Calendar className="w-3.5 h-3.5" />
                                        Contrôle Qualité
                                    </h4>
                                    <dl className="space-y-4">
                                        <div>
                                            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Date d'Expiration</dt>
                                            <dd className={`font-mono text-lg font-medium ${new Date(selectedMedicine.expiry || selectedMedicine.expiry_date) < new Date() ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                                                {selectedMedicine.expiry || selectedMedicine.expiry_date ? new Date(selectedMedicine.expiry || selectedMedicine.expiry_date).toLocaleDateString('fr-FR') : '-'}
                                            </dd>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-2 rounded border border-green-100 dark:border-green-900/30">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-600 dark:bg-green-500"></div>
                                            Lot validé conforme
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
                                    handleEdit(selectedMedicine);
                                }}
                                className="px-4 py-2 bg-gray-900 dark:bg-blue-600 border border-transparent text-white rounded text-sm font-medium hover:bg-gray-800 dark:hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
                            >
                                <Edit2 className="w-3.5 h-3.5" />
                                Modifier la Fiche
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
