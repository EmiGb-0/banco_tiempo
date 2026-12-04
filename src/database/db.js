import * as SQLite from 'expo-sqlite';

const DB_NAME = 'banco_de_tiempo.db';
let dbPromise = null;

/**
 * Abre e inicializa la base de datos SQLite una sola vez.
 */
export async function getDB() {
  if (!dbPromise) {
    dbPromise = inicializarBD();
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
          duracion_estimada REAL NOT NULL,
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
          horas_solicitadas REAL NOT NULL,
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
          horas_acordadas REAL NOT NULL,
          horas_realizadas REAL,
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
          cantidad REAL NOT NULL,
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

  return db;
}
