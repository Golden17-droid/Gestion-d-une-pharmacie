const User = require('../models/user.model');

// Récupérer tous les utilisateurs
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll();
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Récupérer un utilisateur par ID
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Créer un nouvel utilisateur (admin ou pharmacien)
exports.createUser = async (req, res) => {
    try {
        const { name, email, password, role, status } = req.body;

        // Validation
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: 'Veuillez fournir nom, email, mot de passe et rôle'
            });
        }

        // Vérifier si l'email existe déjà
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }

        // Créer l'utilisateur
        const userId = await User.create({ name, email, password, role, status });
        const newUser = await User.findById(userId);

        res.status(201).json({
            success: true,
            message: 'Utilisateur créé avec succès',
            data: newUser
        });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ message: 'Erreur lors de la création de l\'utilisateur' });
    }
};

// Email de l'admin principal (ne peut pas être modifié/supprimé)
const ADMIN_PRINCIPAL_EMAIL = 'admin@gmail.com';

// Mettre à jour un utilisateur
exports.updateUser = async (req, res) => {
    try {
        const { name, email, role, status } = req.body;
        const userId = parseInt(req.params.id);

        // Récupérer l'utilisateur connecté
        const currentUser = await User.findById(req.user.id);
        const isCurrentUserPrincipal = currentUser && currentUser.email === ADMIN_PRINCIPAL_EMAIL;

        console.log('Update - Current user:', currentUser?.email, 'Is principal?', isCurrentUserPrincipal);

        // Vérifier si l'utilisateur cible existe
        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        // Protection de l'admin principal - personne ne peut le modifier
        if (targetUser.email === ADMIN_PRINCIPAL_EMAIL) {
            return res.status(403).json({ message: 'L\'administrateur principal ne peut pas être modifié' });
        }

        // Seul l'admin principal peut modifier les autres admins
        if (targetUser.role === 'admin' && !isCurrentUserPrincipal) {
            return res.status(403).json({ message: 'Seul l\'administrateur principal peut modifier les autres administrateurs' });
        }

        // Vérifier si le nouvel email n'est pas déjà utilisé par un autre utilisateur
        if (email !== targetUser.email) {
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ message: 'Cet email est déjà utilisé' });
            }
        }

        // Mettre à jour
        const updatedUser = await User.update(userId, { name, email, role, status });

        res.status(200).json({
            success: true,
            message: 'Utilisateur mis à jour avec succès',
            data: updatedUser
        });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour' });
    }
};

// Changer le mot de passe d'un utilisateur
exports.updatePassword = async (req, res) => {
    try {
        const { password } = req.body;
        const userId = req.params.id;

        if (!password || password.length < 6) {
            return res.status(400).json({
                message: 'Le mot de passe doit contenir au moins 6 caractères'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        await User.updatePassword(userId, password);

        res.status(200).json({
            success: true,
            message: 'Mot de passe mis à jour avec succès'
        });
    } catch (error) {
        console.error('Error updating password:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour du mot de passe' });
    }
};

// Supprimer un utilisateur
exports.deleteUser = async (req, res) => {
    try {
        const userId = parseInt(req.params.id);

        // Récupérer l'utilisateur connecté
        const currentUser = await User.findById(req.user.id);
        const isCurrentUserPrincipal = currentUser && currentUser.email === ADMIN_PRINCIPAL_EMAIL;

        // Vérifier si l'utilisateur cible existe
        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        // Protection de l'admin principal - personne ne peut le supprimer
        if (targetUser.email === ADMIN_PRINCIPAL_EMAIL) {
            return res.status(403).json({ message: 'L\'administrateur principal ne peut pas être supprimé' });
        }

        // Seul l'admin principal peut supprimer les autres admins
        if (targetUser.role === 'admin' && !isCurrentUserPrincipal) {
            return res.status(403).json({ message: 'Seul l\'administrateur principal peut supprimer les administrateurs' });
        }

        await User.delete(userId);

        res.status(200).json({
            success: true,
            message: 'Utilisateur supprimé avec succès'
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression' });
    }
};
