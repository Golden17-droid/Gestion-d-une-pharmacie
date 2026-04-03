const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Veuillez fournir email et mot de passe' });
        }

        // Check if user exists
        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Identifiants invalides' });
        }

        // Check password
        const isMatch = await User.validatePassword(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Identifiants invalides' });
        }

        // Check if user is blocked
        if (user.status === 'blocked') {
            return res.status(403).json({ message: 'Votre compte a été bloqué. Contactez l\'administrateur.' });
        }

        // Generate Token
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE }
        );

        res.status(200).json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.register = async (req, res) => {
    // Basic register for testing purposes, can be expanded later
    try {
        const { name, email, password, role } = req.body;
        const userId = await User.create({ name, email, password, role });
        res.status(201).json({ message: 'User created', userId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating user' });
    }
}
