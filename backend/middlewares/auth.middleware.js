const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.header('Authorization');

    try {
        // Remove "Bearer " if present
        let tokenString;
        if (token) {
            tokenString = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;
        } else if (req.query.token) {
            tokenString = req.query.token;
        } else {
            return res.status(401).json({ message: 'No token, authorization denied' });
        }

        const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};
