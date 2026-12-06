import pool from '../config/db.js'

export async function listarFavoritos(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId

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
      FROM favoritos f
      INNER JOIN peliculas p ON f.pelicula_id = p.id
      INNER JOIN generos g ON p.genero_id = g.id
      WHERE f.usuario_id = $1
      ORDER BY f.creado_en DESC`,
      [usuarioId]
    )

    res.status(200).json(resultado.rows)
  } catch (error) {
    next(error)
  }
}

export async function agregarFavorito(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId
    const peliculaId = Number(req.params.peliculaId)

    if (!Number.isInteger(peliculaId) || peliculaId <= 0) {
      return res.status(400).json({
        mensaje: 'El identificador de la película no es válido.'
      })
    }

    const pelicula = await pool.query(
      'SELECT id FROM peliculas WHERE id = $1',
      [peliculaId]
    )

    if (pelicula.rows.length === 0) {
      return res.status(404).json({
        mensaje: 'La película o serie indicada no existe.'
      })
    }

    const existente = await pool.query(
      'SELECT pelicula_id FROM favoritos WHERE usuario_id = $1 AND pelicula_id = $2',
      [usuarioId, peliculaId]
    )

    if (existente.rows.length > 0) {
      return res.status(409).json({
        mensaje: 'Este título ya se encuentra en tus favoritos.'
      })
    }

    await pool.query(
      'INSERT INTO favoritos (usuario_id, pelicula_id) VALUES ($1, $2)',
      [usuarioId, peliculaId]
    )

    res.status(201).json({
      mensaje: 'Título agregado a favoritos.',
      peliculaId
    })
  } catch (error) {
    next(error)
  }
}

export async function eliminarFavorito(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId
    const peliculaId = Number(req.params.peliculaId)

    if (!Number.isInteger(peliculaId) || peliculaId <= 0) {
      return res.status(400).json({
        mensaje: 'El identificador de la película no es válido.'
      })
    }

    const resultado = await pool.query(
      'DELETE FROM favoritos WHERE usuario_id = $1 AND pelicula_id = $2 RETURNING pelicula_id',
      [usuarioId, peliculaId]
    )

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensaje: 'Este título no está en tus favoritos.'
      })
    }

    res.status(200).json({
      mensaje: 'Título eliminado de favoritos.',
      peliculaId
    })
  } catch (error) {
    next(error)
  }
}
