import { getDB } from '../database/db';

export async function obtenerDisponibilidadServicio(idServicio) {
  const db = await getDB();
  return db.getAllAsync('SELECT * FROM disponibilidad_servicio WHERE id_servicio = ? ORDER BY dia_semana, hora_inicio', [idServicio]);
}

export async function guardarDisponibilidadServicio(idServicio, disponibilidad = []) {
  if (!idServicio) throw new Error('Selecciona un servicio.');
  const db = await getDB();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM disponibilidad_servicio WHERE id_servicio = ?', [idServicio]);
    for (const item of disponibilidad) {
      if (item.dia_semana == null || !item.hora_inicio || !item.hora_fin || item.hora_inicio >= item.hora_fin) {
        throw new Error('Revisa los días y horarios de disponibilidad.');
      }
      await db.runAsync(
        'INSERT INTO disponibilidad_servicio (id_servicio, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)',
        [idServicio, item.dia_semana, item.hora_inicio, item.hora_fin]
      );
    }
  });
}
