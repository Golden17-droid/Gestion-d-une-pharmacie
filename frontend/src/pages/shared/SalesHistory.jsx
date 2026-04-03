import { useState, useEffect, useRef } from 'react';
import { Search, Eye, FileText, Printer, X, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Swal from 'sweetalert2';

export default function SalesHistory() {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSale, setSelectedSale] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const invoiceRef = useRef();

    // Charger les ventes depuis l'API
    const fetchSales = async () => {
        try {
            setLoading(true);
            let response;
            if (user?.role === 'pharmacien' && user?.id) {
                response = await api.get(`/sales/user/${user.id}`);
            } else {
                response = await api.get('/sales');
            }
            setSales(response.data);
            setError(null);
        } catch (err) {
            console.error('Erreur lors du chargement des ventes:', err);
            setError('Impossible de charger les ventes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSales();
    }, [user]);

    // Filter sales based on search
    const filteredSales = sales.filter(sale => {
        const invoiceNumber = sale.invoice_number || '';
        const pharmacist = sale.pharmacist_name || '';
        return invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pharmacist.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const handleView = async (sale) => {
        try {
            // Charger les détails complets de la vente
            const response = await api.get(`/sales/${sale.id}`);
            setSelectedSale(response.data);
            setIsViewModalOpen(true);
        } catch (err) {
            console.error('Erreur:', err);
            // Afficher quand même la vente sans les détails
            setSelectedSale(sale);
            setIsViewModalOpen(true);
        }
    };

    const handlePrint = async () => {
        const element = invoiceRef.current;
        if (!element) return;

        try {
            // Créer un clone pour la capture afin de ne pas affecter l'UI et d'avoir un rendu propre
            const clone = element.cloneNode(true);

            // Styles pour le clone (caché mais présent dans le DOM pour le rendu)
            Object.assign(clone.style, {
                position: 'absolute',
                top: '-9999px',
                left: '0',
                width: '800px',
                height: 'auto',
                overflow: 'visible',
                backgroundColor: 'white',
                fontFamily: 'Arial, sans-serif',
                color: 'black',
                padding: '40px',
                // Forcer explicitement les espaces
                wordSpacing: '2px',
                letterSpacing: 'normal'
            });

            // Forcer les styles sur tous les éléments enfants pour éviter les bugs CSS
            const allElements = clone.querySelectorAll('*');
            allElements.forEach(el => {
                if (el instanceof HTMLElement) {
                    el.style.fontFamily = 'Arial, sans-serif';
                    // Remplacer les gap tailwind par des marges si nécessaire (html2canvas gère mal le gap parfois)
                    if (window.getComputedStyle(el).display === 'flex') {
                        el.style.gap = '12px';
                    }
                }
            });

            document.body.appendChild(clone);

            // Capturer le clone
            const canvas = await html2canvas(clone, {
                scale: 3,
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
                removeContainer: true,
                x: 0,
                y: 0,
                width: 800,
                height: clone.offsetHeight
            });

            // Supprimer le clone
            document.body.removeChild(clone);

            const imgData = canvas.toDataURL('image/png', 1.0);

            // Créer le PDF A4
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            const margin = 10;
            const imgWidth = pdfWidth - (margin * 2);
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = margin;

            // Ajouter l'image au PDF
            pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight, undefined, 'FAST');
            heightLeft -= (pdfHeight - (margin * 2));

            // Gérer les pages supplémentaires
            while (heightLeft > 0) {
                position = heightLeft - imgHeight + margin;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight, undefined, 'FAST');
                heightLeft -= pdfHeight;
            }

            // Télécharger le PDF
            pdf.save(`Facture_${selectedSale?.invoice_number || 'inconnu'}.pdf`);

            Swal.fire({
                icon: 'success',
                title: 'PDF Téléchargé',
                text: 'La facture a été générée avec succès.',
                timer: 1500,
                showConfirmButton: false,
                position: 'top-end',
                toast: true
            });
        } catch (error) {
            console.error('Erreur lors de la génération du PDF:', error);
            Swal.fire({
                icon: 'error',
                title: 'Erreur PDF',
                text: 'Une erreur est survenue lors de la génération du PDF.',
                confirmButtonColor: '#0d9488'
            });
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500 dark:text-gray-400">Chargement des ventes...</div>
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
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Historique des Ventes</h1>
                    <p className="text-gray-500 dark:text-gray-400">Consulter et gérer les enregistrements de ventes</p>
                </div>
                <button
                    onClick={fetchSales}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                    title="Rafraîchir"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Rechercher facture ou pharmacien..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                            <tr>
                                <th className="px-6 py-3">N° Facture</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Pharmacien</th>
                                <th className="px-6 py-3">Client</th>
                                <th className="px-6 py-3">Articles</th>
                                <th className="px-6 py-3">Total (Ar)</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {filteredSales.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                        Aucune vente enregistrée
                                    </td>
                                </tr>
                            ) : (
                                filteredSales.map((sale) => (
                                    <tr key={sale.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{sale.invoice_number}</td>
                                        <td className="px-6 py-3 text-gray-500 dark:text-gray-400">
                                            {sale.sale_date ? new Date(sale.sale_date).toLocaleDateString('fr-FR') : '-'}
                                        </td>
                                        <td className="px-6 py-3 text-gray-900 dark:text-gray-300">{sale.pharmacist_name}</td>
                                        <td className="px-6 py-3 text-gray-900 dark:text-gray-300">{sale.client_name || 'Anonyme'}</td>
                                        <td className="px-6 py-3 text-gray-900 dark:text-gray-300">{sale.items_count || 0}</td>
                                        <td className="px-6 py-3 font-bold text-gray-900 dark:text-white">
                                            {parseFloat(sale.total_amount || 0).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleView(sale)}
                                                    className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg flex items-center gap-1"
                                                    title="Voir la facture"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                    <span className="text-xs">Voir</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Invoice Modal */}
            {isViewModalOpen && selectedSale && (
                <div className="fixed inset-0 bg-gray-900/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">

                        {/* Modal Header Actions */}
                        <div className="bg-gray-50 border-b border-gray-100 px-6 py-3 flex justify-between items-center">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Aperçu de la facture</span>
                            <button
                                onClick={() => setIsViewModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-200 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Invoice Content - Scrollable */}
                        <div ref={invoiceRef} className="flex-1 overflow-y-auto p-8 bg-white relative overflow-x-hidden">
                            {/* Paid Stamp - Centrage parfait du texte dans le cadre */}
                            <div className="absolute top-8 right-8 pointer-events-none opacity-20 rotate-12 z-10">
                                <div className="border-8 border-green-600/30 text-green-600 font-black text-4xl px-6 h-16 flex items-center justify-center rounded-2xl uppercase tracking-[0.2em] whitespace-nowrap inline-block shadow-sm">
                                    PAYÉ
                                </div>
                            </div>

                            {/* Header Section */}
                            <div className="flex justify-between items-start mb-12">
                                <div>
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-green-100">
                                            <FileText className="w-8 h-8" />
                                        </div>
                                        <div className="flex flex-col">
                                            <h2 className="text-xl font-black text-gray-900 leading-tight uppercase tracking-tight">Pharmacie</h2>
                                            <h2 className="text-xl font-black text-gray-900 leading-tight uppercase tracking-tight">de la Santé</h2>
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-500 leading-relaxed pl-1 border-l-2 border-green-600/20 ml-1">
                                        <p className="font-medium text-gray-600">Lot IVG 205 Sanfil</p>
                                        <p>Toliara 601, Madagascar</p>
                                        <p className="text-green-700/70">contact@pharmacie-sante.mg</p>
                                        <p className="font-bold">+261 34 00 000 00</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h1 className="text-4xl font-light text-gray-900 mb-2">FACTURE</h1>
                                    <p className="text-sm font-medium text-gray-500 mb-1">#{selectedSale.invoice_number}</p>
                                    <p className="text-sm text-gray-500">
                                        {selectedSale.sale_date ? new Date(selectedSale.sale_date).toLocaleDateString('fr-FR') : '-'}
                                    </p>
                                </div>
                            </div>

                            {/* Info Grid */}
                            <div className="grid grid-cols-2 gap-12 mb-12">
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Facturé à</h3>
                                    <p className="text-gray-900 font-medium">
                                        {selectedSale.client_name || 'Client Comptoir'}
                                    </p>
                                    {selectedSale.client_phone && (
                                        <p className="text-sm text-gray-500">Tél: {selectedSale.client_phone}</p>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Détails</h3>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Pharmacien:</span>
                                        <span className="font-medium text-gray-900">{selectedSale.pharmacist_name}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="mb-10">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b-2 border-gray-900">
                                            <th className="text-left py-3 text-xs font-bold text-gray-900 uppercase tracking-wider">Description</th>
                                            <th className="text-center py-3 text-xs font-bold text-gray-900 uppercase tracking-wider w-24">Qté</th>
                                            <th className="text-right py-3 text-xs font-bold text-gray-900 uppercase tracking-wider w-32">Prix Unit.</th>
                                            <th className="text-right py-3 text-xs font-bold text-gray-900 uppercase tracking-wider w-32">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {selectedSale.items && selectedSale.items.length > 0 ? (
                                            selectedSale.items.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="py-4 text-sm font-medium text-gray-900">{item.medicine_name || 'Produit'}</td>
                                                    <td className="py-4 text-sm text-gray-500 text-center">{item.quantity}</td>
                                                    <td className="py-4 text-sm text-gray-500 text-right">
                                                        {parseFloat(item.unit_price || 0).toLocaleString()}
                                                    </td>
                                                    <td className="py-4 text-sm font-bold text-gray-900 text-right">
                                                        {parseFloat(item.total_price || 0).toLocaleString()}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="py-4 text-center text-gray-500">
                                                    Détails non disponibles
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Summary Section */}
                            <div className="flex justify-end">
                                <div className="w-64 space-y-3">
                                    <div className="border-t-2 border-gray-900 pt-3 flex justify-between items-end">
                                        <span className="text-sm font-bold text-gray-900 uppercase">Total</span>
                                        <span className="text-2xl font-bold text-blue-600">
                                            {parseFloat(selectedSale.total_amount || 0).toLocaleString()} Ar
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="mt-16 pt-8 border-t-2 border-dashed border-gray-100 text-center">
                                <p className="text-base font-bold text-gray-900 mb-2 italic">" Merci de votre confiance ! "</p>
                                <div className="flex justify-center items-center gap-2 text-xs text-gray-400 uppercase tracking-[0.3em]">
                                    <span className="w-8 h-px bg-gray-200"></span>
                                    <span>Les médicaments ne sont ni repris ni échangés</span>
                                    <span className="w-8 h-px bg-gray-200"></span>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
                            <button
                                onClick={() => setIsViewModalOpen(false)}
                                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                            >
                                Fermer
                            </button>
                            <button
                                onClick={handlePrint}
                                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm"
                            >
                                <Printer className="w-4 h-4" />
                                Imprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
