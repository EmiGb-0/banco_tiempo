import { getDB } from '../database/db';

export async function obtenerCatalogoHabilidades(idCategoria = null, busqueda = '') {
  const db = await getDB();
  const filtro = `%${busqueda.trim()}%`;
  if (idCategoria) {
    return db.getAllAsync(
      `SELECT h.id_habilidad, h.id_categoria, h.nombre, h.descripcion,
              c.nombre AS categoria_nombre
       FROM habilidades h JOIN categorias c ON c.id_categoria = h.id_categoria
       WHERE h.id_categoria = ? AND (h.nombre LIKE ? OR IFNULL(h.descripcion, '') LIKE ?)
       ORDER BY h.nombre`, [idCategoria, filtro, filtro]
    );
  }
  return db.getAllAsync(
    `SELECT h.id_habilidad, h.id_categoria, h.nombre, h.descripcion,
            c.nombre AS categoria_nombre
     FROM habilidades h JOIN categorias c ON c.id_categoria = h.id_categoria
     WHERE h.nombre LIKE ? OR IFNULL(h.descripcion, '') LIKE ? ORDER BY h.nombre`,
    [filtro, filtro]
  );
}

export async function obtenerHabilidadesUsuario(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDB();
  return db.getAllAsync(
    `SELECT uh.id_usuario, uh.id_habilidad, uh.nivel, uh.fecha_registro,
            h.nombre, h.descripcion, c.id_categoria, c.nombre AS categoria_nombre
     FROM usuario_habilidad uh
     JOIN habilidades h ON h.id_habilidad = uh.id_habilidad
     JOIN categorias c ON c.id_categoria = h.id_categoria
     WHERE uh.id_usuario = ? ORDER BY h.nombre`, [idUsuario]
  );
}

export async function guardarHabilidadUsuario({ id_usuario, id_habilidad_existente, id_categoria, nombre, descripcion = '', nivel = 'Intermedio' }) {
  if (!id_usuario) throw new Error('Debes iniciar sesión para registrar una habilidad.');
  if (!nombre?.trim() || !id_categoria) throw new Error('Nombre y categoría son obligatorios.');
  const db = await getDB();
  return db.withTransactionAsync(async () => {
    let idHabilidad = id_habilidad_existente;
    if (idHabilidad) {
      const asignada = await db.getFirstAsync(
        'SELECT 1 AS existe FROM usuario_habilidad WHERE id_usuario = ? AND id_habilidad = ?',
        [id_usuario, idHabilidad]
      );
      if (!asignada) throw new Error('La habilidad no pertenece a este usuario.');
      const compartida = await db.getFirstAsync(
        'SELECT COUNT(*) AS total FROM usuario_habilidad WHERE id_habilidad = ?', [idHabilidad]
      );
      if (Number(compartida?.total) > 1) {
        // Si la habilidad pertenece a más usuarios, se crea una copia para no modificar sus datos.
        const copia = await db.runAsync(
          'INSERT INTO habilidades (id_categoria, nombre, descripcion) VALUES (?, ?, ?)',
          [id_categoria, nombre.trim(), descripcion.trim()]
        );
        idHabilidad = copia.lastInsertRowId;
        await db.runAsync(
          'DELETE FROM usuario_habilidad WHERE id_usuario = ? AND id_habilidad = ?',
          [id_usuario, id_habilidad_existente]
        );
        await db.runAsync(
          'INSERT INTO usuario_habilidad (id_usuario, id_habilidad, nivel) VALUES (?, ?, ?)',
          [id_usuario, idHabilidad, nivel]
        );
      } else {
        await db.runAsync(
          'UPDATE habilidades SET id_categoria = ?, nombre = ?, descripcion = ? WHERE id_habilidad = ?',
          [id_categoria, nombre.trim(), descripcion.trim(), idHabilidad]
        );
        await db.runAsync(
          'UPDATE usuario_habilidad SET nivel = ? WHERE id_usuario = ? AND id_habilidad = ?',
          [nivel, id_usuario, idHabilidad]
        );
      }
    } else {
      const existente = await db.getFirstAsync(
        `SELECT h.id_habilidad FROM habilidades h
         JOIN usuario_habilidad uh ON uh.id_habilidad = h.id_habilidad
         WHERE uh.id_usuario = ? AND LOWER(h.nombre) = LOWER(?)`,
        [id_usuario, nombre.trim()]
      );
      if (existente) throw new Error('Ya registraste una habilidad con ese nombre.');
      const result = await db.runAsync(
        'INSERT INTO habilidades (id_categoria, nombre, descripcion) VALUES (?, ?, ?)',
        [id_categoria, nombre.trim(), descripcion.trim()]
      );
      idHabilidad = result.lastInsertRowId;
      await db.runAsync(
        'INSERT INTO usuario_habilidad (id_usuario, id_habilidad, nivel) VALUES (?, ?, ?)',
        [id_usuario, idHabilidad, nivel]
      );
    }
    return idHabilidad;
  });
}

export async function eliminarHabilidadUsuario(idUsuario, idHabilidad) {
  if (!idUsuario || !idHabilidad) throw new Error('Faltan identificadores de usuario o habilidad.');
  const db = await getDB();
  await db.runAsync(
    'DELETE FROM usuario_habilidad WHERE id_usuario = ? AND id_habilidad = ?',
    [idUsuario, idHabilidad]
  );
}
