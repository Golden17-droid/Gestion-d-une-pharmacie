import { useState, useEffect } from 'react';
import { MessageSquare, Send, Clock, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';

export default function Communication() {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newMessage, setNewMessage] = useState('');
    const [messageType, setMessageType] = useState('normal');
    const [submitting, setSubmitting] = useState(false);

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

        if (!user?.id) {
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
            await api.post('/messages', {
                sender_id: user.id,
                content: newMessage,
                type: messageType
            });

            setNewMessage('');
            setMessageType('normal');

            Swal.fire({
                icon: 'success',
                title: 'Message envoyé',
                timer: 1500,
                showConfirmButton: false,
                position: 'top-end',
                toast: true
            });

            fetchMessages();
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

    const getTypeStyles = (type) => {
        switch (type) {
            case 'urgent': return 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30 text-red-900 dark:text-red-300';
            case 'info': return 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30 text-blue-900 dark:text-blue-300';
            default: return 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-900 dark:text-gray-100';
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'urgent': return <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />;
            case 'info': return <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
            default: return <MessageSquare className="w-5 h-5 text-gray-400 dark:text-gray-500" />;
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cahier de Liaison & Messages</h1>
                    <p className="text-gray-500 dark:text-gray-400">Communication interne de l'équipe</p>
                </div>
                <button
                    onClick={fetchMessages}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                    title="Rafraîchir"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            </div>

            {/* Zone de saisie */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <form onSubmit={handleSend}>
                    <div className="mb-3">
                        <textarea
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Écrivez votre message ici..."
                            className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none h-24 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setMessageType('normal')}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${messageType === 'normal' ? 'bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white' : 'bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
                            >
                                Normal
                            </button>
                            <button
                                type="button"
                                onClick={() => setMessageType('urgent')}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${messageType === 'urgent' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20'}`}
                            >
                                Urgent
                            </button>
                            <button
                                type="button"
                                onClick={() => setMessageType('info')}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${messageType === 'info' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : 'bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-900/20'}`}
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

            {/* Liste des messages */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">Chargement des messages...</div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                        Aucun message pour le moment
                    </div>
                ) : (
                    messages.map((message) => (
                        <div key={message.id} className={`p-4 rounded-xl border shadow-sm ${getTypeStyles(message.type)}`}>
                            <div className="flex items-start gap-4">
                                <div className="p-2 rounded-full bg-white dark:bg-gray-700 bg-opacity-50 dark:bg-opacity-50">
                                    {getTypeIcon(message.type)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold">{message.sender_name}</span>
                                            <span className="text-xs px-2 py-0.5 bg-white dark:bg-gray-700 bg-opacity-50 dark:bg-opacity-50 rounded-full border border-black dark:border-white border-opacity-5 dark:border-opacity-10">
                                                {message.sender_role}
                                            </span>
                                        </div>
                                        <span className="text-xs opacity-70">
                                            {message.created_at ? new Date(message.created_at).toLocaleString('fr-FR') : '-'}
                                        </span>
                                    </div>
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
