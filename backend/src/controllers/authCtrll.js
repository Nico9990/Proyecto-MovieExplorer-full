import crypto from 'node:crypto'
import pool from '../config/db.js'

function hashContrasena(contrasena) {
  return crypto.createHash('sha256').update(contrasena).digest('hex')
}

export async function registrar(req, res, next) {
  try {
    const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : ''
    const correo = typeof req.body?.correo === 'string' ? req.body.correo.trim().toLowerCase() : ''
    const contrasena = typeof req.body?.contrasena === 'string' ? req.body.contrasena : ''

    if (!nombre || !correo || !contrasena) {
      return res.status(400).json({
        mensaje: 'Todos los campos son obligatorios.'
      })
    }

    if (nombre.length < 2 || nombre.length > 100) {
      return res.status(400).json({
        mensaje: 'El nombre debe tener entre 2 y 100 caracteres.'
      })
    }

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
    if (!correoValido || correo.length > 150) {
      return res.status(400).json({
        mensaje: 'Ingresa un correo electrónico válido.'
      })
    }

    if (contrasena.length < 6) {
      return res.status(400).json({
        mensaje: 'La contraseña debe tener al menos 6 caracteres.'
      })
    }

    const existente = await pool.query(
      'SELECT id FROM usuarios WHERE correo = $1',
      [correo]
    )

    if (existente.rows.length > 0) {
      return res.status(409).json({
        mensaje: 'Ya existe una cuenta registrada con ese correo electrónico.'
      })
    }

    const contrasenaHash = hashContrasena(contrasena)

    const resultado = await pool.query(
      `INSERT INTO usuarios (nombre, correo, contrasena)
       VALUES ($1, $2, $3)
       RETURNING id, nombre, correo`,
      [nombre, correo, contrasenaHash]
    )

    const usuario = resultado.rows[0]
    req.session.usuarioId = usuario.id

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente.',
      usuario
    })
  } catch (error) {
    next(error)
  }
}

export async function login(req, res, next) {
  try {
    const correo = typeof req.body?.correo === 'string' ? req.body.correo.trim().toLowerCase() : ''
    const contrasena = typeof req.body?.contrasena === 'string' ? req.body.contrasena : ''

    if (!correo || !contrasena) {
      return res.status(400).json({
        mensaje: 'Debes ingresar tu correo electrónico y contraseña.'
      })
    }

    const resultado = await pool.query(
      'SELECT id, nombre, correo, contrasena FROM usuarios WHERE correo = $1',
      [correo]
    )

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        mensaje: 'Correo electrónico o contraseña incorrectos.'
      })
    }

    const usuario = resultado.rows[0]
    const contrasenaHash = hashContrasena(contrasena)

    if (usuario.contrasena !== contrasenaHash) {
      return res.status(401).json({
        mensaje: 'Correo electrónico o contraseña incorrectos.'
      })
    }

    req.session.usuarioId = usuario.id

    res.status(200).json({
      mensaje: 'Inicio de sesión correcto.',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo
      }
    })
  } catch (error) {
    next(error)
  }
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error)
    }

    res.clearCookie('connect.sid')
    res.status(200).json({
      mensaje: 'Sesión cerrada correctamente.'
    })
  })
}

export async function obtenerUsuarioActual(req, res, next) {
  try {
    if (!req.session || !req.session.usuarioId) {
      return res.status(401).json({
        mensaje: 'No hay una sesión activa.'
      })
    }

    const resultado = await pool.query(
      'SELECT id, nombre, correo FROM usuarios WHERE id = $1',
      [req.session.usuarioId]
    )

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        mensaje: 'No hay una sesión activa.'
      })
    }

    res.status(200).json({
      usuario: resultado.rows[0]
    })
  } catch (error) {
    next(error)
  }
}
