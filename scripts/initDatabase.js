const database = require('../config/database');

async function initializeDatabase() {
    try {
        console.log('Inicializando base de datos...');
        await database.connect();
        console.log('Base de datos inicializada correctamente.');
        
        // Verificar que las tablas se crearon
        const tables = await database.query(`
            SELECT name FROM sqlite_master 
            WHERE type='table' 
            ORDER BY name;
        `);
        
        console.log('Tablas creadas:');
        tables.forEach(table => {
            console.log(`- ${table.name}`);
        });

        // Verificar usuario admin
        const adminUser = await database.query(
            'SELECT username FROM users WHERE username = ?', 
            ['admin']
        );
        
        if (adminUser.length > 0) {
            console.log('Usuario admin creado (username: admin, password: admin123)');
        }
        
        await database.close();
        
    } catch (error) {
        console.error('Error inicializando base de datos:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    initializeDatabase();
}

module.exports = initializeDatabase;