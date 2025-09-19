const fs = require('fs');
const csv = require('csv-parser');
const database = require('../config/database');

class CSVImporter {
    constructor() {
        this.facultadMapping = {
            'Facultad de Ciencias Agrícolas': 'Facultad de Ciencias Agrícolas',
            'Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas': 'Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas',
            'Facultad de Ciencias del Hábitat, Diseño y Arte': 'Facultad de Ciencias del Hábitat, Diseño y Arte',
            'Facultad de Ciencias Económicas y Empresariales': 'Facultad de Ciencias Económicas y Empresariales',
            'Facultad de Ciencias Exactas y Tecnología': 'Facultad de Ciencias Exactas y Tecnología',
            'Facultad de Ciencias Farmacéuticas y Bioquímicas': 'Facultad de Ciencias Farmacéuticas y Bioquímicas',
            'Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales': 'Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales',
            'Facultad de Ciencias Veterinarias': 'Facultad de Ciencias Veterinarias',
            'Facultad de Ciencias de la Salud Humana': 'Facultad de Ciencias de la Salud Humana',
            'Facultad de Humanidades': 'Facultad de Humanidades',
            'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones': 'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones',
            'Facultad de Contaduría': 'Facultad de Contaduría',
            'Facultad de Derecho': 'Facultad de Derecho'
        };
    }

    parseCSVRow(row) {
        const submissionId = row['Submission ID'];
        const respondentId = row['Respondent ID'];
        const fecha = row['Fecha'];
        const rol = row['Selecciona Rol'];
        const facultad = row['Facultad'];
        
        // Buscar carrera en las columnas específicas de carrera
        let carrera = '';
        
        // Buscar en todas las columnas que contengan "Carrera"
        for (const [key, value] of Object.entries(row)) {
            if (key.includes('Carrera') && value && value.trim()) {
                carrera = value.trim();
                break;
            }
        }

        // Buscar problema en cualquier columna que contenga información de problema
        let problema = '';
        
        // Buscar en las columnas de problemas específicas
        const problemasColumns = [
            'Problemas de Estudiantes',
            'Problemas de Docentes', 
            'Problemas de Administrativo'
        ];

        for (const col of problemasColumns) {
            if (row[col] && row[col].trim()) {
                problema = row[col].trim();
                break;
            }
        }
        
        // Si no se encuentra, buscar en todas las columnas que contengan "Problema"
        if (!problema) {
            for (const [key, value] of Object.entries(row)) {
                if (key.includes('Problema') && value && value.trim()) {
                    problema = value.trim();
                    break;
                }
            }
        }
        
        // Si aún no se encuentra, buscar patrones de problemas comunes en cualquier columna
        if (!problema) {
            for (const [key, value] of Object.entries(row)) {
                if (value && value.toString().toLowerCase().includes('problema')) {
                    problema = value.trim();
                    break;
                }
            }
        }

        return {
            submissionId,
            respondentId,
            fecha: this.parseDate(fecha),
            rol,
            facultad,
            carrera,
            problema
        };
    }

    parseDate(dateString) {
        if (!dateString || dateString.trim() === '') {
            return new Date().toISOString(); // Fecha actual si está vacía
        }
        
        try {
            // Formato esperado: 2025-02-13 5:44:58
            let cleanDateString = dateString.trim();
            
            // Si no tiene hora, agregar una por defecto
            if (!cleanDateString.includes(':')) {
                cleanDateString += ' 00:00:00';
            }
            
            const date = new Date(cleanDateString);
            
            // Verificar si la fecha es válida
            if (isNaN(date.getTime())) {
                console.warn(`Fecha inválida: ${dateString}, usando fecha actual`);
                return new Date().toISOString();
            }
            
            return date.toISOString();
        } catch (error) {
            console.warn(`Error parseando fecha: ${dateString}, usando fecha actual`);
            return new Date().toISOString();
        }
    }

    async importFromCSV(filePath) {
        if (!fs.existsSync(filePath)) {
            throw new Error(`Archivo CSV no encontrado: ${filePath}`);
        }

        await database.connect();
        
        const rows = [];
        
        // First, read all rows
        return new Promise((resolve, reject) => {
            // Leer todo el archivo y limpiar BOM
            let fileContent = fs.readFileSync(filePath, 'utf8');
            
            // Remover BOM si existe
            if (fileContent.charCodeAt(0) === 0xFEFF) {
                fileContent = fileContent.slice(1);
            }
            
            // Detectar separador
            const firstLine = fileContent.split('\n')[0];
            
            const csvOptions = {
                separator: ';',  // Usar punto y coma para archivos PRESENCIAL
                quote: '"',      // Manejar comillas
                skipEmptyLines: true
            };
            
            // Crear un stream desde el contenido limpio
            const { Readable } = require('stream');
            const stream = Readable.from([fileContent]);
            
            stream
                .pipe(csv(csvOptions))
                .on('data', (row) => {
                    rows.push(row);
                })
                .on('end', async () => {
                    // Now process all rows
                    let processed = 0;
                    let errors = 0;

                    for (const row of rows) {
                        try {
                            const parsedRow = this.parseCSVRow(row);
                            
                            // Validar datos mínimos requeridos
                            if (!parsedRow.submissionId || !parsedRow.respondentId) {
                                continue; // Saltar filas sin ID
                            }
                            
                            // Si no hay problema, usar un valor por defecto
                            if (!parsedRow.problema) {
                                parsedRow.problema = 'Sin especificar';
                            }
                            
                            await database.run(
                                `INSERT OR REPLACE INTO support_requests 
                                (submission_id, respondent_id, fecha, rol, facultad, carrera, problema, status) 
                                VALUES (?, ?, ?, ?, ?, ?, ?, 'imported')`,
                                [
                                    parsedRow.submissionId,
                                    parsedRow.respondentId,
                                    parsedRow.fecha,
                                    parsedRow.rol || 'No especificado',
                                    parsedRow.facultad || 'No especificada',
                                    parsedRow.carrera || '',
                                    parsedRow.problema
                                ]
                            );
                            processed++;
                            
                            // Solo mostrar cada 10 procesados para no llenar la consola
                            if (processed % 10 === 0) {
                                console.log(`Procesados: ${processed} registros...`);
                            }
                            
                        } catch (error) {
                            errors++;
                            console.error(`Error procesando fila ${errors}: ${error.message}`);
                        }
                    }
                    
                    console.log(`Importación completada. Procesados: ${processed}, Errores: ${errors}`);
                    resolve({ processed, errors });
                })
                .on('error', reject);
        });
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    const csvPath = process.argv[2];
    if (!csvPath) {
        console.error('Uso: node importCSV.js <ruta_archivo_csv>');
        process.exit(1);
    }

    const importer = new CSVImporter();
    importer.importFromCSV(csvPath)
        .then(result => {
            console.log('Importación exitosa:', result);
            process.exit(0);
        })
        .catch(error => {
            console.error('Error en importación:', error);
            process.exit(1);
        });
}

module.exports = CSVImporter;