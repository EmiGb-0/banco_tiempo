import { getDB } from '../database/db';

export async function crearSolicitud({ id_servicio, id_solicitante, horas_solicitadas, mensaje = '' }) {
  if (!id_solicitante || !id_servicio) throw new Error('Inicia sesión y selecciona un servicio.');
  const horas = Number(horas_solicitadas);
  if (!Number.isInteger(horas) || horas <= 0) throw new Error('Las horas solicitadas deben ser un número entero mayor a cero.');
  const db = await getDB();
  const servicio = await db.getFirstAsync('SELECT id_usuario, estado FROM servicios WHERE id_servicio = ?', [id_servicio]);
  if (!servicio || servicio.estado !== 'Publicado') throw new Error('El servicio ya no está disponible.');
  if (Number(servicio.id_usuario) === Number(id_solicitante)) throw new Error('No puedes solicitar tu propio servicio.');
  const pendiente = await db.getFirstAsync(
    `SELECT id_solicitud FROM solicitudes WHERE id_servicio = ? AND id_solicitante = ? AND estado IN ('Pendiente','Aceptada')`,
    [id_servicio, id_solicitante]
  );
  if (pendiente) throw new Error('Ya tienes una solicitud activa para este servicio.');
  const result = await db.runAsync(
    `INSERT INTO solicitudes (id_servicio, id_solicitante, horas_solicitadas, mensaje, estado)
     VALUES (?, ?, ?, ?, 'Pendiente')`,
    [id_servicio, id_solicitante, horas, mensaje.trim()]
  );
  return result.lastInsertRowId;
}

export async function obtenerSolicitudesEnviadas(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return db.getAllAsync(
    `SELECT sol.id_solicitud, sol.id_servicio, sol.horas_solicitadas, sol.mensaje,
            sol.fecha_solicitud, sol.estado, s.titulo AS servicio_titulo,
            s.duracion_estimada, s.modalidad, c.nombre AS categoria_nombre,
            u.nombre || ' ' || u.apellido_paterno AS proveedor,
            i.id_intercambio, i.estado AS estado_intercambio
     FROM solicitudes sol JOIN servicios s ON s.id_servicio = sol.id_servicio
     JOIN categorias c ON c.id_categoria = s.id_categoria
     JOIN usuarios u ON u.id_usuario = s.id_usuario
     LEFT JOIN intercambios i ON i.id_solicitud = sol.id_solicitud
     WHERE sol.id_solicitante = ? ORDER BY sol.id_solicitud DESC`, [idUsuario]
  );
}

export async function obtenerSolicitudesRecibidas(idProveedor) {
  if (!idProveedor) return [];
  const db = await getDB();
  return db.getAllAsync(
    `SELECT sol.id_solicitud, sol.id_servicio, sol.horas_solicitadas, sol.mensaje,
            sol.fecha_solicitud, sol.estado, s.titulo AS servicio_titulo,
            u.nombre || ' ' || u.apellido_paterno AS solicitante,
            u.id_usuario AS id_solicitante
     FROM solicitudes sol JOIN servicios s ON s.id_servicio = sol.id_servicio
     JOIN usuarios u ON u.id_usuario = sol.id_solicitante
     WHERE s.id_usuario = ? ORDER BY sol.id_solicitud DESC`, [idProveedor]
  );
}

export async function obtenerSolicitud(idSolicitud) {
  const db = await getDB();
  return db.getFirstAsync(
    `SELECT sol.*, s.titulo AS servicio_titulo, s.id_usuario AS id_proveedor,
            s.duracion_estimada, s.modalidad,
            u.nombre || ' ' || u.apellido_paterno AS solicitante,
            p.nombre || ' ' || p.apellido_paterno AS proveedor
     FROM solicitudes sol JOIN servicios s ON s.id_servicio = sol.id_servicio
     JOIN usuarios u ON u.id_usuario = sol.id_solicitante
     JOIN usuarios p ON p.id_usuario = s.id_usuario
     WHERE sol.id_solicitud = ?`, [idSolicitud]
  );
}

export async function actualizarEstadoSolicitud(idSolicitud, nuevoEstado) {
  if (!['Aceptada', 'Rechazada', 'Pendiente'].includes(nuevoEstado)) throw new Error('Estado de solicitud no válido.');
  const db = await getDB();
  return db.withTransactionAsync(async () => {
    const solicitud = await obtenerSolicitud(idSolicitud);
    if (!solicitud) throw new Error('La solicitud no existe.');
    if (solicitud.estado !== 'Pendiente') throw new Error('Esta solicitud ya fue atendida.');
    await db.runAsync('UPDATE solicitudes SET estado = ? WHERE id_solicitud = ?', [nuevoEstado, idSolicitud]);
    if (nuevoEstado === 'Aceptada') {
      await db.runAsync(
        `INSERT OR IGNORE INTO intercambios
         (id_solicitud, fecha_programada, horas_acordadas, estado)
         VALUES (?, datetime('now'), ?, 'Programado')`,
        [idSolicitud, solicitud.horas_solicitadas]
      );
    }
  });
}
