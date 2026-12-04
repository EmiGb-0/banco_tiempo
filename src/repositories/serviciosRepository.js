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
