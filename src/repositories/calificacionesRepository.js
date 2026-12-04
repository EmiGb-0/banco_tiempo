import { getDB } from '../database/db';

/**
 * Obtiene todas las calificaciones registradas en SQLite.
 */
export async function obtenerCalificaciones() {
  const db = await getDB();
  return await db.getAllAsync(
    `SELECT
       cal.id_calificacion,
       cal.puntuacion,
       cal.comentario,
       cal.fecha,
       s.titulo AS servicio,
       ev.nombre || ' ' || ev.apellido_paterno AS evaluador,
       ed.nombre || ' ' || ed.apellido_paterno AS evaluado
     FROM calificaciones cal
     INNER JOIN intercambios i ON cal.id_intercambio = i.id_intercambio
     INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
     INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
     INNER JOIN usuarios ev ON cal.id_evaluador = ev.id_usuario
     INNER JOIN usuarios ed ON cal.id_evaluado = ed.id_usuario
     ORDER BY cal.id_calificacion DESC`
  );
}

/**
 * Guarda o actualiza una calificación para un intercambio.
 */
export async function guardarCalificacion({
  id_intercambio = 4,
  id_evaluador = 2,
  id_evaluado = 4,
  puntuacion,
  comentario,
}) {
  const db = await getDB();
  await db.runAsync(
    `INSERT OR REPLACE INTO calificaciones
       (id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario)
     VALUES (?, ?, ?, ?, ?)`,
    [id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario ? comentario.trim() : '']
  );
}
