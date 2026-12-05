
import { getDB } from '../database/db';

// Obtener las habilidades registradas por un usuario
export async function obtenerHabilidadesUsuario(idUsuario) {
    const db = await getDB();

    return await db.getAllAsync(
        `SELECT
            h.id_habilidad,
            h.nombre,
            h.descripcion,
            c.nombre AS categoria,
            uh.nivel
        FROM usuario_habilidad uh
        INNER JOIN habilidades h
            ON uh.id_habilidad = h.id_habilidad
        INNER JOIN categorias c
            ON h.id_categoria = c.id_categoria
        WHERE uh.id_usuario = ?
        ORDER BY h.nombre ASC`,
        [idUsuario]
    );
}

// Obtener las habilidades disponibles
export async function obtenerHabilidadesDisponibles() {
    const db = await getDB();

    return await db.getAllAsync(
        `SELECT
            h.id_habilidad,
            h.nombre,
            h.descripcion,
            c.nombre AS categoria
        FROM habilidades h
        INNER JOIN categorias c
            ON h.id_categoria = c.id_categoria
        ORDER BY h.nombre ASC`
    );
}

// Registrar una habilidad para un usuario
export async function agregarHabilidadUsuario(
    idUsuario,
    idHabilidad,
    nivel
) {
    const db = await getDB();

    return await db.runAsync(
        `INSERT INTO usuario_habilidad
        (id_usuario, id_habilidad, nivel)
        VALUES (?, ?, ?)`,
        [idUsuario, idHabilidad, nivel]
    );
}

// Modificar el nivel de una habilidad
export async function actualizarNivelHabilidad(
    idUsuario,
    idHabilidad,
    nivel
) {
    const db = await getDB();

    return await db.runAsync(
        `UPDATE usuario_habilidad
        SET nivel = ?
        WHERE id_usuario = ? AND id_habilidad = ?`,
        [nivel, idUsuario, idHabilidad]
    );
}

// Eliminar la habilidad del usuario
export async function eliminarHabilidadUsuario(
    idUsuario,
    idHabilidad
) {
    const db = await getDB();

    return await db.runAsync(
        `DELETE FROM usuario_habilidad
        WHERE id_usuario = ? AND id_habilidad = ?`,
        [idUsuario, idHabilidad]
    );
}
