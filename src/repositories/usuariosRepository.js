import { getDB } from '../database/db';

/**
 * Obtiene todos los usuarios con el nombre de su rol.
 */
export async function obtenerUsuarios(busqueda = '') {
  const db = await getDB();
  const filtro = `%${busqueda.trim()}%`;
  return await db.getAllAsync(
    `SELECT
       u.id_usuario,
       u.id_rol,
       r.nombre AS rol_nombre,
       u.nombre,
       u.apellido_paterno,
       u.apellido_materno,
       u.correo,
       u.telefono,
       u.descripcion,
       u.estado
     FROM usuarios u
     INNER JOIN roles r ON u.id_rol = r.id_rol
     WHERE u.nombre LIKE ?
        OR u.apellido_paterno LIKE ?
        OR u.correo LIKE ?
     ORDER BY u.id_usuario DESC`,
    [filtro, filtro, filtro]
  );
}

/**
 * Obtiene los roles disponibles (Administrador, Usuario).
 */
export async function obtenerRoles() {
  const db = await getDB();
  return await db.getAllAsync('SELECT id_rol, nombre, descripcion FROM roles ORDER BY id_rol ASC');
}

/**
 * Da de alta un nuevo usuario en SQLite.
 */
export async function crearUsuario({
  id_rol,
  nombre,
  apellido_paterno,
  apellido_materno,
  correo,
  contrasena_hash,
  telefono,
  descripcion,
  estado,
}) {
  const db = await getDB();
  const resultado = await db.runAsync(
    `INSERT INTO usuarios
       (id_rol, nombre, apellido_paterno, apellido_materno, correo, contrasena_hash, telefono, descripcion, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id_rol || 2,
      nombre.trim(),
      apellido_paterno.trim(),
      apellido_materno ? apellido_materno.trim() : null,
      correo.trim().toLowerCase(),
      contrasena_hash,
      telefono ? telefono.trim() : null,
      descripcion ? descripcion.trim() : null,
      estado || 'Activo',
    ]
  );
  return resultado.lastInsertRowId;
}

/**
 * Actualiza los datos de un usuario existente.
 */
export async function actualizarUsuario(
  idUsuario,
  {
    id_rol,
    nombre,
    apellido_paterno,
    apellido_materno,
    correo,
    contrasena_hash,
    telefono,
    descripcion,
    estado,
  }
) {
  const db = await getDB();
  if (contrasena_hash && contrasena_hash.trim()) {
    await db.runAsync(
      `UPDATE usuarios
       SET id_rol = ?, nombre = ?, apellido_paterno = ?, apellido_materno = ?,
           correo = ?, contrasena_hash = ?, telefono = ?, descripcion = ?, estado = ?
       WHERE id_usuario = ?`,
      [
        id_rol || 2,
        nombre.trim(),
        apellido_paterno.trim(),
        apellido_materno ? apellido_materno.trim() : null,
        correo.trim().toLowerCase(),
        contrasena_hash,
        telefono ? telefono.trim() : null,
        descripcion ? descripcion.trim() : null,
        estado || 'Activo',
        idUsuario,
      ]
    );
  } else {
    await db.runAsync(
      `UPDATE usuarios
       SET id_rol = ?, nombre = ?, apellido_paterno = ?, apellido_materno = ?,
           correo = ?, telefono = ?, descripcion = ?, estado = ?
       WHERE id_usuario = ?`,
      [
        id_rol || 2,
        nombre.trim(),
        apellido_paterno.trim(),
        apellido_materno ? apellido_materno.trim() : null,
        correo.trim().toLowerCase(),
        telefono ? telefono.trim() : null,
        descripcion ? descripcion.trim() : null,
        estado || 'Activo',
        idUsuario,
      ]
    );
  }
}

/**
 * Elimina un usuario por su id.
 */
export async function eliminarUsuario(idUsuario) {
  const db = await getDB();
  await db.runAsync('DELETE FROM usuarios WHERE id_usuario = ?', [idUsuario]);
}

/**
 * Autentica un usuario por correo (o usuario/admin de prueba) en SQLite.
 */
export async function autenticarUsuario(identificador, contrasena) {
  const db = await getDB();
  const limpio = identificador.trim().toLowerCase();

  if (limpio === 'admin' && contrasena === 'admin') {
    const admin = await db.getFirstAsync(
      `SELECT u.*, r.nombre AS rol_nombre
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_rol = 1
       LIMIT 1`
    );
    return admin || { id_usuario: 1, id_rol: 1, rol_nombre: 'Administrador', nombre: 'Carlos', apellido_paterno: 'Hernandez', correo: 'carlos.hdz@universidad.edu' };
  }

  if (limpio === 'usuario' && contrasena === 'usuario') {
    const user = await db.getFirstAsync(
      `SELECT u.*, r.nombre AS rol_nombre
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_rol = 2
       LIMIT 1`
    );
    return user || { id_usuario: 2, id_rol: 2, rol_nombre: 'Usuario', nombre: 'Ana', apellido_paterno: 'Martinez', correo: 'ana.martinez@universidad.edu' };
  }

  return await db.getFirstAsync(
    `SELECT u.*, r.nombre AS rol_nombre
     FROM usuarios u
     INNER JOIN roles r ON u.id_rol = r.id_rol
     WHERE LOWER(u.correo) = ? AND u.contrasena_hash = ? AND u.estado = 'Activo'`,
    [limpio, contrasena]
  );
}

/**
 * Obtiene un usuario por su id junto con el resumen de sus servicios e intercambios.
 */
export async function obtenerResumenUsuario(idUsuario) {
  const db = await getDB();
  const user = await db.getFirstAsync(
    `SELECT u.*, r.nombre AS rol_nombre
     FROM usuarios u
     INNER JOIN roles r ON u.id_rol = r.id_rol
     WHERE u.id_usuario = ?`,
    [idUsuario]
  );
  const ofrecidos = await db.getFirstAsync(
    'SELECT COUNT(*) AS total FROM servicios WHERE id_usuario = ?',
    [idUsuario]
  );
  const tomados = await db.getFirstAsync(
    'SELECT COUNT(*) AS total FROM solicitudes WHERE id_solicitante = ?',
    [idUsuario]
  );
  return {
    usuario: user,
    ofrecidos: ofrecidos?.total || 0,
    tomados: tomados?.total || 0,
  };
}
