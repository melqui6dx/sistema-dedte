const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const JWT_SECRET = process.env.JWT_SECRET || 'dedte_secret_key_2024';
const JWT_EXPIRES_IN = '24h';

class AuthMiddleware {
    static async hashPassword(password) {
        return bcrypt.hash(password, 10);
    }

    static async comparePassword(password, hashedPassword) {
        return bcrypt.compare(password, hashedPassword);
    }

    static generateToken(user) {
        return jwt.sign(
            { 
                id: user.id, 
                username: user.username, 
                role: user.role 
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );
    }

    static verifyToken(req, res, next) {
        const token = req.headers.authorization?.split(' ')[1] || 
                     req.cookies?.token ||
                     req.query.token;

        if (!token) {
            return res.status(401).json({ 
                error: 'Token de acceso requerido',
                code: 'NO_TOKEN'
            });
        }

        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = decoded;
            next();
        } catch (error) {
            return res.status(401).json({ 
                error: 'Token inválido',
                code: 'INVALID_TOKEN'
            });
        }
    }

    static requireAdmin(req, res, next) {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ 
                error: 'Acceso denegado. Se requiere rol de administrador.',
                code: 'ADMIN_REQUIRED'
            });
        }
        next();
    }

    static async login(username, password, database) {
        try {
            const users = await database.query(
                'SELECT * FROM users WHERE username = ?', 
                [username]
            );

            if (users.length === 0) {
                throw new Error('Usuario no encontrado');
            }

            const user = users[0];
            const isValidPassword = await this.comparePassword(password, user.password);

            if (!isValidPassword) {
                throw new Error('Contraseña incorrecta');
            }

            const token = this.generateToken(user);
            
            return {
                success: true,
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    role: user.role
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = AuthMiddleware;