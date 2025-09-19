const express = require('express');
const AuthMiddleware = require('../middleware/auth');
const database = require('../config/database');

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                error: 'Usuario y contraseña son requeridos'
            });
        }

        const result = await AuthMiddleware.login(username, password, database);

        if (result.success) {
            // Establecer cookie con el token
            res.cookie('token', result.token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 24 * 60 * 60 * 1000 // 24 horas
            });

            res.json({
                success: true,
                message: 'Login exitoso',
                user: result.user,
                token: result.token
            });
        } else {
            res.status(401).json({
                error: result.error
            });
        }
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

// Logout
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({
        success: true,
        message: 'Logout exitoso'
    });
});

// Verificar token
router.get('/verify', AuthMiddleware.verifyToken, (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
});

// Cambiar contraseña
router.post('/change-password', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                error: 'Contraseña actual y nueva contraseña son requeridas'
            });
        }

        // Verificar contraseña actual
        const users = await database.query(
            'SELECT password FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                error: 'Usuario no encontrado'
            });
        }

        const isValidPassword = await AuthMiddleware.comparePassword(
            currentPassword, 
            users[0].password
        );

        if (!isValidPassword) {
            return res.status(401).json({
                error: 'Contraseña actual incorrecta'
            });
        }

        // Actualizar contraseña
        const hashedNewPassword = await AuthMiddleware.hashPassword(newPassword);
        await database.run(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedNewPassword, userId]
        );

        res.json({
            success: true,
            message: 'Contraseña actualizada correctamente'
        });

    } catch (error) {
        console.error('Error cambiando contraseña:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;