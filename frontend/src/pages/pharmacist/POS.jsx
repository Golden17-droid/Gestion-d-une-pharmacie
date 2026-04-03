import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Trash2, Plus, Minus, FileText, Package, X, User, Filter } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true
});

export default function POS() {
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [clientName, setClientName] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Récupérer l'ID utilisateur depuis le localStorage
    const getUserId = () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.id;
    };

    // Charger les médicaments depuis l'API
    const fetchMedicines = async () => {
        try {
            setLoading(true);
            const response = await api.get('/medicines');
            setMedicines(response.data.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement des médicaments:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedicines();
    }, []);

    const categories = ['all', ...new Set(medicines.map(m => m.category).filter(Boolean))];

    const filteredMedicines = medicines.filter(med => {
        const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            med.code.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || med.category === categoryFilter;
        // Exclure les médicaments expirés
        const isExpired = med.expiry_date && new Date(med.expiry_date) < new Date();
        return matchesSearch && matchesCategory && !isExpired;
    });

    const addToCart = (medicine) => {
        const existingItem = cart.find(item => item.id === medicine.id);

        let currentCartQuantity = existingItem ? existingItem.quantity : 0;
        let newQuantity = currentCartQuantity + 1;

        if (newQuantity <= medicine.stock) {
            if (existingItem) {
                setCart(cart.map(item =>
                    item.id === medicine.id ? { ...item, quantity: newQuantity } : item
                ));
            } else {
                setCart([...cart, { ...medicine, quantity: 1 }]);
            }

            // Check remaining stock
            const remainingStock = medicine.stock - newQuantity;
            if (remainingStock <= (medicine.min_stock_alert || 10) && remainingStock > 0) {
                Toast.fire({
                    icon: 'warning',
                    title: `⚠️ Stock critique pour ${medicine.name}`,
                    text: `Il n'en reste que ${remainingStock} en rayon.`
                });
            }
        } else {
            Toast.fire({
                icon: 'error',
                title: 'Stock insuffisant',
                text: `La quantité demandée dépasse le stock disponible (${medicine.stock}).`
            });
        }
    };

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const updateQuantity = (id, delta) => {
        setCart(cart.map(item => {
            if (item.id === id) {
                const newQuantity = item.quantity + delta;
                if (newQuantity > 0 && newQuantity <= item.stock) {

                    // Si on augmente la quantité, on vérifie le stock restant
                    if (delta > 0) {
                        const remainingStock = item.stock - newQuantity;
                        if (remainingStock <= (item.min_stock_alert || 10) && remainingStock > 0) {
                            Toast.fire({
                                icon: 'warning',
                                title: `⚠️ Stock critique pour ${item.name}`,
                                text: `Il n'en reste que ${remainingStock} en rayon.`
                            });
                        }
                    }

                    return { ...item, quantity: newQuantity };
                } else if (newQuantity > item.stock) {
                    Toast.fire({
                        icon: 'error',
                        title: 'Stock insuffisant',
                        text: `Il n'y a que ${item.stock} unités disponibles.`
                    });
                }
            }
            return item;
        }));
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleCheckout = async () => {
        const userId = getUserId();
        if (!userId) {
            Swal.fire({
                icon: 'warning',
                title: 'Session expirée',
                text: 'Veuillez vous reconnecter.',
                confirmButtonColor: '#0d9488'
            });
            return;
        }

        setSubmitting(true);
        try {
            // Préparer les données de vente
            const saleData = {
                user_id: userId,
                client_name: clientName || 'Client Anonyme',
                client_phone: clientPhone || null,
                total_amount: total,
                items: cart.map(item => ({
                    medicine_id: item.id,
                    quantity: item.quantity,
                    unit_price: item.price,
                    total_price: item.price * item.quantity
                }))
            };

            // Envoyer la vente à l'API
            await api.post('/sales', saleData);

            Swal.fire({
                icon: 'success',
                title: 'Vente validée !',
                text: `Montant total: Ar ${total.toLocaleString()}`,
                timer: 2000,
                showConfirmButton: false
            });

            setCart([]);
            setClientName('');
            setClientPhone('');

            // Recharger les médicaments pour mettre à jour les stocks
            fetchMedicines();
        } catch (error) {
            console.error('Erreur lors de la vente:', error);
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Erreur lors de la finalisation de la vente',
                confirmButtonColor: '#0d9488'
            });
        } finally {
            setSubmitting(false);
        }
    };



    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Chargement des médicaments...</div>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-8rem)] gap-6">
            {/* Left Side: Product Selection */}
            <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 space-y-3">
                    {/* Recherche */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom, code..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                            autoFocus
                        />
                    </div>

                    {/* Filtres catégories */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        <Filter className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" />
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setCategoryFilter(cat)}
                                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${categoryFilter === cat
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                            >
                                {cat === 'all' ? 'Tous' : cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredMedicines.map((med) => (
                            <button
                                key={med.id}
                                onClick={() => addToCart(med)}
                                disabled={med.stock === 0}
                                className="flex flex-col items-start p-4 border border-gray-100 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-gray-700/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-left group"
                            >
                                <div className="flex justify-between w-full mb-2">
                                    <span className="font-bold text-gray-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400">{med.name}</span>
                                    <span className="text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-600 dark:text-gray-400">{med.code}</span>
                                </div>
                                <div className="flex items-center gap-2 mb-2">
                                    {med.category && (
                                        <span className="text-xs px-2 py-0.5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded">{med.category}</span>
                                    )}
                                    <span className={`text-sm ${med.stock <= (med.min_stock_alert || 10) ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                                        Stock: {med.stock}
                                    </span>
                                </div>
                                <div className="font-bold text-blue-600 dark:text-blue-400">Ar {parseFloat(med.price).toLocaleString()}</div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Side: Cart */}
            <div className="w-96 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5" />
                        Vente en Cours
                    </h2>
                </div>

                {/* Info Client */}
                <div className="p-3 border-b border-gray-100 dark:border-gray-700 space-y-2">
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Nom du client (optionnel)"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            className="w-full pl-10 pr-3 py-2 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>
                    <input
                        type="tel"
                        placeholder="Téléphone (optionnel)"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    />
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <ShoppingCart className="w-12 h-12 mb-2 opacity-20 dark:opacity-30" />
                            <p>Panier vide</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900 dark:text-white">{item.name}</p>
                                    <p className="text-sm text-blue-600 dark:text-blue-400">Ar {parseFloat(item.price).toLocaleString()}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                                        <button
                                            onClick={() => updateQuantity(item.id, -1)}
                                            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-l-lg text-gray-600 dark:text-gray-400 transition-colors"
                                        >
                                            <Minus className="w-3 h-3" />
                                        </button>
                                        <span className="w-8 text-center text-sm font-medium text-gray-900 dark:text-white">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.id, 1)}
                                            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-r-lg text-gray-600 dark:text-gray-400 transition-colors"
                                        >
                                            <Plus className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        className="text-red-400 dark:text-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-gray-600 dark:text-gray-400">Montant Total</span>
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">Ar {total.toLocaleString()}</span>
                    </div>
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || submitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                        <FileText className="w-5 h-5" />
                        {submitting ? 'Traitement...' : 'Finaliser la Vente'}
                    </button>
                </div>
            </div>

        </div>
    );
}
