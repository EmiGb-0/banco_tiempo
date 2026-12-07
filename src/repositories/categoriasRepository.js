import { getDB } from '../database/db';

/**
 * Obtiene todas las categorías con el conteo real de servicios publicados.
 */
export async function obtenerCategorias(busqueda = '') {
  const db = await getDB();
  const filtro = `%${busqueda.trim()}%`;
  return await db.getAllAsync(
    `SELECT
       c.id_categoria,
       c.nombre,
       c.descripcion,
       c.icono,
       c.color,
       c.estado,
       COUNT(s.id_servicio) AS servicios
     FROM categorias c
     LEFT JOIN servicios s
       ON s.id_categoria = c.id_categoria
       AND s.estado = 'Publicado'
     WHERE c.nombre LIKE ? OR IFNULL(c.descripcion, '') LIKE ?
     GROUP BY c.id_categoria
     ORDER BY c.id_categoria DESC`,
    [filtro, filtro]
  );
}

/**
 * Inserta una nueva categoría en la tabla categorias.
 */
export async function crearCategoria({ nombre, descripcion, icono, color, estado }) {
  const db = await getDB();
  const resultado = await db.runAsync(
    `INSERT INTO categorias (nombre, descripcion, icono, color, estado)
     VALUES (?, ?, ?, ?, ?)`,
    [nombre.trim(), descripcion.trim(), icono || '✎', color || '#16805f', estado || 'Activa']
  );
  return resultado.lastInsertRowId;
}

/**
 * Cambia el estado de Activa e Inactiva.
 */
export async function cambiarEstadoCategoria(idCategoria, nuevoEstado) {
  const db = await getDB();
  await db.runAsync(
    'UPDATE categorias SET estado = ? WHERE id_categoria = ?',
    [nuevoEstado, idCategoria]
  );
}

/**
 * Actualiza una categoría existente.
 */
export async function actualizarCategoria(idCategoria, { nombre, descripcion, icono, color, estado }) {
  const db = await getDB();
  await db.runAsync(
    `UPDATE categorias
     SET nombre = ?, descripcion = ?, icono = ?, color = ?, estado = ?
     WHERE id_categoria = ?`,
    [nombre.trim(), descripcion.trim(), icono || '✎', color || '#16805f', estado || 'Activa', idCategoria]
  );
}

/**
 * Elimina una categoría por su id.
 */
export async function eliminarCategoria(idCategoria) {
  const db = await getDB();
  await db.runAsync('DELETE FROM categorias WHERE id_categoria = ?', [idCategoria]);
}


/** Categorías disponibles para participantes. */
export async function obtenerCategoriasActivas(busqueda = '') {
  const db = await getDB();
  const filtro = `%${busqueda.trim()}%`;
  return db.getAllAsync(
    `SELECT c.id_categoria, c.nombre, c.descripcion, c.icono, c.color,
            COUNT(s.id_servicio) AS servicios
     FROM categorias c LEFT JOIN servicios s
       ON s.id_categoria = c.id_categoria AND s.estado = 'Publicado'
     WHERE c.estado = 'Activa' AND (c.nombre LIKE ? OR IFNULL(c.descripcion, '') LIKE ?)
     GROUP BY c.id_categoria ORDER BY c.nombre`, [filtro, filtro]
  );
}
