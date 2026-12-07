import { getDB } from '../database/db';

/**
 * Obtiene los servicios publicados o pausados del usuario.
 */
export async function obtenerServiciosPorUsuario(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return await db.getAllAsync(
    `SELECT s.*, c.nombre AS categoria_nombre
     FROM servicios s
     INNER JOIN categorias c ON s.id_categoria = c.id_categoria
     WHERE s.id_usuario = ?
     ORDER BY s.id_servicio DESC`,
    [idUsuario]
  );
}

/**
 * Obtiene un servicio por su id (o el primero disponible).
 */
export async function obtenerServicio(idServicio) {
  const db = await getDB();
  if (idServicio) {
    return await db.getFirstAsync(
      `SELECT s.*, c.nombre AS categoria_nombre, c.icono AS categoria_icono,
              u.nombre || ' ' || u.apellido_paterno AS proveedor,
              COALESCE(AVG(cal.puntuacion), 0) AS calificacion_promedio,
              COUNT(DISTINCT cal.id_calificacion) AS total_calificaciones
       FROM servicios s
       INNER JOIN categorias c ON s.id_categoria = c.id_categoria
       INNER JOIN usuarios u ON u.id_usuario = s.id_usuario
       LEFT JOIN solicitudes sol ON sol.id_servicio = s.id_servicio
       LEFT JOIN intercambios i ON i.id_solicitud = sol.id_solicitud
       LEFT JOIN calificaciones cal ON cal.id_intercambio = i.id_intercambio
       WHERE s.id_servicio = ? GROUP BY s.id_servicio`,
      [idServicio]
    );
  }
  return null;
}

/**
 * Actualiza los datos de un servicio existente.
 */
export async function actualizarServicio(
  idServicio,
  { titulo, descripcion, id_categoria, modalidad, duracion_estimada }
) {
  const duracion = Number(duracion_estimada);
  if (!Number.isInteger(duracion) || duracion <= 0) throw new Error('La duración debe ser un número entero de horas.');
  const db = await getDB();
  await db.runAsync(
    `UPDATE servicios
     SET titulo = ?, descripcion = ?, id_categoria = ?, modalidad = ?, duracion_estimada = ?
     WHERE id_servicio = ?`,
    [
      titulo.trim(),
      descripcion.trim(),
      id_categoria,
      modalidad,
      duracion,
      idServicio,
    ]
  );
}

/**
 * Cambia el estado de un servicio ('Publicado' / 'Pausado').
 */
export async function cambiarEstadoServicio(idServicio, nuevoEstado) {
  const db = await getDB();
  await db.runAsync(
    'UPDATE servicios SET estado = ? WHERE id_servicio = ?',
    [nuevoEstado, idServicio]
  );
}

/**
 * Elimina un servicio por su id.
 */
export async function eliminarServicio(idServicio) {
  const db = await getDB();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM favoritos WHERE id_servicio = ?', [idServicio]);
    await db.runAsync('DELETE FROM disponibilidad_servicio WHERE id_servicio = ?', [idServicio]);
    await db.runAsync('DELETE FROM servicio_habilidad WHERE id_servicio = ?', [idServicio]);
    await db.runAsync('DELETE FROM servicios WHERE id_servicio = ?', [idServicio]);
  });
}

/**
 * Lista todos los servicios publicados con proveedor y categoría.
 */
export async function obtenerServiciosPublicados(categoria = 'Todos', busqueda = '') {
  const db = await getDB();
  const filtro = `%${busqueda.trim()}%`;

  if (categoria && categoria !== 'Todos') {
    return await db.getAllAsync(
      `SELECT s.*, c.nombre AS categoria_nombre,
              u.nombre || ' ' || u.apellido_paterno AS proveedor
       FROM servicios s
       INNER JOIN categorias c ON s.id_categoria = c.id_categoria
       INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
       WHERE s.estado = 'Publicado' AND c.estado = 'Activa'
         AND c.nombre = ?
         AND (s.titulo LIKE ? OR s.descripcion LIKE ? OR u.nombre LIKE ?)
       ORDER BY s.id_servicio DESC`,
      [categoria, filtro, filtro, filtro]
    );
  }

  return await db.getAllAsync(
    `SELECT s.*, c.nombre AS categoria_nombre,
            u.nombre || ' ' || u.apellido_paterno AS proveedor
     FROM servicios s
     INNER JOIN categorias c ON s.id_categoria = c.id_categoria
     INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
     WHERE s.estado = 'Publicado' AND c.estado = 'Activa'
       AND (s.titulo LIKE ? OR s.descripcion LIKE ? OR u.nombre LIKE ? OR c.nombre LIKE ?)
     ORDER BY s.id_servicio DESC`,
    [filtro, filtro, filtro, filtro]
  );
}

/**
 * Publica un nuevo servicio en SQLite.
 */
export async function crearServicio({
  id_usuario,
  id_categoria,
  titulo,
  descripcion,
  duracion_estimada,
  modalidad,
  ids_habilidades = [],
  disponibilidad = [],
}) {
  if (!id_usuario) throw new Error('Debes iniciar sesión para publicar un servicio.');
  if (!id_categoria || !titulo?.trim() || !descripcion?.trim()) throw new Error('Completa los datos del servicio.');
  const duracion = Number(duracion_estimada);
  if (!Number.isInteger(duracion) || duracion <= 0) throw new Error('La duración debe ser un número entero de horas.');
  const db = await getDB();
  let idServicio;
  await db.withTransactionAsync(async () => {
    const resultado = await db.runAsync(
      `INSERT INTO servicios (id_usuario, id_categoria, titulo, descripcion, duracion_estimada, modalidad, estado)
       VALUES (?, ?, ?, ?, ?, ?, 'Publicado')`,
      [id_usuario, id_categoria, titulo.trim(), descripcion.trim(), duracion, modalidad || 'Virtual']
    );
    idServicio = resultado.lastInsertRowId;
    for (const idHabilidad of ids_habilidades) {
      await db.runAsync('INSERT OR IGNORE INTO servicio_habilidad (id_servicio, id_habilidad) VALUES (?, ?)', [idServicio, idHabilidad]);
    }
    for (const item of disponibilidad) {
      if (item.dia_semana == null || !item.hora_inicio || !item.hora_fin || item.hora_inicio >= item.hora_fin) {
        throw new Error('La disponibilidad contiene un horario inválido.');
      }
      await db.runAsync(
        'INSERT INTO disponibilidad_servicio (id_servicio, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)',
        [idServicio, item.dia_semana, item.hora_inicio, item.hora_fin]
      );
    }
  });
  return idServicio;
}

/**
 * Favoritos del usuario.
 */
export async function obtenerFavoritos(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return await db.getAllAsync(
    `SELECT s.*, c.nombre AS categoria_nombre,
            u.nombre || ' ' || u.apellido_paterno AS proveedor
     FROM favoritos f
     INNER JOIN servicios s ON f.id_servicio = s.id_servicio
     INNER JOIN categorias c ON s.id_categoria = c.id_categoria
     INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
     WHERE f.id_usuario = ?
     ORDER BY f.id_favorito DESC`,
    [idUsuario]
  );
}

export async function esFavorito(idUsuario, idServicio) {
  if (!idUsuario || !idServicio) return false;
  const db = await getDB();
  const row = await db.getFirstAsync(
    'SELECT id_favorito FROM favoritos WHERE id_usuario = ? AND id_servicio = ?',
    [idUsuario, idServicio]
  );
  return Boolean(row);
}

export async function agregarFavorito(idUsuario, idServicio) {
  if (!idUsuario || !idServicio) throw new Error('Faltan datos para guardar el favorito.');
  const db = await getDB();
  const servicio = await db.getFirstAsync("SELECT id_servicio FROM servicios WHERE id_servicio = ? AND estado = 'Publicado'", [idServicio]);
  if (!servicio) throw new Error('Este servicio ya no está disponible.');
  await db.runAsync(
    'INSERT OR IGNORE INTO favoritos (id_usuario, id_servicio) VALUES (?, ?)',
    [idUsuario, idServicio]
  );
}

export async function quitarFavorito(idUsuario, idServicio) {
  if (!idUsuario || !idServicio) return;
  const db = await getDB();
  await db.runAsync(
    'DELETE FROM favoritos WHERE id_usuario = ? AND id_servicio = ?',
    [idUsuario, idServicio]
  );
}


/** Servicios solicitados por un participante, con estado del intercambio. */
export async function obtenerServiciosTomados(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return db.getAllAsync(
    `SELECT sol.id_solicitud, sol.estado AS estado_solicitud,
            sol.horas_solicitadas, sol.fecha_solicitud,
            s.id_servicio, s.titulo, s.descripcion, s.modalidad,
            u.nombre || ' ' || u.apellido_paterno AS proveedor,
            i.id_intercambio, i.estado AS estado_intercambio,
            i.fecha_programada, i.horas_acordadas
     FROM solicitudes sol JOIN servicios s ON s.id_servicio = sol.id_servicio
     JOIN usuarios u ON u.id_usuario = s.id_usuario
     LEFT JOIN intercambios i ON i.id_solicitud = sol.id_solicitud
     WHERE sol.id_solicitante = ? ORDER BY sol.id_solicitud DESC`, [idUsuario]
  );
}

/** Servicios ofrecidos por el usuario, incluyendo conteo de solicitudes. */
export async function obtenerServiciosOfrecidos(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return db.getAllAsync(
    `SELECT s.*, c.nombre AS categoria_nombre,
            COUNT(sol.id_solicitud) AS total_solicitudes
     FROM servicios s JOIN categorias c ON c.id_categoria = s.id_categoria
     LEFT JOIN solicitudes sol ON sol.id_servicio = s.id_servicio
     WHERE s.id_usuario = ? GROUP BY s.id_servicio ORDER BY s.id_servicio DESC`, [idUsuario]
  );
}

/** Relaciona habilidades con un servicio. */
export async function guardarHabilidadesServicio(idServicio, idsHabilidades = []) {
  const db = await getDB();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM servicio_habilidad WHERE id_servicio = ?', [idServicio]);
    for (const idHabilidad of idsHabilidades) {
      await db.runAsync('INSERT OR IGNORE INTO servicio_habilidad (id_servicio, id_habilidad) VALUES (?, ?)', [idServicio, idHabilidad]);
    }
  });
}

export async function obtenerHabilidadesServicio(idServicio) {
  const db = await getDB();
  return db.getAllAsync(
    `SELECT h.id_habilidad, h.nombre FROM servicio_habilidad sh
     JOIN habilidades h ON h.id_habilidad = sh.id_habilidad WHERE sh.id_servicio = ?`, [idServicio]
  );
}
