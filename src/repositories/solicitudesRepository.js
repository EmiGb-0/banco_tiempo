import { getDB } from '../database/db';

/**
 * Crea una nueva solicitud de intercambio en SQLite.
 */
export async function crearSolicitud({ id_servicio, id_solicitante = 2, horas_solicitadas, mensaje }) {
  const db = await getDB();
  const resultado = await db.runAsync(
    `INSERT INTO solicitudes (id_servicio, id_solicitante, horas_solicitadas, mensaje, estado)
     VALUES (?, ?, ?, ?, 'Pendiente')`,
    [id_servicio, id_solicitante, Number(horas_solicitadas) || 1, mensaje ? mensaje.trim() : '']
  );
  return resultado.lastInsertRowId;
}

/**
 * Obtiene las solicitudes enviadas por el usuario.
 */
export async function obtenerSolicitudesEnviadas(idUsuario = 2) {
  const db = await getDB();
  return await db.getAllAsync(
    `SELECT
       sol.id_solicitud,
       sol.id_servicio,
       sol.horas_solicitadas,
       sol.mensaje,
       sol.fecha_solicitud,
       sol.estado,
       s.titulo AS servicio_titulo,
       c.nombre AS categoria_nombre,
       u.nombre || ' ' || u.apellido_paterno AS proveedor
     FROM solicitudes sol
     INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
     INNER JOIN categorias c ON s.id_categoria = c.id_categoria
     INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
     WHERE sol.id_solicitante = ?
     ORDER BY sol.id_solicitud DESC`,
    [idUsuario]
  );
}

/**
 * Obtiene las solicitudes recibidas para los servicios del usuario.
 */
export async function obtenerSolicitudesRecibidas(idProveedor = 2) {
  const db = await getDB();
  return await db.getAllAsync(
    `SELECT
       sol.id_solicitud,
       sol.horas_solicitadas,
       sol.mensaje,
       sol.fecha_solicitud,
       sol.estado,
       s.titulo AS servicio_titulo,
       u.nombre || ' ' || u.apellido_paterno AS solicitante
     FROM solicitudes sol
     INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
     INNER JOIN usuarios u ON sol.id_solicitante = u.id_usuario
     WHERE s.id_usuario = ?
     ORDER BY sol.id_solicitud DESC`,
    [idProveedor]
  );
}

/**
 * Actualiza el estado de una solicitud ('Aceptada', 'Rechazada', 'Completada').
 */
export async function actualizarEstadoSolicitud(idSolicitud, nuevoEstado) {
  const db = await getDB();
  await db.runAsync(
    'UPDATE solicitudes SET estado = ? WHERE id_solicitud = ?',
    [nuevoEstado, idSolicitud]
  );
}
