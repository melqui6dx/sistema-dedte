const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const database = require('./config/database');
const authRoutes = require('./routes/auth');
const supportRoutes = require('./routes/support');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // límite de 100 requests por ventana por IP
    message: 'Too many requests from this IP, please try again later.'
});

// Middlewares
app.use(limiter);
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Conectar a la base de datos
database.connect()
    .then(() => {
        console.log('Base de datos conectada correctamente');
    })
    .catch(error => {
        console.error('Error conectando a la base de datos:', error);
        process.exit(1);
    });

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/support', supportRoutes);

// Ruta para servir la interfaz web
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ruta de salud del servidor
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Manejo de errores 404
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

// Manejo global de errores
app.use((error, req, res, next) => {
    console.error('Error global:', error);
    
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'JSON inválido en el cuerpo de la petición'
        });
    }
    
    res.status(500).json({
        error: 'Error interno del servidor'
    });
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Cerrando servidor...');
    
    try {
        await database.close();
        console.log('Base de datos cerrada correctamente');
        process.exit(0);
    } catch (error) {
        console.error('Error cerrando la base de datos:', error);
        process.exit(1);
    }
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en puerto ${PORT}`);
    console.log(`Interfaz web disponible en: http://localhost:${PORT}`);
    console.log(`API disponible en: http://localhost:${PORT}/api`);
});