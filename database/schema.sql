-- Esquema de la base de datos para el sistema de soporte DEDTE

-- Tabla de usuarios para autenticación
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla principal de solicitudes de soporte
CREATE TABLE IF NOT EXISTS support_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id VARCHAR(10) UNIQUE NOT NULL,
    respondent_id VARCHAR(10) NOT NULL,
    fecha DATETIME NOT NULL,
    email VARCHAR(255),
    nombre_completo VARCHAR(255),
    registro_universitario VARCHAR(20),
    email_contacto VARCHAR(255),
    celular VARCHAR(50),
    seccion_solicitada VARCHAR(255),
    faq TEXT,
    boleta_inscripcion TEXT,
    fotografia_ci TEXT,
    solicitudes_en_linea TEXT,
    sigla_grupo_materia VARCHAR(100),
    nuevo_email VARCHAR(255),
    nuevo_telefono VARCHAR(50),
    nueva_direccion TEXT,
    comentarios_adicionales TEXT,
    rol VARCHAR(50) NOT NULL,
    facultad VARCHAR(200) NOT NULL,
    carrera VARCHAR(200),
    problema VARCHAR(500) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de categorías de facultades para normalización
CREATE TABLE IF NOT EXISTS facultades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(200) UNIQUE NOT NULL,
    abreviacion VARCHAR(50),
    activa BOOLEAN DEFAULT 1
);

-- Tabla de roles disponibles
CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    activo BOOLEAN DEFAULT 1
);

-- Tabla de tipos de problemas
CREATE TABLE IF NOT EXISTS tipos_problemas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descripcion VARCHAR(500) UNIQUE NOT NULL,
    categoria VARCHAR(100),
    activo BOOLEAN DEFAULT 1
);

-- Insertar datos iniciales (el usuario admin se crea con el script create-admin)

INSERT OR IGNORE INTO facultades (nombre, abreviacion) VALUES
('Facultad de Ciencias Agrícolas', 'FCA'),
('Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas', 'FCCASGF'),
('Facultad de Ciencias del Hábitat, Diseño y Arte', 'FCHDA'),
('Facultad de Ciencias Económicas y Empresariales', 'FCEE'),
('Facultad de Ciencias Exactas y Tecnología', 'FCET'),
('Facultad de Ciencias Farmacéuticas y Bioquímicas', 'FCFB'),
('Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales', 'FCJPSRI'),
('Facultad de Ciencias Veterinarias', 'FCV'),
('Facultad de Ciencias de la Salud Humana', 'FCSH'),
('Facultad de Humanidades', 'FH'),
('Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones', 'FICCT'),
('Facultad de Contaduría', 'FC'),
('Facultad de Derecho', 'FD');

INSERT OR IGNORE INTO roles (nombre) VALUES
('Estudiante'),
('Docente'),
('Administrativo');

INSERT OR IGNORE INTO tipos_problemas (descripcion, categoria) VALUES
('Problemas al ingresar a la plataforma', 'Acceso'),
('Problemas al recuperar Contraseña', 'Acceso'),
('Problemas de Estudiantes', 'General'),
('Problemas de Docentes', 'General'),
('Problemas de Administrativo', 'General');