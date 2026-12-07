import { getDB } from '../database/db';

/**
 * Obtiene los reportes filtrados por tipo y búsqueda.
 */
export async function obtenerReportes(tipo = 'Todos', busqueda = '') {
  const db = await getDB();
  const texto = `%${busqueda.trim()}%`;

  if (tipo && tipo !== 'Todos') {
    return await db.getAllAsync(
      `SELECT * FROM reportes
       WHERE tipo = ?
         AND (titulo LIKE ? OR formato LIKE ? OR IFNULL(nota, '') LIKE ?)
       ORDER BY id_reporte DESC`,
      [tipo, texto, texto, texto]
    );
  }

  return await db.getAllAsync(
    `SELECT * FROM reportes
     WHERE titulo LIKE ? OR formato LIKE ? OR IFNULL(nota, '') LIKE ?
     ORDER BY id_reporte DESC`,
    [texto, texto, texto]
  );
}

/**
 * Obtiene métricas reales actuales de la base de datos para generar un resumen real.
 */
export async function obtenerResumenPlataforma() {
  const db = await getDB();
  const usuarios = await db.getFirstAsync("SELECT COUNT(*) AS total FROM usuarios WHERE estado = 'Activo'");
  const servicios = await db.getFirstAsync("SELECT COUNT(*) AS total FROM servicios WHERE estado = 'Publicado'");
  const categorias = await db.getFirstAsync("SELECT COUNT(*) AS total FROM categorias WHERE estado = 'Activa'");
  const solicitudes = await db.getFirstAsync('SELECT COUNT(*) AS total FROM solicitudes');
  const intercambios = await db.getFirstAsync("SELECT COUNT(*) AS total FROM intercambios WHERE estado = 'Completado'");
  const creditosMov = await db.getFirstAsync("SELECT IFNULL(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE 0 END), 0) AS total FROM movimientos_credito");
  const creditosAjustes = await db.getFirstAsync("SELECT IFNULL(SUM(CASE WHEN tipo_movimiento = 'Credito' THEN cantidad ELSE 0 END), 0) AS total FROM ajustes_credito");

  return {
    usuarios: usuarios?.total || 0,
    servicios: servicios?.total || 0,
    categorias: categorias?.total || 0,
    solicitudes: solicitudes?.total || 0,
    intercambios: intercambios?.total || 0,
    creditos: Number(creditosMov?.total || 0) + Number(creditosAjustes?.total || 0),
  };
}

/**
 * Genera y guarda un nuevo reporte en SQLite con datos reales de la BD.
 */
export async function crearReporte({ titulo, tipo, formato, nota }) {
  const db = await getDB();
  const resumen = await obtenerResumenPlataforma();

  const resumenPorTipo = {
    Usuarios: `${resumen.usuarios} usuarios activos registrados en la plataforma`,
    Servicios: `${resumen.servicios} servicios publicados en ${resumen.categorias} categorías activas`,
    Créditos: `${resumen.creditos} créditos movilizados en ${resumen.intercambios} intercambios`,
    Actividad: `${resumen.solicitudes} solicitudes registradas · ${resumen.intercambios} intercambios completados`,
  };

  const fechaHoy = new Date().toISOString().slice(0, 10);
  const pesoPorFormato = formato === 'PDF' ? '1.1 MB' : formato === 'Excel' ? '740 KB' : '320 KB';

  const resultado = await db.runAsync(
    `INSERT INTO reportes (titulo, tipo, formato, peso, nota, resumen_datos, estado, fecha_creacion)
     VALUES (?, ?, ?, ?, ?, ?, 'Listo', ?)`,
    [
      titulo.trim() || `Reporte de ${tipo}`,
      tipo,
      formato,
      pesoPorFormato,
      nota ? nota.trim() : 'Generado desde el panel de administración',
      resumenPorTipo[tipo] || `${resumen.usuarios} usuarios · ${resumen.servicios} servicios`,
      fechaHoy,
    ]
  );

  return resultado.lastInsertRowId;
}

/**
 * Elimina un reporte por su id.
 */
export async function eliminarReporte(idReporte) {
  const db = await getDB();
  await db.runAsync('DELETE FROM reportes WHERE id_reporte = ?', [idReporte]);
}

export async function obtenerDatosDashboard() {
  const db = await getDB();
  const resumen = await obtenerResumenPlataforma();
  const horas = await db.getFirstAsync("SELECT COALESCE(SUM(COALESCE(horas_realizadas, horas_acordadas)), 0) AS total FROM intercambios WHERE estado = 'Completado'");
  const categorias = await db.getAllAsync(
    `SELECT c.nombre, COUNT(s.id_servicio) AS total
     FROM categorias c LEFT JOIN servicios s ON s.id_categoria = c.id_categoria AND s.estado = 'Publicado'
     WHERE c.estado = 'Activa' GROUP BY c.id_categoria ORDER BY total DESC, c.nombre LIMIT 5`
  );
  const maximo = Math.max(1, ...categorias.map(c => Number(c.total)));
  return {
    ...resumen,
    horas: Number(horas?.total || 0),
    categorias: categorias.map(c => ({ ...c, porcentaje: Math.round((Number(c.total) / maximo) * 100) })),
  };
}
