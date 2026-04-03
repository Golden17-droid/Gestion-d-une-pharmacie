import { useState, useEffect } from 'react';
import { MessageSquare, Search, Filter, Trash2, AlertCircle, Clock, CheckCircle, Send, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Messages() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [newMessage, setNewMessage] = useState('');
    const [messageType, setMessageType] = useState('normal');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Récupérer l'ID utilisateur
    const getUserId = () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.id;
    };

    // Charger les messages depuis l'API
    const fetchMessages = async () => {
        try {
            setLoading(true);
            const response = await api.get('/messages');
            setMessages(response.data);
        } catch (error) {
            console.error('Erreur lors du chargement des messages:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
        // Actualiser les messages toutes les 30 secondes
        const interval = setInterval(fetchMessages, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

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
            await api.post('/messages', {
                sender_id: userId,
                content: newMessage,
                type: messageType
            });

            setNewMessage('');
            setMessageType('normal');
            fetchMessages();

            Swal.fire({
                icon: 'success',
                title: 'Envoyé !',
                text: 'Votre message a été envoyé avec succès.',
                timer: 1500,
                showConfirmButton: false,
                position: 'top-end',
                toast: true
            });
        } catch (error) {
            console.error('Erreur:', error);
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Erreur lors de l\'envoi du message',
                confirmButtonColor: '#0d9488'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const filteredMessages = messages.filter(msg => {
        const matchesSearch = msg.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.sender_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterType === 'all' || msg.type === filterType;
        return matchesSearch && matchesFilter;
    });

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Supprimer ce message ?',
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
                await api.delete(`/messages/${id}`);
                setMessages(messages.filter(m => m.id !== id));
                Swal.fire({
                    icon: 'success',
                    title: 'Supprimé !',
                    text: 'Le message a été supprimé.',
                    timer: 1500,
                    showConfirmButton: false,
                    position: 'top-end',
                    toast: true
                });
            } catch (error) {
                console.error('Erreur:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: 'Erreur lors de la suppression',
                    confirmButtonColor: '#0d9488'
                });
            }
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await api.put(`/messages/${id}/read`);
            setMessages(messages.map(m => m.id === id ? { ...m, status: 'read' } : m));
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'urgent': return 'bg-red-100 text-red-800';
            case 'info': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Messagerie & Alertes</h1>
                    <p className="text-gray-500 dark:text-gray-400">Suivi des communications de l'équipe</p>
                </div>
                <button
                    onClick={fetchMessages}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="Rafraîchir"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            </div>

            {/* Zone d'envoi de message */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <form onSubmit={handleSend}>
                    <div className="mb-3">
                        <textarea
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Envoyer un message à l'équipe..."
                            className="w-full p-3 bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none h-20 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setMessageType('normal')}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${messageType === 'normal' ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200' : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
                            >
                                Normal
                            </button>
                            <button
                                type="button"
                                onClick={() => setMessageType('urgent')}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${messageType === 'urgent' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20'}`}
                            >
                                Urgent
                            </button>
                            <button
                                type="button"
                                onClick={() => setMessageType('info')}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${messageType === 'info' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-900/20'}`}
                            >
                                Info
                            </button>
                        </div>
                        <button
                            type="submit"
                            disabled={!newMessage.trim() || submitting}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                        >
                            <Send className="w-4 h-4" />
                            {submitting ? 'Envoi...' : 'Envoyer'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Rechercher un message..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Filter className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:[&>option]:bg-gray-800"
                        >
                            <option value="all">Tous les types</option>
                            <option value="urgent">Urgent</option>
                            <option value="info">Information</option>
                            <option value="normal">Normal</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">Chargement...</div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-3">Type</th>
                                    <th className="px-6 py-3">Auteur</th>
                                    <th className="px-6 py-3">Message</th>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredMessages.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-8 text-gray-500 dark:text-gray-400">
                                            Aucun message trouvé
                                        </td>
                                    </tr>
                                ) : (
                                    filteredMessages.map((msg) => (
                                        <tr key={msg.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${msg.status === 'unread' ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}>
                                            <td className="px-6 py-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium border
                                                    ${msg.type === 'urgent' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800' :
                                                        msg.type === 'info' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' :
                                                            'bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                                                    }`}>
                                                    {msg.type.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="font-medium text-gray-900 dark:text-white">{msg.sender_name}</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">{msg.sender_role}</div>
                                            </td>
                                            <td className="px-6 py-3 text-gray-600 dark:text-gray-300 max-w-md truncate">
                                                {msg.content}
                                            </td>
                                            <td className="px-6 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                {msg.created_at ? new Date(msg.created_at).toLocaleString('fr-FR') : '-'}
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {msg.status === 'unread' && (
                                                        <button
                                                            onClick={() => handleMarkAsRead(msg.id)}
                                                            className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg border border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-all"
                                                            title="Marquer comme lu"
                                                        >
                                                            <CheckCircle className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(msg.id)}
                                                        className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg border border-transparent hover:border-red-200 dark:hover:border-red-800 transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
