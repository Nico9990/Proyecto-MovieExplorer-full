import pool from '../config/db.js'

const PRECIOS = {
  Película: 49,
  Serie: 79,
  mensual: 99,
  anual: 999
}

const TIPOS_VALIDOS = ['individual', 'mensual', 'anual']

export async function listarCompras(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId

    const resultado = await pool.query(
      `SELECT
        c.id,
        c.tipo_compra,
        c.monto::float AS monto,
        c.fecha_compra,
        c.fecha_expiracion,
        c.pelicula_id,
        p.titulo AS titulo,
        p.titulo AS pelicula_titulo,
        p.tipo AS pelicula_tipo,
        p.imagen AS imagen,
        p.imagen AS pelicula_imagen,
        CASE
          WHEN c.tipo_compra IN ('mensual', 'anual') THEN
            (c.fecha_expiracion IS NOT NULL AND c.fecha_expiracion > CURRENT_TIMESTAMP)
          ELSE false
        END AS suscripcion_activa,
        CASE
          WHEN c.tipo_compra IN ('mensual', 'anual') THEN
            (c.fecha_expiracion IS NOT NULL AND c.fecha_expiracion > CURRENT_TIMESTAMP)
          ELSE true
        END AS activa
      FROM compras c
      LEFT JOIN peliculas p
        ON c.pelicula_id = p.id
        AND c.tipo_compra = 'individual'
      WHERE c.usuario_id = $1
      ORDER BY c.fecha_compra DESC, c.id DESC`,
      [usuarioId]
    )

    res.status(200).json(resultado.rows)
  } catch (error) {
    next(error)
  }
}

export async function crearCompra(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId
    const tipoCompra = typeof req.body?.tipoCompra === 'string' ? req.body.tipoCompra.trim() : ''

    if (!TIPOS_VALIDOS.includes(tipoCompra)) {
      return res.status(400).json({
        mensaje: 'El tipo de compra no es válido. Debe ser individual, mensual o anual.'
      })
    }

    if (tipoCompra === 'individual') {
      const peliculaId = Number(req.body?.peliculaId)

      if (!Number.isInteger(peliculaId) || peliculaId <= 0) {
        return res.status(400).json({
          mensaje: 'El identificador de la película no es válido.'
        })
      }

      const peliculaRes = await pool.query(
        'SELECT id, titulo, tipo, imagen FROM peliculas WHERE id = $1',
        [peliculaId]
      )

      if (peliculaRes.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'La película o serie indicada no existe.'
        })
      }

      const existente = await pool.query(
        `SELECT id FROM compras
         WHERE usuario_id = $1 AND pelicula_id = $2 AND tipo_compra = 'individual'`,
        [usuarioId, peliculaId]
      )

      if (existente.rows.length > 0) {
        return res.status(409).json({
          mensaje: 'Ya compraste este título anteriormente.'
        })
      }

      const pelicula = peliculaRes.rows[0]
      const monto = PRECIOS[pelicula.tipo] ?? PRECIOS.Película

      const resultado = await pool.query(
        `INSERT INTO compras (usuario_id, pelicula_id, tipo_compra, monto)
         VALUES ($1, $2, 'individual', $3)
         RETURNING id, tipo_compra, monto::float AS monto, fecha_compra, fecha_expiracion, pelicula_id`,
        [usuarioId, peliculaId, monto]
      )

      const compra = {
        ...resultado.rows[0],
        titulo: pelicula.titulo,
        pelicula_titulo: pelicula.titulo,
        pelicula_tipo: pelicula.tipo,
        imagen: pelicula.imagen,
        pelicula_imagen: pelicula.imagen,
        suscripcion_activa: false,
        activa: true
      }

      return res.status(201).json({
        mensaje: `Compra simulada de "${pelicula.titulo}" realizada con éxito.`,
        compra
      })
    }

    const membresiaActiva = await pool.query(
      `SELECT id
       FROM compras
       WHERE usuario_id = $1
         AND tipo_compra IN ('mensual', 'anual')
         AND fecha_expiracion > CURRENT_TIMESTAMP
       LIMIT 1`,
      [usuarioId]
    )

    if (membresiaActiva.rows.length > 0) {
      return res.status(409).json({
        mensaje: 'Ya cuentas con una membresía activa.'
      })
    }

    const monto = PRECIOS[tipoCompra]
    const intervalo = tipoCompra === 'mensual' ? '1 month' : '1 year'

    const resultado = await pool.query(
      `INSERT INTO compras (usuario_id, pelicula_id, tipo_compra, monto, fecha_expiracion)
       VALUES ($1, NULL, $2, $3, CURRENT_TIMESTAMP + $4::interval)
       RETURNING id, tipo_compra, monto::float AS monto, fecha_compra, fecha_expiracion, pelicula_id`,
      [usuarioId, tipoCompra, monto, intervalo]
    )

    const compra = {
      ...resultado.rows[0],
      titulo: null,
      pelicula_titulo: null,
      pelicula_tipo: null,
      imagen: null,
      pelicula_imagen: null,
      suscripcion_activa: true,
      activa: true
    }

    return res.status(201).json({
      mensaje: `Membresía ${tipoCompra} adquirida con éxito.`,
      compra
    })
  } catch (error) {
    next(error)
  }
}
