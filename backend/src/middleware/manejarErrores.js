export function rutaNoEncontrada(req, res) {
  res.status(404).json({
    mensaje: 'Ruta no encontrada.'
  })
}

export function manejarErrores(err, req, res, next) {
  console.error(err)
  res.status(500).json({
    mensaje: 'Ocurrió un error interno en el servidor.'
  })
}
