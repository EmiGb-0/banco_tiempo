import { getDB } from '../database/db';

export async function obtenerCalificaciones(idUsuario = null) {
  const db = await getDB();
  const sql = `SELECT cal.id_calificacion, cal.id_intercambio, cal.id_evaluador,
                      cal.id_evaluado, cal.puntuacion, cal.comentario, cal.fecha,
                      s.titulo AS servicio,
                      ev.nombre || ' ' || ev.apellido_paterno AS evaluador,
                      ed.nombre || ' ' || ed.apellido_paterno AS evaluado
               FROM calificaciones cal
               JOIN intercambios i ON cal.id_intercambio = i.id_intercambio
               JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
               JOIN servicios s ON sol.id_servicio = s.id_servicio
               JOIN usuarios ev ON cal.id_evaluador = ev.id_usuario
               JOIN usuarios ed ON cal.id_evaluado = ed.id_usuario`;
  if (idUsuario) {
    return db.getAllAsync(`${sql} WHERE cal.id_evaluador = ? OR cal.id_evaluado = ? ORDER BY cal.id_calificacion DESC`, [idUsuario, idUsuario]);
  }
  return db.getAllAsync(`${sql} ORDER BY cal.id_calificacion DESC`);
}

export async function guardarCalificacion({ id_intercambio, id_evaluador, puntuacion, comentario = '' }) {
  if (!id_intercambio || !id_evaluador || !Number.isInteger(Number(puntuacion)) || puntuacion < 1 || puntuacion > 5) {
    throw new Error('Selecciona una puntuación válida de 1 a 5.');
  }
  const db = await getDB();
  const intercambio = await db.getFirstAsync(
    `SELECT i.estado, sol.id_solicitante, s.id_usuario AS id_proveedor
     FROM intercambios i JOIN solicitudes sol ON sol.id_solicitud = i.id_solicitud
     JOIN servicios s ON s.id_servicio = sol.id_servicio WHERE i.id_intercambio = ?`, [id_intercambio]
  );
  if (!intercambio || intercambio.estado !== 'Completado') throw new Error('Solo puedes calificar intercambios completados.');
  const idEvaluado = Number(id_evaluador) === Number(intercambio.id_solicitante)
    ? intercambio.id_proveedor : Number(id_evaluador) === Number(intercambio.id_proveedor)
      ? intercambio.id_solicitante : null;
  if (!idEvaluado) throw new Error('No participaste en este intercambio.');
  await db.runAsync(
    `INSERT INTO calificaciones (id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id_intercambio, id_evaluador, id_evaluado)
     DO UPDATE SET puntuacion = excluded.puntuacion, comentario = excluded.comentario, fecha = CURRENT_TIMESTAMP`,
    [id_intercambio, id_evaluador, idEvaluado, Number(puntuacion), comentario.trim()]
  );
}
