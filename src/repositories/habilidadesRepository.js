import { getDB } from '../database/db';

/**
 * Obtiene las habilidades registradas por un usuario.
 */
export async function obtenerHabilidadesUsuario(idUsuario = 2) {
  const db = await getDB();
  return await db.getAllAsync(
    `SELECT
       uh.id_usuario,
       uh.id_habilidad,
       uh.nivel,
       h.nombre,
       h.descripcion,
       c.id_categoria,
       c.nombre AS categoria_nombre
     FROM usuario_habilidad uh
     INNER JOIN habilidades h ON uh.id_habilidad = h.id_habilidad
     INNER JOIN categorias c ON h.id_categoria = c.id_categoria
     WHERE uh.id_usuario = ?
     ORDER BY h.id_habilidad DESC`,
    [idUsuario]
  );
}

/**
 * Crea o actualiza una habilidad del usuario en SQLite.
 */
export async function guardarHabilidadUsuario({
  id_usuario = 2,
  id_habilidad_existente,
  id_categoria = 1,
  nombre,
  descripcion,
  nivel = 'Intermedio',
}) {
  const db = await getDB();

  if (id_habilidad_existente) {
    await db.runAsync(
      'UPDATE habilidades SET id_categoria = ?, nombre = ?, descripcion = ? WHERE id_habilidad = ?',
      [id_categoria, nombre.trim(), descripcion.trim(), id_habilidad_existente]
    );
    await db.runAsync(
      'UPDATE usuario_habilidad SET nivel = ? WHERE id_usuario = ? AND id_habilidad = ?',
      [nivel, id_usuario, id_habilidad_existente]
    );
    return id_habilidad_existente;
  }

  const res = await db.runAsync(
    'INSERT INTO habilidades (id_categoria, nombre, descripcion) VALUES (?, ?, ?)',
    [id_categoria, nombre.trim(), descripcion.trim()]
  );
  const nuevaId = res.lastInsertRowId;

  await db.runAsync(
    'INSERT OR REPLACE INTO usuario_habilidad (id_usuario, id_habilidad, nivel) VALUES (?, ?, ?)',
    [id_usuario, nuevaId, nivel]
  );
  return nuevaId;
}

/**
 * Elimina una habilidad del usuario.
 */
export async function eliminarHabilidadUsuario(idUsuario = 2, idHabilidad) {
  const db = await getDB();
  await db.runAsync(
    'DELETE FROM usuario_habilidad WHERE id_usuario = ? AND id_habilidad = ?',
    [idUsuario, idHabilidad]
  );
}
