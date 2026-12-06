import pool from '../config/db.js'

export async function listarGeneros(req, res, next) {
  try {
    const resultado = await pool.query(
      'SELECT id, nombre FROM generos ORDER BY nombre ASC'
    )

    res.status(200).json(resultado.rows)
  } catch (error) {
    next(error)
  }
}
