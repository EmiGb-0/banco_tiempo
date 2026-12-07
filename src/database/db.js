import * as SQLite from 'expo-sqlite';

const DB_NAME = 'banco_de_tiempo.db';
let dbPromise = null;

/**
 * Abre e inicializa la base de datos SQLite una sola vez.
 */
export async function getDB() {
  if (!dbPromise) {
    dbPromise = inicializarBD().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

async function inicializarBD() {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync('PRAGMA user_version');
  const version = versionRow ? versionRow.user_version : 0;

  if (version < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS roles (
          id_rol INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL UNIQUE,
          descripcion TEXT
        );

        CREATE TABLE IF NOT EXISTS usuarios (
          id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
          id_rol INTEGER NOT NULL,
          nombre TEXT NOT NULL,
          apellido_paterno TEXT NOT NULL,
          apellido_materno TEXT,
          correo TEXT NOT NULL UNIQUE,
          contrasena_hash TEXT NOT NULL,
          telefono TEXT,
          descripcion TEXT,
          foto_url TEXT,
          estado TEXT NOT NULL DEFAULT 'Activo',
          fecha_registro TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
        );

        CREATE TABLE IF NOT EXISTS categorias (
          id_categoria INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL UNIQUE,
          descripcion TEXT,
          icono TEXT NOT NULL DEFAULT '✎',
          color TEXT NOT NULL DEFAULT '#16805f',
          estado TEXT NOT NULL DEFAULT 'Activa'
        );

        CREATE TABLE IF NOT EXISTS habilidades (
          id_habilidad INTEGER PRIMARY KEY AUTOINCREMENT,
          id_categoria INTEGER NOT NULL,
          nombre TEXT NOT NULL,
          descripcion TEXT,
          FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
        );

        CREATE TABLE IF NOT EXISTS usuario_habilidad (
          id_usuario INTEGER NOT NULL,
          id_habilidad INTEGER NOT NULL,
          nivel TEXT NOT NULL,
          fecha_registro TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id_usuario, id_habilidad),
          FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
          FOREIGN KEY (id_habilidad) REFERENCES habilidades(id_habilidad)
        );

        CREATE TABLE IF NOT EXISTS servicios (
          id_servicio INTEGER PRIMARY KEY AUTOINCREMENT,
          id_usuario INTEGER NOT NULL,
          id_categoria INTEGER NOT NULL,
          titulo TEXT NOT NULL,
          descripcion TEXT NOT NULL,
          duracion_estimada INTEGER NOT NULL,
          modalidad TEXT NOT NULL,
          estado TEXT NOT NULL DEFAULT 'Publicado',
          fecha_publicacion TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
          FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
        );

        CREATE TABLE IF NOT EXISTS servicio_habilidad (
          id_servicio INTEGER NOT NULL,
          id_habilidad INTEGER NOT NULL,
          PRIMARY KEY (id_servicio, id_habilidad),
          FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio),
          FOREIGN KEY (id_habilidad) REFERENCES habilidades(id_habilidad)
        );

        CREATE TABLE IF NOT EXISTS disponibilidad_servicio (
          id_disponibilidad INTEGER PRIMARY KEY AUTOINCREMENT,
          id_servicio INTEGER NOT NULL,
          dia_semana INTEGER NOT NULL,
          hora_inicio TEXT NOT NULL,
          hora_fin TEXT NOT NULL,
          FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio)
        );

        CREATE TABLE IF NOT EXISTS solicitudes (
          id_solicitud INTEGER PRIMARY KEY AUTOINCREMENT,
          id_servicio INTEGER NOT NULL,
          id_solicitante INTEGER NOT NULL,
          horas_solicitadas INTEGER NOT NULL,
          mensaje TEXT,
          fecha_solicitud TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          estado TEXT NOT NULL DEFAULT 'Pendiente',
          FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio),
          FOREIGN KEY (id_solicitante) REFERENCES usuarios(id_usuario)
        );

        CREATE TABLE IF NOT EXISTS intercambios (
          id_intercambio INTEGER PRIMARY KEY AUTOINCREMENT,
          id_solicitud INTEGER NOT NULL UNIQUE,
          fecha_programada TEXT NOT NULL,
          horas_acordadas INTEGER NOT NULL,
          horas_realizadas INTEGER,
          confirmado_solicitante INTEGER NOT NULL DEFAULT 0,
          confirmado_proveedor INTEGER NOT NULL DEFAULT 0,
          estado TEXT NOT NULL DEFAULT 'Programado',
          fecha_finalizacion TEXT,
          FOREIGN KEY (id_solicitud) REFERENCES solicitudes(id_solicitud)
        );

        CREATE TABLE IF NOT EXISTS movimientos_credito (
          id_movimiento INTEGER PRIMARY KEY AUTOINCREMENT,
          id_usuario INTEGER NOT NULL,
          id_intercambio INTEGER NOT NULL,
          tipo_movimiento TEXT NOT NULL,
          cantidad INTEGER NOT NULL,
          descripcion TEXT,
          fecha_movimiento TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
          FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio)
        );

        CREATE TABLE IF NOT EXISTS calificaciones (
          id_calificacion INTEGER PRIMARY KEY AUTOINCREMENT,
          id_intercambio INTEGER NOT NULL,
          id_evaluador INTEGER NOT NULL,
          id_evaluado INTEGER NOT NULL,
          puntuacion INTEGER NOT NULL,
          comentario TEXT,
          fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio),
          FOREIGN KEY (id_evaluador) REFERENCES usuarios(id_usuario),
          FOREIGN KEY (id_evaluado) REFERENCES usuarios(id_usuario),
          UNIQUE (id_intercambio, id_evaluador, id_evaluado)
        );

        CREATE TABLE IF NOT EXISTS favoritos (
          id_favorito INTEGER PRIMARY KEY AUTOINCREMENT,
          id_usuario INTEGER NOT NULL,
          id_servicio INTEGER NOT NULL,
          fecha_agregado TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
          FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio),
          UNIQUE (id_usuario, id_servicio)
        );
      `);

      // Datos iniciales (de tu script SQL)
      await db.execAsync(`
        INSERT OR IGNORE INTO roles (id_rol, nombre, descripcion) VALUES
          (1, 'Administrador', 'Administra el sistema'),
          (2, 'Usuario', 'Estudiante de Ingenieria en Sistemas');

        INSERT OR IGNORE INTO usuarios
          (id_usuario, id_rol, nombre, apellido_paterno, apellido_materno, correo, contrasena_hash, telefono, descripcion, foto_url, estado)
        VALUES
          (1, 1, 'Carlos', 'Hernandez', 'Lopez', 'carlos.hdz@universidad.edu', 'hash123', '4421234567', 'Administrador del sistema y estudiante de sistemas', NULL, 'Activo'),
          (2, 2, 'Ana', 'Martinez', 'Garcia', 'ana.martinez@universidad.edu', 'hash123', '4422345678', 'Estudiante con conocimientos de desarrollo web', NULL, 'Activo'),
          (3, 2, 'Luis', 'Ramirez', 'Torres', 'luis.ramirez@universidad.edu', 'hash123', '4423456789', 'Estudiante especializado en bases de datos', NULL, 'Activo'),
          (4, 2, 'Sofia', 'Lopez', 'Mendoza', 'sofia.lopez@universidad.edu', 'hash123', '4424567890', 'Estudiante de sistemas con experiencia en diseño UI', NULL, 'Activo'),
          (5, 2, 'Miguel', 'Perez', 'Sanchez', 'miguel.perez@universidad.edu', 'hash123', '4425678901', 'Estudiante con conocimientos de redes y soporte', NULL, 'Activo'),
          (6, 2, 'Valeria', 'Gomez', 'Castillo', 'valeria.gomez@universidad.edu', 'hash123', '4426789012', 'Estudiante interesada en desarrollo movil', NULL, 'Activo'),
          (7, 2, 'Diego', 'Fernandez', 'Ruiz', 'diego.fernandez@universidad.edu', 'hash123', '4427890123', 'Estudiante con experiencia en Python', NULL, 'Activo');

        INSERT OR IGNORE INTO categorias (id_categoria, nombre, descripcion, icono, color, estado) VALUES
          (1, 'Programacion', 'Desarrollo de software y lenguajes de programacion', '▣', '#16805f', 'Activa'),
          (2, 'Bases de datos', 'Diseño, consultas y administracion de bases de datos', '✦', '#3c9d74', 'Activa'),
          (3, 'Desarrollo web', 'Creacion de paginas y aplicaciones web', '✎', '#4f7cac', 'Activa'),
          (4, 'Redes y soporte', 'Configuracion de redes y soporte tecnico', '⌂', '#c99a2e', 'Activa'),
          (5, 'Diseño de software', 'Diseño de interfaces y modelado de sistemas', '✿', '#6b5b95', 'Activa');

        INSERT OR IGNORE INTO habilidades (id_habilidad, id_categoria, nombre, descripcion) VALUES
          (1, 1, 'Python', 'Programacion con Python'),
          (2, 1, 'Java', 'Programacion orientada a objetos con Java'),
          (3, 1, 'C++', 'Programacion con C++'),
          (4, 2, 'MySQL', 'Creacion y consultas en MySQL'),
          (5, 2, 'Modelado de bases de datos', 'Diseño de modelos relacionales'),
          (6, 3, 'HTML y CSS', 'Desarrollo de interfaces web'),
          (7, 3, 'JavaScript', 'Programacion de aplicaciones web'),
          (8, 3, 'React', 'Desarrollo de interfaces con React'),
          (9, 4, 'Configuracion de redes', 'Configuracion de redes informaticas'),
          (10, 4, 'Soporte tecnico', 'Mantenimiento y solucion de problemas'),
          (11, 5, 'Figma', 'Diseño de interfaces de usuario'),
          (12, 5, 'UML', 'Modelado de sistemas mediante UML');

        INSERT OR IGNORE INTO servicios
          (id_servicio, id_usuario, id_categoria, titulo, descripcion, duracion_estimada, modalidad, estado)
        VALUES
          (1, 2, 3, 'Creacion de pagina web', 'Ayuda para desarrollar una pagina web utilizando HTML y CSS', 2.00, 'Virtual', 'Publicado'),
          (2, 3, 2, 'Asesoria de MySQL', 'Asesoria para crear tablas, relaciones y consultas SQL', 1.50, 'Virtual', 'Publicado'),
          (3, 4, 5, 'Diseño de interfaz en Figma', 'Apoyo para diseñar interfaces de aplicaciones escolares', 2.00, 'Presencial', 'Publicado'),
          (4, 5, 4, 'Configuracion de red', 'Ayuda para configurar una red local y solucionar problemas', 1.00, 'Presencial', 'Publicado'),
          (5, 6, 1, 'Asesoria de Java', 'Apoyo en programacion orientada a objetos con Java', 2.00, 'Virtual', 'Publicado'),
          (6, 7, 1, 'Asesoria de Python', 'Ayuda con estructuras de datos y programacion en Python', 1.50, 'Virtual', 'Publicado'),
          (7, 3, 2, 'Diseño de base de datos', 'Apoyo para realizar modelos entidad relacion y normalizacion', 2.00, 'Presencial', 'Publicado'),
          (8, 2, 3, 'Introduccion a React', 'Asesoria para crear interfaces utilizando React', 2.00, 'Virtual', 'Publicado');
      `);

      await db.execAsync('PRAGMA user_version = 1;');
    });
  }

  if (version < 2) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        INSERT OR IGNORE INTO solicitudes (id_solicitud, id_servicio, id_solicitante, horas_solicitadas, mensaje, estado) VALUES
          (1, 2, 2, 1.50, 'Necesito ayuda con las consultas JOIN de MySQL', 'Aceptada'),
          (2, 1, 3, 2.00, 'Necesito apoyo para crear una pagina web para una practica', 'Aceptada'),
          (3, 5, 7, 2.00, 'Quiero aprender mas sobre clases y objetos en Java', 'Aceptada'),
          (4, 6, 4, 1.50, 'Necesito ayuda con listas y estructuras de datos en Python', 'Pendiente'),
          (5, 3, 6, 2.00, 'Necesito diseñar las interfaces de una aplicacion escolar', 'Aceptada'),
          (6, 4, 2, 1.00, 'Tengo problemas con la configuracion de mi red local', 'Pendiente');

        INSERT OR IGNORE INTO intercambios
          (id_intercambio, id_solicitud, fecha_programada, horas_acordadas, horas_realizadas, confirmado_solicitante, confirmado_proveedor, estado, fecha_finalizacion)
        VALUES
          (1, 1, '2026-10-20 10:00:00', 1.50, 1.50, 1, 1, 'Completado', '2026-10-20 11:30:00'),
          (2, 2, '2026-10-21 12:00:00', 2.00, 2.00, 1, 1, 'Completado', '2026-10-21 14:00:00'),
          (3, 3, '2026-10-22 15:00:00', 2.00, 2.00, 1, 1, 'Completado', '2026-10-22 17:00:00'),
          (4, 5, '2026-10-23 14:00:00', 2.00, NULL, 0, 0, 'Programado', NULL);

        INSERT OR IGNORE INTO calificaciones (id_calificacion, id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario) VALUES
          (1, 1, 2, 3, 5, 'Explico muy bien las consultas de MySQL'),
          (2, 1, 3, 2, 5, 'Fue una buena experiencia de aprendizaje'),
          (3, 2, 3, 2, 4, 'La pagina web quedo muy bien'),
          (4, 2, 2, 3, 5, 'Excelente apoyo para mi practica'),
          (5, 3, 7, 6, 5, 'La asesoria de Java fue muy clara'),
          (6, 3, 6, 7, 4, 'Buen compañero y explicaciones utiles');
      `);

      await db.execAsync('PRAGMA user_version = 2;');
    });
  }

  if (version < 3) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS reportes (
          id_reporte INTEGER PRIMARY KEY AUTOINCREMENT,
          titulo TEXT NOT NULL,
          tipo TEXT NOT NULL,
          formato TEXT NOT NULL,
          peso TEXT NOT NULL DEFAULT '120 KB',
          nota TEXT,
          resumen_datos TEXT,
          estado TEXT NOT NULL DEFAULT 'Listo',
          fecha_creacion TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );

        INSERT OR IGNORE INTO movimientos_credito (id_movimiento, id_usuario, id_intercambio, tipo_movimiento, cantidad, descripcion) VALUES
          (1, 2, 1, 'Debito', 1.50, 'Creditos utilizados por asesoria de MySQL'),
          (2, 3, 1, 'Credito', 1.50, 'Creditos recibidos por asesoria de MySQL'),
          (3, 3, 2, 'Debito', 2.00, 'Creditos utilizados por pagina web'),
          (4, 2, 2, 'Credito', 2.00, 'Creditos recibidos por pagina web'),
          (5, 7, 3, 'Debito', 2.00, 'Creditos utilizados por asesoria de Java'),
          (6, 6, 3, 'Credito', 2.00, 'Creditos recibidos por asesoria de Java');

        INSERT OR IGNORE INTO reportes (id_reporte, titulo, tipo, formato, peso, nota, resumen_datos, estado, fecha_creacion) VALUES
          (1, 'Usuarios activos', 'Usuarios', 'PDF', '1.2 MB', 'Corte general de estudiantes registrados', '7 usuarios registrados · 7 activos · 1 administrador', 'Listo', '2026-11-05'),
          (2, 'Servicios publicados', 'Servicios', 'Excel', '860 KB', 'Listado por categoría y modalidad', '8 servicios publicados en 5 categorías', 'Listo', '2026-11-01'),
          (3, 'Movimientos de créditos', 'Créditos', 'CSV', '420 KB', 'Balance de horas intercambiadas', '6 movimientos · 11.00 créditos totales', 'Listo', '2026-10-28'),
          (4, 'Actividad mensual', 'Actividad', 'PDF', '540 KB', 'Resumen de solicitudes e intercambios', '6 solicitudes · 3 intercambios completados', 'Listo', '2026-11-05');
      `);

      await db.execAsync('PRAGMA user_version = 3;');
    });
  }

  if (version < 4) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        INSERT OR IGNORE INTO usuario_habilidad (id_usuario, id_habilidad, nivel) VALUES
          (2, 6, 'Avanzado'),
          (2, 7, 'Intermedio'),
          (2, 8, 'Intermedio'),
          (3, 4, 'Avanzado'),
          (3, 5, 'Avanzado'),
          (3, 2, 'Intermedio'),
          (4, 11, 'Avanzado'),
          (5, 9, 'Avanzado'),
          (6, 2, 'Intermedio'),
          (7, 1, 'Avanzado');

        INSERT OR IGNORE INTO favoritos (id_favorito, id_usuario, id_servicio) VALUES
          (1, 2, 6),
          (2, 2, 3),
          (3, 3, 1),
          (4, 4, 2),
          (5, 5, 8),
          (6, 6, 7),
          (7, 7, 5);
      `);

      await db.execAsync('PRAGMA user_version = 4;');
    });
  }

  // Version 5: índices y tablas auxiliares para ajustes locales y avisos.
  if (version < 5) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_servicios_estado_categoria
          ON servicios(estado, id_categoria);
        CREATE INDEX IF NOT EXISTS idx_servicios_usuario
          ON servicios(id_usuario);
        CREATE INDEX IF NOT EXISTS idx_solicitudes_solicitante
          ON solicitudes(id_solicitante, estado);
        CREATE INDEX IF NOT EXISTS idx_solicitudes_servicio
          ON solicitudes(id_servicio, estado);
        CREATE INDEX IF NOT EXISTS idx_movimientos_usuario
          ON movimientos_credito(id_usuario, fecha_movimiento);
        CREATE INDEX IF NOT EXISTS idx_calificaciones_evaluado
          ON calificaciones(id_evaluado);

        CREATE TABLE IF NOT EXISTS ajustes_credito (
          id_ajuste INTEGER PRIMARY KEY AUTOINCREMENT,
          id_usuario INTEGER NOT NULL,
          tipo_movimiento TEXT NOT NULL CHECK (tipo_movimiento IN ('Credito', 'Debito')),
          cantidad INTEGER NOT NULL CHECK (cantidad > 0),
          descripcion TEXT NOT NULL,
          fecha_ajuste TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
        );

        CREATE TABLE IF NOT EXISTS avisos (
          id_aviso INTEGER PRIMARY KEY AUTOINCREMENT,
          id_usuario INTEGER,
          titulo TEXT NOT NULL,
          descripcion TEXT NOT NULL,
          fecha_publicacion TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          activo INTEGER NOT NULL DEFAULT 1,
          FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
        );

        PRAGMA user_version = 5;
      `);
    });
  }

  // Version 6: crédito inicial de bienvenida para participantes existentes.
  if (version < 6) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        INSERT INTO ajustes_credito (id_usuario, tipo_movimiento, cantidad, descripcion)
        SELECT u.id_usuario, 'Credito', 5, 'Crédito de bienvenida'
        FROM usuarios u
        WHERE u.id_rol = 2
          AND NOT EXISTS (
            SELECT 1 FROM ajustes_credito a
            WHERE a.id_usuario = u.id_usuario
              AND a.descripcion = 'Crédito de bienvenida'
          );
        PRAGMA user_version = 6;
      `);
    });
  }


  // Version 7: créditos y tiempos enteros, más categorías y servicios de Ingeniería en Sistemas.
  if (version < 7) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        -- Los registros de demostración anteriores tenían fracciones de hora/crédito.
        UPDATE servicios SET duracion_estimada = CAST(ROUND(duracion_estimada) AS INTEGER);
        UPDATE solicitudes SET horas_solicitadas = CAST(ROUND(horas_solicitadas) AS INTEGER);
        UPDATE intercambios SET horas_acordadas = CAST(ROUND(horas_acordadas) AS INTEGER);
        UPDATE intercambios SET horas_realizadas = CAST(ROUND(horas_realizadas) AS INTEGER)
          WHERE horas_realizadas IS NOT NULL;
        UPDATE movimientos_credito SET cantidad = CAST(ROUND(cantidad) AS INTEGER);
        UPDATE ajustes_credito SET cantidad = CAST(ROUND(cantidad) AS INTEGER);

        INSERT OR IGNORE INTO categorias (nombre, descripcion, icono, color, estado) VALUES
          ('Ciberseguridad', 'Seguridad informática, protección de sistemas y análisis de vulnerabilidades', '⌑', '#a33b45', 'Activa'),
          ('Desarrollo móvil', 'Creación de aplicaciones móviles para Android e iOS', '▣', '#5276a7', 'Activa'),
          ('Ciencia de datos', 'Análisis de datos, estadística y aprendizaje automático', '▤', '#8b6a9f', 'Activa'),
          ('Sistemas operativos y servidores', 'Administración de Linux, Windows Server y servicios de red', '⌘', '#667085', 'Activa'),
          ('Computación en la nube y DevOps', 'Despliegue, contenedores, integración continua y servicios cloud', '☁', '#398b9b', 'Activa');

        INSERT OR IGNORE INTO habilidades (id_categoria, nombre, descripcion)
        SELECT c.id_categoria, h.nombre, h.descripcion
        FROM categorias c JOIN (
          SELECT 'Programacion' AS categoria, 'JavaScript avanzado' AS nombre, 'Programación con JavaScript y manejo de asincronía' AS descripcion
          UNION ALL SELECT 'Programacion', 'C#', 'Programación orientada a objetos con C#'
          UNION ALL SELECT 'Programacion', 'Estructuras de datos y algoritmos', 'Implementación de listas, pilas, colas, árboles y algoritmos'
          UNION ALL SELECT 'Ciberseguridad', 'Seguridad de aplicaciones', 'Buenas prácticas para proteger aplicaciones'
          UNION ALL SELECT 'Ciberseguridad', 'Análisis básico de vulnerabilidades', 'Identificación de riesgos comunes en sistemas'
          UNION ALL SELECT 'Desarrollo móvil', 'React Native y Expo', 'Desarrollo de aplicaciones móviles multiplataforma'
          UNION ALL SELECT 'Desarrollo móvil', 'Diseño de interfaces móviles', 'Diseño de pantallas y navegación móvil'
          UNION ALL SELECT 'Ciencia de datos', 'Python para análisis de datos', 'Procesamiento y análisis de conjuntos de datos'
          UNION ALL SELECT 'Ciencia de datos', 'SQL y consultas analíticas', 'Consultas y reportes para análisis de información'
          UNION ALL SELECT 'Sistemas operativos y servidores', 'Linux', 'Uso y administración básica de sistemas Linux'
          UNION ALL SELECT 'Sistemas operativos y servidores', 'Windows Server', 'Configuración de usuarios y servicios en Windows Server'
          UNION ALL SELECT 'Computación en la nube y DevOps', 'Docker', 'Contenedores para aplicaciones y entornos de desarrollo'
          UNION ALL SELECT 'Computación en la nube y DevOps', 'Despliegue de aplicaciones', 'Publicación y configuración de aplicaciones en la nube'
        ) h ON h.categoria = c.nombre
        WHERE NOT EXISTS (
          SELECT 1 FROM habilidades existente
          WHERE existente.id_categoria = c.id_categoria AND existente.nombre = h.nombre
        );

        INSERT OR IGNORE INTO servicios
          (id_usuario, id_categoria, titulo, descripcion, duracion_estimada, modalidad, estado)
        SELECT datos.id_usuario, c.id_categoria, datos.titulo, datos.descripcion,
               datos.duracion, datos.modalidad, 'Publicado'
        FROM (
          SELECT 7 AS id_usuario, 'Programacion' AS categoria, 'Asesoría de estructuras de datos' AS titulo,
                 'Explicación práctica de listas enlazadas, pilas, colas y árboles en Python.' AS descripcion, 2 AS duracion, 'Virtual' AS modalidad
          UNION ALL SELECT 6, 'Desarrollo móvil', 'Introducción a React Native', 'Apoyo para crear pantallas móviles y navegar entre ellas usando Expo.', 2, 'Virtual'
          UNION ALL SELECT 5, 'Sistemas operativos y servidores', 'Instalación y configuración de Linux', 'Ayuda para instalar una distribución Linux y conocer sus comandos básicos.', 2, 'Presencial'
          UNION ALL SELECT 3, 'Ciencia de datos', 'Análisis de datos con Python', 'Asesoría para limpiar datos, realizar operaciones y generar gráficas sencillas.', 2, 'Virtual'
          UNION ALL SELECT 2, 'Ciberseguridad', 'Buenas prácticas de ciberseguridad', 'Revisión de contraseñas, permisos y medidas básicas para proteger cuentas y aplicaciones.', 1, 'Virtual'
          UNION ALL SELECT 4, 'Desarrollo web', 'Maquetación web adaptable', 'Apoyo para construir páginas responsivas con HTML, CSS y Flexbox.', 2, 'Virtual'
          UNION ALL SELECT 5, 'Redes y soporte', 'Diagnóstico de problemas de red', 'Identificación de fallas de conectividad y configuración básica de redes locales.', 1, 'Presencial'
          UNION ALL SELECT 7, 'Computación en la nube y DevOps', 'Introducción a Docker', 'Explicación de imágenes, contenedores y ejecución de una aplicación sencilla.', 2, 'Virtual'
        ) datos
        JOIN categorias c ON c.nombre = datos.categoria
        JOIN usuarios u ON u.id_usuario = datos.id_usuario
        WHERE NOT EXISTS (
          SELECT 1 FROM servicios existente
          WHERE existente.id_usuario = datos.id_usuario AND existente.titulo = datos.titulo
        );

        INSERT OR IGNORE INTO servicio_habilidad (id_servicio, id_habilidad)
        SELECT s.id_servicio, h.id_habilidad
        FROM servicios s
        JOIN (
          SELECT 'Asesoría de estructuras de datos' AS servicio, 'Estructuras de datos y algoritmos' AS habilidad
          UNION ALL SELECT 'Introducción a React Native', 'React Native y Expo'
          UNION ALL SELECT 'Instalación y configuración de Linux', 'Linux'
          UNION ALL SELECT 'Análisis de datos con Python', 'Python para análisis de datos'
          UNION ALL SELECT 'Buenas prácticas de ciberseguridad', 'Seguridad de aplicaciones'
          UNION ALL SELECT 'Maquetación web adaptable', 'HTML y CSS'
          UNION ALL SELECT 'Diagnóstico de problemas de red', 'Configuracion de redes'
          UNION ALL SELECT 'Introducción a Docker', 'Docker'
        ) relacion ON relacion.servicio = s.titulo
        JOIN habilidades h ON h.nombre = relacion.habilidad
        WHERE NOT EXISTS (
          SELECT 1 FROM servicio_habilidad sh
          WHERE sh.id_servicio = s.id_servicio AND sh.id_habilidad = h.id_habilidad
        );

        -- Evita que se registren fracciones incluso si una operación omite la validación de JavaScript.
        CREATE TRIGGER IF NOT EXISTS trg_movimientos_credito_entero_insert
        BEFORE INSERT ON movimientos_credito
        WHEN NEW.cantidad != CAST(NEW.cantidad AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'Los créditos deben ser números enteros.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_movimientos_credito_entero_update
        BEFORE UPDATE OF cantidad ON movimientos_credito
        WHEN NEW.cantidad != CAST(NEW.cantidad AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'Los créditos deben ser números enteros.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_ajustes_credito_entero_insert
        BEFORE INSERT ON ajustes_credito
        WHEN NEW.cantidad != CAST(NEW.cantidad AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'Los créditos deben ser números enteros.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_ajustes_credito_entero_update
        BEFORE UPDATE OF cantidad ON ajustes_credito
        WHEN NEW.cantidad != CAST(NEW.cantidad AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'Los créditos deben ser números enteros.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_servicios_horas_enteras_insert
        BEFORE INSERT ON servicios
        WHEN NEW.duracion_estimada != CAST(NEW.duracion_estimada AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'La duración debe expresarse en horas enteras.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_servicios_horas_enteras_update
        BEFORE UPDATE OF duracion_estimada ON servicios
        WHEN NEW.duracion_estimada != CAST(NEW.duracion_estimada AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'La duración debe expresarse en horas enteras.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_solicitudes_horas_enteras_insert
        BEFORE INSERT ON solicitudes
        WHEN NEW.horas_solicitadas != CAST(NEW.horas_solicitadas AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'Las horas solicitadas deben ser enteras.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_solicitudes_horas_enteras_update
        BEFORE UPDATE OF horas_solicitadas ON solicitudes
        WHEN NEW.horas_solicitadas != CAST(NEW.horas_solicitadas AS INTEGER)
        BEGIN SELECT RAISE(ABORT, 'Las horas solicitadas deben ser enteras.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_intercambios_horas_enteras_insert
        BEFORE INSERT ON intercambios
        WHEN NEW.horas_acordadas != CAST(NEW.horas_acordadas AS INTEGER)
          OR (NEW.horas_realizadas IS NOT NULL AND NEW.horas_realizadas != CAST(NEW.horas_realizadas AS INTEGER))
        BEGIN SELECT RAISE(ABORT, 'Las horas del intercambio deben ser enteras.'); END;

        CREATE TRIGGER IF NOT EXISTS trg_intercambios_horas_enteras_update
        BEFORE UPDATE OF horas_acordadas, horas_realizadas ON intercambios
        WHEN NEW.horas_acordadas != CAST(NEW.horas_acordadas AS INTEGER)
          OR (NEW.horas_realizadas IS NOT NULL AND NEW.horas_realizadas != CAST(NEW.horas_realizadas AS INTEGER))
        BEGIN SELECT RAISE(ABORT, 'Las horas del intercambio deben ser enteras.'); END;

        PRAGMA user_version = 7;
      `);
    });
  }

  return db;
}
