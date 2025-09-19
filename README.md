# Sistema CRUD de Soporte DEDTE

Sistema de gestión de solicitudes de soporte en línea para la DEDTE (Dirección Especial de Desarrollo Tecnológico Educativo).

## Características

- ✅ **CRUD completo** para solicitudes de soporte
- ✅ **Autenticación** con JWT tokens
- ✅ **Importación CSV** para inicializar datos
- ✅ **Analytics** avanzados por facultades, roles y tipos de problemas
- ✅ **Interfaz web** moderna y responsive
- ✅ **Filtros y paginación** para gestión eficiente
- ✅ **Base de datos SQLite** integrada

## Requisitos

- Node.js (versión 14 o superior)
- npm o yarn

## Instalación

1. **Clonar o descargar el proyecto**
2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Inicializar la base de datos:**
   ```bash
   npm run init-db
   ```

## Uso

### 1. Iniciar el servidor
```bash
npm start
# o para desarrollo con auto-recarga:
npm run dev
```

El servidor estará disponible en: `http://localhost:3000`

### 2. Acceso al sistema
- **URL:** http://localhost:3000
- **Usuario por defecto:** admin
- **Contraseña por defecto:** admin123

### 3. Importar datos CSV
1. Accede a la sección "Importar CSV" en la interfaz web
2. Selecciona tu archivo CSV con la estructura proporcionada
3. El sistema procesará automáticamente las columnas

### 4. Estructura CSV esperada
```
Submission ID, Respondent ID, Fecha, Selecciona Rol, Facultad, Carrera (F. Ciencias Agrícolas), ..., Problemas de Estudiantes, ...
```

## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/verify` - Verificar token

### Solicitudes de Soporte
- `GET /api/support` - Listar solicitudes (con filtros)
- `GET /api/support/:id` - Obtener solicitud por ID
- `POST /api/support` - Crear nueva solicitud
- `PUT /api/support/:id` - Actualizar solicitud
- `DELETE /api/support/:id` - Eliminar solicitud
- `GET /api/support/analytics/data` - Obtener analytics
- `POST /api/support/import/csv` - Importar CSV

## Scripts Disponibles

```bash
# Iniciar servidor
npm start

# Desarrollo con auto-recarga
npm run dev

# Inicializar base de datos
npm run init-db

# Importar CSV desde línea de comandos
npm run import-csv datos.csv
```

## Estructura del Proyecto

```
soporte-dedtev1/
├── config/
│   └── database.js          # Configuración de base de datos
├── database/
│   ├── schema.sql           # Esquema de la base de datos
│   └── soporte.db          # Base de datos SQLite (generada)
├── middleware/
│   └── auth.js             # Middleware de autenticación
├── models/
│   └── SupportRequest.js   # Modelo de solicitudes
├── routes/
│   ├── auth.js             # Rutas de autenticación
│   └── support.js          # Rutas de soporte
├── scripts/
│   ├── initDatabase.js     # Script inicialización DB
│   └── importCSV.js        # Script importación CSV
├── public/
│   ├── index.html          # Interfaz web principal
│   └── app.js              # JavaScript del cliente
├── server.js               # Servidor principal
└── package.json            # Dependencias del proyecto
```

## Analytics Disponibles

El sistema genera automáticamente analytics para:

### 📊 Por Facultad
- Total de solicitudes por facultad
- Gráfico de barras horizontal

### 👥 Por Rol
- Distribución entre Estudiantes, Docentes, Administrativos
- Gráfico circular (pie chart)

### ⚠️ Por Tipo de Problema
- Categorización de problemas más comunes
- Gráfico de barras

### 📅 Por Fecha
- Evolución temporal de solicitudes
- Gráfico de líneas (últimos 30 días)

### 📈 Por Estado
- Distribución de estados: Pendiente, En Progreso, Resuelto
- Gráfico de dona (doughnut)

## Funcionalidades CRUD

### ➕ Crear Solicitudes
- Formulario completo con validaciones
- Campos: ID Submission, Respondent ID, Fecha, Rol, Facultad, Carrera, Problema, Estado

### 📖 Leer/Listar Solicitudes
- Vista tabular paginada
- Filtros por: Facultad, Rol, Estado, Problema
- Búsqueda en tiempo real

### ✏️ Editar Solicitudes
- Modal de edición con todos los campos
- Actualización en tiempo real

### 🗑️ Eliminar Solicitudes
- Confirmación antes de eliminar
- Eliminación suave con confirmación

## Seguridad

- **Autenticación JWT** con tokens seguros
- **Rate limiting** para prevenir ataques
- **Validación** de datos en servidor
- **CORS** configurado apropiadamente

## Base de Datos

### Tablas Principales
- `support_requests` - Solicitudes de soporte
- `users` - Usuarios del sistema
- `facultades` - Catálogo de facultades
- `roles` - Catálogo de roles
- `tipos_problemas` - Catálogo de tipos de problemas

## Configuración Avanzada

### Variables de Entorno
```bash
PORT=3000                    # Puerto del servidor
JWT_SECRET=tu_secret_key     # Clave secreta JWT
NODE_ENV=production          # Entorno
FRONTEND_URL=http://localhost:3000  # URL del frontend
```

### Base de Datos
- **Motor:** SQLite3
- **Ubicación:** `database/soporte.db`
- **Esquema:** `database/schema.sql`

## Troubleshooting

### Error: "ENOENT: no such file or directory"
```bash
# Asegúrate de que el directorio database existe
mkdir -p database
npm run init-db
```

### Error: "Port already in use"
```bash
# Cambiar el puerto en server.js o usar variable de entorno
PORT=3001 npm start
```

### Error: "Token inválido"
```bash
# Limpiar localStorage y volver a hacer login
# O reiniciar el servidor para generar nuevos tokens
```

## Contribución

1. Fork del repositorio
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## Licencia

MIT License - ver archivo LICENSE para detalles.

## Soporte

Para soporte técnico o preguntas, contactar al equipo de desarrollo de la DEDTE.