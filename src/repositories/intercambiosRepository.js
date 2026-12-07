import { getDB } from '../database/db';

export async function obtenerIntercambiosUsuario(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return db.getAllAsync(
    `SELECT i.*, sol.id_solicitud, sol.id_solicitante, sol.mensaje,
            s.id_servicio, s.titulo AS servicio_titulo, s.modalidad,
            s.id_usuario AS id_proveedor,
            prov.nombre || ' ' || prov.apellido_paterno AS proveedor,
            solici.nombre || ' ' || solici.apellido_paterno AS solicitante
     FROM intercambios i JOIN solicitudes sol ON sol.id_solicitud = i.id_solicitud
     JOIN servicios s ON s.id_servicio = sol.id_servicio
     JOIN usuarios prov ON prov.id_usuario = s.id_usuario
     JOIN usuarios solici ON solici.id_usuario = sol.id_solicitante
     WHERE s.id_usuario = ? OR sol.id_solicitante = ?
     ORDER BY i.id_intercambio DESC`, [idUsuario, idUsuario]
  );
}

export async function obtenerIntercambio(idIntercambio) {
  const db = await getDB();
  return db.getFirstAsync(
    `SELECT i.*, sol.id_solicitante, sol.id_servicio,
            s.id_usuario AS id_proveedor, s.titulo AS servicio_titulo,
            s.modalidad, s.duracion_estimada,
            prov.nombre || ' ' || prov.apellido_paterno AS proveedor,
            solici.nombre || ' ' || solici.apellido_paterno AS solicitante
     FROM intercambios i JOIN solicitudes sol ON sol.id_solicitud = i.id_solicitud
     JOIN servicios s ON s.id_servicio = sol.id_servicio
     JOIN usuarios prov ON prov.id_usuario = s.id_usuario
     JOIN usuarios solici ON solici.id_usuario = sol.id_solicitante
     WHERE i.id_intercambio = ?`, [idIntercambio]
  );
}

export async function confirmarIntercambio(idIntercambio, idUsuario, horasRealizadas = null) {
  if (!idIntercambio || !idUsuario) throw new Error('Faltan datos para confirmar el intercambio.');
  const db = await getDB();
  return db.withTransactionAsync(async () => {
    const intercambio = await obtenerIntercambio(idIntercambio);
    if (!intercambio) throw new Error('El intercambio no existe.');
    if (Number(idUsuario) === Number(intercambio.id_solicitante)) {
      await db.runAsync('UPDATE intercambios SET confirmado_solicitante = 1 WHERE id_intercambio = ?', [idIntercambio]);
    } else if (Number(idUsuario) === Number(intercambio.id_proveedor)) {
      await db.runAsync('UPDATE intercambios SET confirmado_proveedor = 1 WHERE id_intercambio = ?', [idIntercambio]);
    } else {
      throw new Error('No tienes permiso para confirmar este intercambio.');
    }
    const actualizado = await obtenerIntercambio(idIntercambio);
    if (actualizado.confirmado_solicitante && actualizado.confirmado_proveedor) {
      if (actualizado.estado !== 'Completado') {
        const horas = Number(horasRealizadas ?? actualizado.horas_acordadas);
        if (!Number.isInteger(horas) || horas <= 0) throw new Error('Las horas realizadas deben ser un número entero mayor a cero.');
        const movimientos = await db.getFirstAsync(
          `SELECT COALESCE(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE -cantidad END), 0) AS saldo
           FROM movimientos_credito WHERE id_usuario = ?`, [actualizado.id_solicitante]
        );
        const ajustes = await db.getFirstAsync(
          `SELECT COALESCE(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE -cantidad END), 0) AS saldo
           FROM ajustes_credito WHERE id_usuario = ?`, [actualizado.id_solicitante]
        );
        const saldoDisponible = Number(movimientos?.saldo || 0) + Number(ajustes?.saldo || 0);
        if (saldoDisponible < horas) throw new Error('El solicitante no tiene créditos suficientes para completar el intercambio.');
        await db.runAsync(
          `UPDATE intercambios SET estado = 'Completado', horas_realizadas = ?,
           fecha_finalizacion = datetime('now') WHERE id_intercambio = ?`, [horas, idIntercambio]
        );
        await db.runAsync("UPDATE solicitudes SET estado = 'Completada' WHERE id_solicitud = ?", [actualizado.id_solicitud]);
        await db.runAsync(
          `INSERT INTO movimientos_credito (id_usuario, id_intercambio, tipo_movimiento, cantidad, descripcion)
           SELECT ?, ?, 'Debito', ?, 'Créditos utilizados por servicio recibido'
           WHERE NOT EXISTS (SELECT 1 FROM movimientos_credito WHERE id_usuario = ? AND id_intercambio = ? AND tipo_movimiento = 'Debito')`,
          [actualizado.id_solicitante, idIntercambio, horas, actualizado.id_solicitante, idIntercambio]
        );
        await db.runAsync(
          `INSERT INTO movimientos_credito (id_usuario, id_intercambio, tipo_movimiento, cantidad, descripcion)
           SELECT ?, ?, 'Credito', ?, 'Créditos recibidos por servicio proporcionado'
           WHERE NOT EXISTS (SELECT 1 FROM movimientos_credito WHERE id_usuario = ? AND id_intercambio = ? AND tipo_movimiento = 'Credito')`,
          [actualizado.id_proveedor, idIntercambio, horas, actualizado.id_proveedor, idIntercambio]
        );
      }
    }
  });
}

export async function actualizarFechaIntercambio(idIntercambio, fechaProgramada) {
  const db = await getDB();
  await db.runAsync('UPDATE intercambios SET fecha_programada = ? WHERE id_intercambio = ?', [fechaProgramada, idIntercambio]);
}
