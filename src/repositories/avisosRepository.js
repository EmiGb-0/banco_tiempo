import { getDB } from '../database/db';

export async function obtenerAvisos() {
  const db = await getDB();
  return db.getAllAsync(
    `SELECT a.id_aviso AS id, a.titulo, a.descripcion AS detalle,
            a.fecha_publicacion AS fecha, a.activo,
            u.nombre || ' ' || IFNULL(u.apellido_paterno, '') AS administrador
     FROM avisos a LEFT JOIN usuarios u ON u.id_usuario = a.id_usuario
     WHERE a.activo = 1 ORDER BY a.id_aviso DESC`
  );
}

export async function crearAviso({ id_usuario = null, titulo, descripcion }) {
  if (!titulo?.trim() || !descripcion?.trim()) throw new Error('El título y la descripción son obligatorios.');
  const db = await getDB();
  const result = await db.runAsync(
    'INSERT INTO avisos (id_usuario, titulo, descripcion) VALUES (?, ?, ?)',
    [id_usuario, titulo.trim(), descripcion.trim()]
  );
  return result.lastInsertRowId;
}

export async function desactivarAviso(idAviso) {
  const db = await getDB();
  await db.runAsync('UPDATE avisos SET activo = 0 WHERE id_aviso = ?', [idAviso]);
}
