import { getDB } from '../database/db';

/**
 * Obtiene los servicios publicados o pausados del usuario.
 */
export async function obtenerServiciosPorUsuario(idUsuario = 2) {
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
      `SELECT s.*, c.nombre AS categoria_nombre
       FROM servicios s
       INNER JOIN categorias c ON s.id_categoria = c.id_categoria
       WHERE s.id_servicio = ?`,
      [idServicio]
    );
  }
  return await db.getFirstAsync(
    `SELECT s.*, c.nombre AS categoria_nombre
     FROM servicios s
     INNER JOIN categorias c ON s.id_categoria = c.id_categoria
     ORDER BY s.id_servicio ASC
     LIMIT 1`
  );
}

/**
 * Actualiza los datos de un servicio existente.
 */
export async function actualizarServicio(
  idServicio,
  { titulo, descripcion, id_categoria, modalidad, duracion_estimada }
) {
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
      Number(duracion_estimada) || 1,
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
  await db.runAsync('DELETE FROM servicios WHERE id_servicio = ?', [idServicio]);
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
       WHERE s.estado = 'Publicado'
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
     WHERE s.estado = 'Publicado'
       AND (s.titulo LIKE ? OR s.descripcion LIKE ? OR u.nombre LIKE ? OR c.nombre LIKE ?)
     ORDER BY s.id_servicio DESC`,
    [filtro, filtro, filtro, filtro]
  );
}

/**
 * Publica un nuevo servicio en SQLite.
 */
export async function crearServicio({
  id_usuario = 2,
  id_categoria,
  titulo,
  descripcion,
  duracion_estimada,
  modalidad,
}) {
  const db = await getDB();
  const resultado = await db.runAsync(
    `INSERT INTO servicios (id_usuario, id_categoria, titulo, descripcion, duracion_estimada, modalidad, estado)
     VALUES (?, ?, ?, ?, ?, ?, 'Publicado')`,
    [
      id_usuario,
      id_categoria,
      titulo.trim(),
      descripcion.trim(),
      Number(duracion_estimada) || 1,
      modalidad || 'Virtual',
    ]
  );
  return resultado.lastInsertRowId;
}

/**
 * Favoritos del usuario.
 */
export async function obtenerFavoritos(idUsuario = 2) {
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

export async function esFavorito(idUsuario = 2, idServicio) {
  const db = await getDB();
  const row = await db.getFirstAsync(
    'SELECT id_favorito FROM favoritos WHERE id_usuario = ? AND id_servicio = ?',
    [idUsuario, idServicio]
  );
  return Boolean(row);
}

export async function agregarFavorito(idUsuario = 2, idServicio) {
  const db = await getDB();
  await db.runAsync(
    'INSERT OR IGNORE INTO favoritos (id_usuario, id_servicio) VALUES (?, ?)',
    [idUsuario, idServicio]
  );
}

export async function quitarFavorito(idUsuario = 2, idServicio) {
  const db = await getDB();
  await db.runAsync(
    'DELETE FROM favoritos WHERE id_usuario = ? AND id_servicio = ?',
    [idUsuario, idServicio]
  );
}
