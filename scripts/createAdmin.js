const bcrypt = require('bcryptjs');
const database = require('../config/database');

async function createAdminUser() {
    try {
        console.log('Creando usuario administrador...');
        
        await database.connect();
        
        // Hash de la contraseña "admin123"
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        // Eliminar usuario admin existente si existe
        await database.run('DELETE FROM users WHERE username = ?', ['admin']);
        
        // Crear nuevo usuario admin
        await database.run(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            ['admin', hashedPassword, 'admin']
        );
        
        console.log('Usuario administrador creado exitosamente:');
        console.log('Usuario: admin');
        console.log('Contraseña: admin123');
        
        await database.close();
        
    } catch (error) {
        console.error('Error creando usuario administrador:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    createAdminUser();
}

module.exports = createAdminUser;