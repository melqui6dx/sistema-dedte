const database = require('../config/database');

async function migrateDatabase() {
    try {
        console.log('Iniciando migración de base de datos...');
        await database.connect();

        // Lista de nuevas columnas a agregar
        const newColumns = [
            { name: 'email', type: 'VARCHAR(255)' },
            { name: 'nombre_completo', type: 'VARCHAR(255)' },
            { name: 'registro_universitario', type: 'VARCHAR(20)' },
            { name: 'email_contacto', type: 'VARCHAR(255)' },
            { name: 'celular', type: 'VARCHAR(50)' },
            { name: 'seccion_solicitada', type: 'VARCHAR(255)' },
            { name: 'faq', type: 'TEXT' },
            { name: 'boleta_inscripcion', type: 'TEXT' },
            { name: 'fotografia_ci', type: 'TEXT' },
            { name: 'solicitudes_en_linea', type: 'TEXT' },
            { name: 'sigla_grupo_materia', type: 'VARCHAR(100)' },
            { name: 'nuevo_email', type: 'VARCHAR(255)' },
            { name: 'nuevo_telefono', type: 'VARCHAR(50)' },
            { name: 'nueva_direccion', type: 'TEXT' },
            { name: 'comentarios_adicionales', type: 'TEXT' }
        ];

        console.log('Verificando qué columnas necesitan ser agregadas...');

        // Verificar qué columnas existen actualmente
        const tableInfo = await database.query("PRAGMA table_info(support_requests)");
        const existingColumns = tableInfo.map(col => col.name);

        console.log('Columnas existentes:', existingColumns);

        // Agregar solo las columnas que no existen
        for (const column of newColumns) {
            if (!existingColumns.includes(column.name)) {
                try {
                    const alterQuery = `ALTER TABLE support_requests ADD COLUMN ${column.name} ${column.type}`;
                    console.log(`Agregando columna: ${column.name}`);
                    await database.run(alterQuery);
                    console.log(`✓ Columna ${column.name} agregada exitosamente`);
                } catch (error) {
                    console.error(`✗ Error agregando columna ${column.name}:`, error.message);
                }
            } else {
                console.log(`- Columna ${column.name} ya existe, omitiendo`);
            }
        }

        console.log('Verificando estructura final...');
        const finalTableInfo = await database.query("PRAGMA table_info(support_requests)");
        console.log('Columnas finales:', finalTableInfo.map(col => col.name));

        await database.close();
        console.log('Migración completada exitosamente.');

    } catch (error) {
        console.error('Error durante la migración:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    migrateDatabase();
}

module.exports = migrateDatabase;