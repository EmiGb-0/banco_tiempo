import { getDB } from '../database/db';

export async function obtenerSaldoCreditos(idUsuario) {
  if (!idUsuario) return 0;
  const db = await getDB();
  const row = await db.getFirstAsync(
    `SELECT COALESCE(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE -cantidad END), 0) AS saldo
     FROM movimientos_credito WHERE id_usuario = ?`, [idUsuario]
  );
  const ajustes = await db.getFirstAsync(
    `SELECT COALESCE(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE -cantidad END), 0) AS saldo
     FROM ajustes_credito WHERE id_usuario = ?`, [idUsuario]
  );
  return Math.round(Number(row?.saldo || 0) + Number(ajustes?.saldo || 0));
}

export async function obtenerMovimientosCreditos(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return db.getAllAsync(
    `SELECT m.id_movimiento AS id, m.tipo_movimiento, m.cantidad,
            m.descripcion, m.fecha_movimiento AS fecha,
            s.titulo AS servicio, 'Intercambio' AS origen
     FROM movimientos_credito m
     LEFT JOIN intercambios i ON i.id_intercambio = m.id_intercambio
     LEFT JOIN solicitudes sol ON sol.id_solicitud = i.id_solicitud
     LEFT JOIN servicios s ON s.id_servicio = sol.id_servicio
     WHERE m.id_usuario = ?
     UNION ALL
     SELECT a.id_ajuste AS id, a.tipo_movimiento, a.cantidad,
            a.descripcion, a.fecha_ajuste AS fecha, 'Ajuste administrativo' AS servicio,
            'Ajuste' AS origen
     FROM ajustes_credito a WHERE a.id_usuario = ?
     ORDER BY fecha DESC`, [idUsuario, idUsuario]
  );
}

export async function obtenerResumenCreditos() {
  const db = await getDB();
  const row = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE 0 END), 0) AS otorgados,
       COALESCE(SUM(CASE WHEN tipo_movimiento = 'Debito' THEN cantidad ELSE 0 END), 0) AS utilizados
     FROM movimientos_credito`
  );
  const ajustes = await db.getFirstAsync(
    `SELECT COALESCE(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE 0 END), 0) AS otorgados,
            COALESCE(SUM(CASE WHEN tipo_movimiento = 'Debito' THEN cantidad ELSE 0 END), 0) AS utilizados
     FROM ajustes_credito`
  );
  return {
    otorgados: Number(row?.otorgados || 0) + Number(ajustes?.otorgados || 0),
    utilizados: Number(row?.utilizados || 0) + Number(ajustes?.utilizados || 0),
  };
}

export async function registrarAjusteCredito({ id_usuario, tipo_movimiento, cantidad, descripcion }) {
  const monto = Number(cantidad);
  if (!id_usuario || !['Credito', 'Debito'].includes(tipo_movimiento) || !Number.isInteger(monto) || monto <= 0) {
    throw new Error('La cantidad debe ser un número entero de créditos mayor a cero.');
  }
  const db = await getDB();
  if (tipo_movimiento === 'Debito') {
    const saldo = await obtenerSaldoCreditos(id_usuario);
    if (saldo < monto) throw new Error('El usuario no cuenta con créditos suficientes.');
  }
  const result = await db.runAsync(
    `INSERT INTO ajustes_credito (id_usuario, tipo_movimiento, cantidad, descripcion)
     VALUES (?, ?, ?, ?)`,
    [id_usuario, tipo_movimiento, monto, descripcion?.trim() || 'Ajuste administrativo']
  );
  return result.lastInsertRowId;
}

export async function obtenerMovimientosAdministrativos() {
  const db = await getDB();
  return db.getAllAsync(
    `SELECT m.id_movimiento AS id, m.id_usuario,
            u.nombre || ' ' || u.apellido_paterno AS usuario,
            m.tipo_movimiento, m.cantidad, m.descripcion,
            m.fecha_movimiento AS fecha, s.titulo AS servicio
     FROM movimientos_credito m JOIN usuarios u ON u.id_usuario = m.id_usuario
     LEFT JOIN intercambios i ON i.id_intercambio = m.id_intercambio
     LEFT JOIN solicitudes sol ON sol.id_solicitud = i.id_solicitud
     LEFT JOIN servicios s ON s.id_servicio = sol.id_servicio
     UNION ALL
     SELECT a.id_ajuste AS id, a.id_usuario,
            u.nombre || ' ' || u.apellido_paterno AS usuario,
            a.tipo_movimiento, a.cantidad, a.descripcion,
            a.fecha_ajuste AS fecha, 'Ajuste administrativo' AS servicio
     FROM ajustes_credito a JOIN usuarios u ON u.id_usuario = a.id_usuario
     ORDER BY fecha DESC`
  );
}
