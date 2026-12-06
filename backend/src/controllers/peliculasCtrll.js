import pool from '../config/db.js'

export async function listarPeliculas(req, res, next) {
  try {
    const buscar = typeof req.query.buscar === 'string' ? req.query.buscar.trim() : ''
    const tipo = typeof req.query.tipo === 'string' ? req.query.tipo.trim() : ''
    const genero = typeof req.query.genero === 'string' ? req.query.genero.trim() : ''

    const condiciones = []
    const valores = []

    if (buscar) {
      valores.push(`%${buscar}%`)
      condiciones.push(`p.titulo ILIKE $${valores.length}`)
    }

    if (tipo && tipo !== 'Todas') {
      valores.push(tipo)
      condiciones.push(`p.tipo = $${valores.length}`)
    }

    if (genero && genero !== 'Todos') {
      valores.push(genero)
      condiciones.push(`g.nombre = $${valores.length}`)
    }

    const clausulaWhere = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : ''

    const consulta = `
      SELECT
        p.id,
        p.titulo,
        p.tipo,
        g.nombre AS genero,
        p.anio,
        p.duracion,
        p.imagen,
        p.sinopsis
      FROM peliculas p
      INNER JOIN generos g ON p.genero_id = g.id
      ${clausulaWhere}
      ORDER BY p.id ASC
    `

    const resultado = await pool.query(consulta, valores)
    res.status(200).json(resultado.rows)
  } catch (error) {
    next(error)
  }
}

export async function obtenerPeliculaPorId(req, res, next) {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        mensaje: 'El identificador de la película no es válido.'
      })
    }

    const resultado = await pool.query(
      `SELECT
        p.id,
        p.titulo,
        p.tipo,
        g.nombre AS genero,
        p.anio,
        p.duracion,
        p.imagen,
        p.sinopsis
      FROM peliculas p
      INNER JOIN generos g ON p.genero_id = g.id
      WHERE p.id = $1`,
      [id]
    )

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensaje: 'La película o serie solicitada no existe.'
      })
    }

    res.status(200).json(resultado.rows[0])
  } catch (error) {
    next(error)
  }
}
