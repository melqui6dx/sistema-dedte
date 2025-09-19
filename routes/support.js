const express = require('express');
const AuthMiddleware = require('../middleware/auth');
const SupportRequest = require('../models/SupportRequest');
const database = require('../config/database');
const CSVImporter = require('../scripts/importCSV');
const multer = require('multer');

const router = express.Router();
const supportRequest = new SupportRequest(database);

// Configurar multer para subida de archivos CSV
const upload = multer({ 
    dest: 'uploads/',
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos CSV'));
        }
    }
});

// Obtener todas las solicitudes con filtros y paginación
router.get('/', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const filters = {
            facultad: req.query.facultad,
            rol: req.query.rol,
            problema: req.query.problema,
            status: req.query.status,
            fecha_desde: req.query.fecha_desde,
            fecha_hasta: req.query.fecha_hasta
        };

        const pagination = {
            limit: req.query.limit || 50,
            offset: req.query.offset || 0
        };

        const requests = await supportRequest.getAll(filters, pagination);
        const total = await supportRequest.getCount(filters);

        res.json({
            success: true,
            data: requests,
            pagination: {
                total,
                limit: pagination.limit,
                offset: pagination.offset,
                pages: Math.ceil(total / pagination.limit)
            }
        });
    } catch (error) {
        console.error('Error obteniendo solicitudes:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

// Obtener solicitud por ID
router.get('/:id', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const request = await supportRequest.getById(req.params.id);
        
        if (!request) {
            return res.status(404).json({
                error: 'Solicitud no encontrada'
            });
        }

        res.json({
            success: true,
            data: request
        });
    } catch (error) {
        console.error('Error obteniendo solicitud:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

// Crear nueva solicitud
router.post('/', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const {
            submission_id,
            respondent_id,
            fecha,
            rol,
            facultad,
            carrera,
            problema,
            status
        } = req.body;

        // Validaciones
        if (!submission_id || !respondent_id || !fecha || !rol || !facultad || !problema) {
            return res.status(400).json({
                error: 'Faltan campos requeridos: submission_id, respondent_id, fecha, rol, facultad, problema'
            });
        }

        // Verificar que no exista una solicitud con el mismo submission_id
        const existing = await supportRequest.getBySubmissionId(submission_id);
        if (existing) {
            return res.status(409).json({
                error: 'Ya existe una solicitud con ese Submission ID'
            });
        }

        const newRequest = await supportRequest.create({
            submission_id,
            respondent_id,
            fecha,
            rol,
            facultad,
            carrera,
            problema,
            status
        });

        res.status(201).json({
            success: true,
            message: 'Solicitud creada correctamente',
            data: newRequest
        });
    } catch (error) {
        console.error('Error creando solicitud:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

// Actualizar solicitud
router.put('/:id', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const existing = await supportRequest.getById(req.params.id);
        if (!existing) {
            return res.status(404).json({
                error: 'Solicitud no encontrada'
            });
        }

        const updatedRequest = await supportRequest.update(req.params.id, req.body);

        res.json({
            success: true,
            message: 'Solicitud actualizada correctamente',
            data: updatedRequest
        });
    } catch (error) {
        console.error('Error actualizando solicitud:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

// Eliminar solicitud
router.delete('/:id', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const existing = await supportRequest.getById(req.params.id);
        if (!existing) {
            return res.status(404).json({
                error: 'Solicitud no encontrada'
            });
        }

        const deleted = await supportRequest.delete(req.params.id);

        if (deleted) {
            res.json({
                success: true,
                message: 'Solicitud eliminada correctamente'
            });
        } else {
            res.status(500).json({
                error: 'Error eliminando solicitud'
            });
        }
    } catch (error) {
        console.error('Error eliminando solicitud:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

// Obtener analytics
router.get('/analytics/data', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const analytics = await supportRequest.getAnalytics();
        
        res.json({
            success: true,
            data: analytics
        });
    } catch (error) {
        console.error('Error obteniendo analytics:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

// Importar CSV
router.post('/import/csv', AuthMiddleware.verifyToken, upload.single('csvFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: 'Archivo CSV requerido'
            });
        }

        const importer = new CSVImporter();
        const result = await importer.importFromCSV(req.file.path);

        // Limpiar archivo temporal
        require('fs').unlinkSync(req.file.path);

        res.json({
            success: true,
            message: 'CSV importado correctamente',
            data: result
        });
    } catch (error) {
        console.error('Error importando CSV:', error);
        res.status(500).json({
            error: 'Error importando CSV: ' + error.message
        });
    }
});

// Obtener opciones para formularios
router.get('/options/all', AuthMiddleware.verifyToken, async (req, res) => {
    try {
        const facultades = await database.query('SELECT * FROM facultades WHERE activa = 1 ORDER BY nombre');
        const roles = await database.query('SELECT * FROM roles WHERE activo = 1 ORDER BY nombre');
        const problemas = await database.query('SELECT * FROM tipos_problemas WHERE activo = 1 ORDER BY descripcion');
        
        res.json({
            success: true,
            data: {
                facultades,
                roles,
                problemas
            }
        });
    } catch (error) {
        console.error('Error obteniendo opciones:', error);
        res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;