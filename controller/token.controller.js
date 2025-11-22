const jwt = require('jsonwebtoken')

const verifyToken = (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ message: 'Token is required' });
        }
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        res.status(200).json(payload)
    } catch (error) {
        res.status(401).json({ message: 'Invalid Token' })
    }
}

module.exports = verifyToken