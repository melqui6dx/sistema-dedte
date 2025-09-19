class SupportRequest {
    constructor(database) {
        this.db = database;
    }

    async getAll(filters = {}, pagination = {}) {
        let query = `
            SELECT sr.*, 
                   f.nombre as facultad_nombre,
                   r.nombre as rol_nombre,
                   tp.descripcion as problema_descripcion
            FROM support_requests sr
            LEFT JOIN facultades f ON sr.facultad = f.nombre
            LEFT JOIN roles r ON sr.rol = r.nombre
            LEFT JOIN tipos_problemas tp ON sr.problema = tp.descripcion
            WHERE 1=1
        `;
        
        const params = [];

        // Aplicar filtros
        if (filters.facultad) {
            query += ' AND sr.facultad = ?';
            params.push(filters.facultad);
        }

        if (filters.rol) {
            query += ' AND sr.rol = ?';
            params.push(filters.rol);
        }

        if (filters.problema) {
            query += ' AND sr.problema LIKE ?';
            params.push(`%${filters.problema}%`);
        }

        if (filters.status) {
            query += ' AND sr.status = ?';
            params.push(filters.status);
        }

        if (filters.nombre_completo) {
            query += ' AND sr.nombre_completo LIKE ?';
            params.push(`%${filters.nombre_completo}%`);
        }

        if (filters.registro_universitario) {
            query += ' AND sr.registro_universitario = ?';
            params.push(filters.registro_universitario);
        }

        if (filters.seccion_solicitada) {
            query += ' AND sr.seccion_solicitada = ?';
            params.push(filters.seccion_solicitada);
        }

        if (filters.sigla_grupo_materia) {
            query += ' AND sr.sigla_grupo_materia LIKE ?';
            params.push(`%${filters.sigla_grupo_materia}%`);
        }
        
        if (filters.fecha_desde) {
            query += ' AND sr.fecha >= ?';
            params.push(filters.fecha_desde);
        }
        
        if (filters.fecha_hasta) {
            query += ' AND sr.fecha <= ?';
            params.push(filters.fecha_hasta);
        }

        // Ordenamiento
        query += ' ORDER BY sr.fecha DESC';

        // Paginación
        if (pagination.limit) {
            query += ' LIMIT ?';
            params.push(parseInt(pagination.limit));
            
            if (pagination.offset) {
                query += ' OFFSET ?';
                params.push(parseInt(pagination.offset));
            }
        }

        return this.db.query(query, params);
    }

    async getById(id) {
        const results = await this.db.query(
            'SELECT * FROM support_requests WHERE id = ?',
            [id]
        );
        return results.length > 0 ? results[0] : null;
    }

    async getBySubmissionId(submissionId) {
        const results = await this.db.query(
            'SELECT * FROM support_requests WHERE submission_id = ?',
            [submissionId]
        );
        return results.length > 0 ? results[0] : null;
    }

    async create(data) {
        const {
            submission_id,
            respondent_id,
            fecha,
            email,
            nombre_completo,
            registro_universitario,
            email_contacto,
            celular,
            seccion_solicitada,
            faq,
            boleta_inscripcion,
            fotografia_ci,
            solicitudes_en_linea,
            sigla_grupo_materia,
            nuevo_email,
            nuevo_telefono,
            nueva_direccion,
            comentarios_adicionales,
            rol,
            facultad,
            carrera,
            problema,
            status = 'pending'
        } = data;

        const result = await this.db.run(
            `INSERT INTO support_requests
            (submission_id, respondent_id, fecha, email, nombre_completo, registro_universitario,
             email_contacto, celular, seccion_solicitada, faq, boleta_inscripcion, fotografia_ci,
             solicitudes_en_linea, sigla_grupo_materia, nuevo_email, nuevo_telefono, nueva_direccion,
             comentarios_adicionales, rol, facultad, carrera, problema, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [submission_id, respondent_id, fecha, email, nombre_completo, registro_universitario,
             email_contacto, celular, seccion_solicitada, faq, boleta_inscripcion, fotografia_ci,
             solicitudes_en_linea, sigla_grupo_materia, nuevo_email, nuevo_telefono, nueva_direccion,
             comentarios_adicionales, rol, facultad, carrera, problema, status]
        );

        return this.getById(result.id);
    }

    async update(id, data) {
        const {
            respondent_id,
            fecha,
            email,
            nombre_completo,
            registro_universitario,
            email_contacto,
            celular,
            seccion_solicitada,
            faq,
            boleta_inscripcion,
            fotografia_ci,
            solicitudes_en_linea,
            sigla_grupo_materia,
            nuevo_email,
            nuevo_telefono,
            nueva_direccion,
            comentarios_adicionales,
            rol,
            facultad,
            carrera,
            problema,
            status
        } = data;

        await this.db.run(
            `UPDATE support_requests SET
                respondent_id = ?,
                fecha = ?,
                email = ?,
                nombre_completo = ?,
                registro_universitario = ?,
                email_contacto = ?,
                celular = ?,
                seccion_solicitada = ?,
                faq = ?,
                boleta_inscripcion = ?,
                fotografia_ci = ?,
                solicitudes_en_linea = ?,
                sigla_grupo_materia = ?,
                nuevo_email = ?,
                nuevo_telefono = ?,
                nueva_direccion = ?,
                comentarios_adicionales = ?,
                rol = ?,
                facultad = ?,
                carrera = ?,
                problema = ?,
                status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
            [respondent_id, fecha, email, nombre_completo, registro_universitario, email_contacto,
             celular, seccion_solicitada, faq, boleta_inscripcion, fotografia_ci, solicitudes_en_linea,
             sigla_grupo_materia, nuevo_email, nuevo_telefono, nueva_direccion, comentarios_adicionales,
             rol, facultad, carrera, problema, status, id]
        );

        return this.getById(id);
    }

    async delete(id) {
        const result = await this.db.run(
            'DELETE FROM support_requests WHERE id = ?',
            [id]
        );
        return result.changes > 0;
    }

    async getCount(filters = {}) {
        let query = 'SELECT COUNT(*) as total FROM support_requests WHERE 1=1';
        const params = [];

        if (filters.facultad) {
            query += ' AND facultad = ?';
            params.push(filters.facultad);
        }

        if (filters.rol) {
            query += ' AND rol = ?';
            params.push(filters.rol);
        }

        if (filters.problema) {
            query += ' AND problema LIKE ?';
            params.push(`%${filters.problema}%`);
        }

        if (filters.status) {
            query += ' AND status = ?';
            params.push(filters.status);
        }

        if (filters.nombre_completo) {
            query += ' AND nombre_completo LIKE ?';
            params.push(`%${filters.nombre_completo}%`);
        }

        if (filters.registro_universitario) {
            query += ' AND registro_universitario = ?';
            params.push(filters.registro_universitario);
        }

        if (filters.seccion_solicitada) {
            query += ' AND seccion_solicitada = ?';
            params.push(filters.seccion_solicitada);
        }

        if (filters.sigla_grupo_materia) {
            query += ' AND sigla_grupo_materia LIKE ?';
            params.push(`%${filters.sigla_grupo_materia}%`);
        }

        const result = await this.db.query(query, params);
        return result[0].total;
    }

    async getAnalytics() {
        const analytics = {};

        // Analytics por facultad
        analytics.por_facultad = await this.db.query(`
            SELECT facultad, COUNT(*) as total
            FROM support_requests 
            GROUP BY facultad 
            ORDER BY total DESC
        `);

        // Analytics por rol
        analytics.por_rol = await this.db.query(`
            SELECT rol, COUNT(*) as total
            FROM support_requests 
            GROUP BY rol 
            ORDER BY total DESC
        `);

        // Analytics por tipo de problema
        analytics.por_problema = await this.db.query(`
            SELECT problema, COUNT(*) as total
            FROM support_requests 
            GROUP BY problema 
            ORDER BY total DESC
        `);

        // Analytics por estado
        analytics.por_estado = await this.db.query(`
            SELECT status, COUNT(*) as total
            FROM support_requests 
            GROUP BY status 
            ORDER BY total DESC
        `);

        // Analytics por fecha (últimos 30 días)
        analytics.por_fecha = await this.db.query(`
            SELECT DATE(fecha) as fecha, COUNT(*) as total
            FROM support_requests
            WHERE fecha >= DATE('now', '-30 days')
            GROUP BY DATE(fecha)
            ORDER BY fecha DESC
        `);

        // Analytics por sección solicitada
        analytics.por_seccion = await this.db.query(`
            SELECT seccion_solicitada, COUNT(*) as total
            FROM support_requests
            WHERE seccion_solicitada IS NOT NULL AND seccion_solicitada != ''
            GROUP BY seccion_solicitada
            ORDER BY total DESC
        `);

        // Analytics por materia más solicitada
        analytics.por_materia = await this.db.query(`
            SELECT sigla_grupo_materia, COUNT(*) as total
            FROM support_requests
            WHERE sigla_grupo_materia IS NOT NULL AND sigla_grupo_materia != ''
            GROUP BY sigla_grupo_materia
            ORDER BY total DESC
            LIMIT 10
        `);

        // Totales generales
        analytics.totales = {
            total_solicitudes: analytics.por_facultad.reduce((sum, item) => sum + item.total, 0),
            total_facultades: analytics.por_facultad.length,
            total_roles: analytics.por_rol.length,
            total_tipos_problemas: analytics.por_problema.length,
            total_secciones: analytics.por_seccion.length,
            total_materias: analytics.por_materia.length
        };

        return analytics;
    }
}

module.exports = SupportRequest;