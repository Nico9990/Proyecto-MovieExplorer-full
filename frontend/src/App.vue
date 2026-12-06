<script setup>
import { ref, computed } from 'vue'
import AppHeader from './components/AppHeader.vue'
import BarraBusqueda from './components/BarraBusqueda.vue'
import FiltrosTipo from './components/FiltrosTipo.vue'
import FiltroGenero from './components/FiltroGenero.vue'
import ListaPeliculas from './components/ListaPeliculas.vue'
import DetallePelicula from './components/DetallePelicula.vue'
import FormLogin from './components/FormLogin.vue'
import FormRegistro from './components/FormRegistro.vue'
import HistorialCompras from './components/HistorialCompras.vue'
import AppFooter from './components/AppFooter.vue'

const peliculas = ref([])
const generos = ref([])
const busqueda = ref('')
const tipoFiltro = ref('Todas')
const generoFiltro = ref('Todos')
const vista = ref('catalogo')
const seleccionada = ref(null)
const favoritos = ref([])
const compras = ref([])
const usuario = ref(null)

const errorAuth = ref('')
const mensajeAuth = ref('')
const cargandoAuth = ref(false)
const errorCatalogo = ref('')
const cargandoCompra = ref(false)
const errorCompra = ref('')
const mensajeCompra = ref('')

async function cargarPeliculas() {
  try {
    errorCatalogo.value = ''
    const params = new URLSearchParams()

    if (busqueda.value.trim()) {
      params.set('buscar', busqueda.value.trim())
    }
    if (tipoFiltro.value && tipoFiltro.value !== 'Todas') {
      params.set('tipo', tipoFiltro.value)
    }
    if (generoFiltro.value && generoFiltro.value !== 'Todos') {
      params.set('genero', generoFiltro.value)
    }

    const consulta = params.toString()
    const url = consulta ? `/api/peliculas?${consulta}` : '/api/peliculas'
    const respuesta = await fetch(url)

    if (!respuesta.ok) {
      throw new Error('No se pudieron cargar las películas.')
    }

    peliculas.value = await respuesta.json()
  } catch (error) {
    errorCatalogo.value = 'No se pudo conectar con el servidor para cargar el catálogo.'
    peliculas.value = []
  }
}

async function cargarGeneros() {
  try {
    const respuesta = await fetch('/api/generos')
    if (respuesta.ok) {
      generos.value = await respuesta.json()
    }
  } catch (error) {
    generos.value = []
  }
}

async function cargarFavoritos() {
  try {
    const respuesta = await fetch('/api/favoritos')
    if (respuesta.ok) {
      const datos = await respuesta.json()
      favoritos.value = datos.map((pelicula) => pelicula.id)
    } else if (respuesta.status === 401) {
      favoritos.value = []
    }
  } catch (error) {
    favoritos.value = []
  }
}

async function cargarCompras() {
  try {
    const respuesta = await fetch('/api/compras')
    if (respuesta.ok) {
      compras.value = await respuesta.json()
    } else if (respuesta.status === 401) {
      compras.value = []
    }
  } catch (error) {
    compras.value = []
  }
}

async function verificarSesion() {
  try {
    const respuesta = await fetch('/api/auth/me')
    if (respuesta.ok) {
      const datos = await respuesta.json()
      usuario.value = datos.usuario
      await cargarFavoritos()
      await cargarCompras()
    } else {
      usuario.value = null
      favoritos.value = []
      compras.value = []
    }
  } catch (error) {
    usuario.value = null
    favoritos.value = []
    compras.value = []
  }
}

async function alternarFavorito(peliculaId) {
  if (!usuario.value) {
    seleccionada.value = null
    errorAuth.value = ''
    mensajeAuth.value = 'Inicia sesión para agregar o quitar títulos de tus favoritos.'
    vista.value = 'login'
    return
  }

  const yaEsFavorito = favoritos.value.includes(peliculaId)
  const metodo = yaEsFavorito ? 'DELETE' : 'POST'

  try {
    const respuesta = await fetch(`/api/favoritos/${peliculaId}`, {
      method: metodo
    })

    if (respuesta.status === 401) {
      usuario.value = null
      favoritos.value = []
      seleccionada.value = null
      errorAuth.value = ''
      mensajeAuth.value = 'Tu sesión expiró. Inicia sesión nuevamente.'
      vista.value = 'login'
      return
    }

    if (respuesta.ok) {
      if (yaEsFavorito) {
        favoritos.value = favoritos.value.filter((id) => id !== peliculaId)
      } else {
        favoritos.value.push(peliculaId)
      }
    }
  } catch (error) {
    errorCatalogo.value = 'No se pudo actualizar favoritos en este momento.'
  }
}

function actualizarBusqueda(nuevoTexto) {
  busqueda.value = nuevoTexto
  cargarPeliculas()
}

function actualizarTipo(nuevoTipo) {
  tipoFiltro.value = nuevoTipo
  cargarPeliculas()
}

function actualizarGenero(nuevoGenero) {
  generoFiltro.value = nuevoGenero
  cargarPeliculas()
}

function cambiarVista(nuevaVista) {
  errorAuth.value = ''
  mensajeAuth.value = ''
  errorCompra.value = ''
  mensajeCompra.value = ''

  if (nuevaVista === 'favoritos' && !usuario.value) {
    mensajeAuth.value = 'Inicia sesión para consultar tus películas y series favoritas.'
    vista.value = 'login'
    return
  }

  if (nuevaVista === 'compras' && !usuario.value) {
    mensajeAuth.value = 'Inicia sesión para consultar tu historial de compras y membresías.'
    vista.value = 'login'
    return
  }

  if (nuevaVista === 'compras') {
    cargarCompras()
  }

  vista.value = nuevaVista
}

async function seleccionarPelicula(pelicula) {
  errorCompra.value = ''
  mensajeCompra.value = ''
  try {
    const respuesta = await fetch(`/api/peliculas/${pelicula.id}`)
    if (respuesta.ok) {
      seleccionada.value = await respuesta.json()
      return
    }
  } catch (error) {
    // Si falla la petición de detalle, muestra los datos ya cargados de la tarjeta
  }
  seleccionada.value = pelicula
}

function cerrarDetalle() {
  errorCompra.value = ''
  mensajeCompra.value = ''
  seleccionada.value = null
}

async function realizarCompra(datos) {
  if (!usuario.value) {
    seleccionada.value = null
    errorAuth.value = ''
    mensajeAuth.value = 'Inicia sesión para realizar una compra.'
    vista.value = 'login'
    return
  }

  errorCompra.value = ''
  mensajeCompra.value = ''
  cargandoCompra.value = true

  try {
    const respuesta = await fetch('/api/compras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    })

    if (respuesta.status === 401) {
      usuario.value = null
      favoritos.value = []
      compras.value = []
      seleccionada.value = null
      errorAuth.value = ''
      mensajeAuth.value = 'Tu sesión expiró. Inicia sesión nuevamente.'
      vista.value = 'login'
      return
    }

    const resultado = await respuesta.json()

    if (!respuesta.ok) {
      errorCompra.value = resultado.mensaje || 'No se pudo completar la compra.'
      return
    }

    mensajeCompra.value = resultado.mensaje || 'Compra simulada realizada con éxito.'
    await cargarCompras()
  } catch (error) {
    errorCompra.value = 'No se pudo conectar con el servidor para procesar la compra.'
  } finally {
    cargandoCompra.value = false
  }
}

async function registrarUsuario(datos) {
  errorAuth.value = ''
  mensajeAuth.value = ''
  cargandoAuth.value = true

  try {
    const respuesta = await fetch('/api/auth/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    })

    const resultado = await respuesta.json()

    if (!respuesta.ok) {
      errorAuth.value = resultado.mensaje || 'No se pudo completar el registro.'
      return
    }

    usuario.value = resultado.usuario
    favoritos.value = []
    compras.value = []
    vista.value = 'catalogo'
  } catch (error) {
    errorAuth.value = 'No se pudo conectar con el servidor.'
  } finally {
    cargandoAuth.value = false
  }
}

async function iniciarSesion(datos) {
  errorAuth.value = ''
  mensajeAuth.value = ''
  cargandoAuth.value = true

  try {
    const respuesta = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    })

    const resultado = await respuesta.json()

    if (!respuesta.ok) {
      errorAuth.value = resultado.mensaje || 'Credenciales incorrectas.'
      return
    }

    usuario.value = resultado.usuario
    await cargarFavoritos()
    await cargarCompras()
    vista.value = 'catalogo'
  } catch (error) {
    errorAuth.value = 'No se pudo conectar con el servidor.'
  } finally {
    cargandoAuth.value = false
  }
}

async function cerrarSesion() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' })
  } catch (error) {
    // Continúa limpiando el estado local aunque haya un error de red
  }

  usuario.value = null
  favoritos.value = []
  compras.value = []
  if (vista.value === 'favoritos' || vista.value === 'compras') {
    vista.value = 'catalogo'
  }
}

const peliculasMostradas = computed(() => {
  if (vista.value === 'favoritos') {
    return peliculas.value.filter((pelicula) => favoritos.value.includes(pelicula.id))
  }
  return peliculas.value
})

const membresiaActiva = computed(() => {
  const ahora = new Date()
  return (
    compras.value.find(
      (compra) =>
        (compra.tipo_compra === 'mensual' || compra.tipo_compra === 'anual') &&
        (typeof compra.suscripcion_activa === 'boolean'
          ? compra.suscripcion_activa
          : Boolean(compra.fecha_expiracion && new Date(compra.fecha_expiracion) > ahora))
    ) || null
  )
})

function estaComprada(peliculaId) {
  return compras.value.some(
    (compra) => compra.tipo_compra === 'individual' && compra.pelicula_id === peliculaId
  )
}

cargarPeliculas()
cargarGeneros()
verificarSesion()
</script>

<template>
  <div class="aplicacion">
    <AppHeader
      :vista-actual="vista"
      :cantidad-favoritos="favoritos.length"
      :cantidad-compras="compras.length"
      :usuario="usuario"
      @cambiar-vista="cambiarVista"
      @cerrar-sesion="cerrarSesion"
    />

    <main class="contenido-principal">
      <FormLogin
        v-if="vista === 'login'"
        :error="errorAuth"
        :mensaje="mensajeAuth"
        :cargando="cargandoAuth"
        @iniciar-sesion="iniciarSesion"
        @cambiar-vista="cambiarVista"
      />

      <FormRegistro
        v-else-if="vista === 'registro'"
        :error="errorAuth"
        :cargando="cargandoAuth"
        @registrar="registrarUsuario"
        @cambiar-vista="cambiarVista"
      />

      <HistorialCompras
        v-else-if="vista === 'compras'"
        :compras="compras"
        :membresia-activa="membresiaActiva"
        :cargando-compra="cargandoCompra"
        :error-compra="errorCompra"
        :mensaje-compra="mensajeCompra"
        @realizar-compra="realizarCompra"
        @cambiar-vista="cambiarVista"
      />

      <template v-else>
        <BarraBusqueda
          :busqueda="busqueda"
          @cambiar-busqueda="actualizarBusqueda"
        />

        <div class="barra-filtros">
          <FiltrosTipo
            :tipo-actual="tipoFiltro"
            @cambiar-tipo="actualizarTipo"
          />

          <FiltroGenero
            :generos="generos"
            :genero-actual="generoFiltro"
            @cambiar-genero="actualizarGenero"
          />
        </div>

        <p v-if="errorCatalogo" class="mensaje-error-catalogo">
          {{ errorCatalogo }}
        </p>

        <ListaPeliculas
          :peliculas="peliculasMostradas"
          :favoritos="favoritos"
          :vista="vista"
          @seleccionar-pelicula="seleccionarPelicula"
          @alternar-favorito="alternarFavorito"
        />

        <DetallePelicula
          v-if="seleccionada"
          :pelicula="seleccionada"
          :es-favorito="favoritos.includes(seleccionada.id)"
          :esta-comprada="estaComprada(seleccionada.id)"
          :membresia-activa="membresiaActiva"
          :usuario="usuario"
          :cargando-compra="cargandoCompra"
          :error-compra="errorCompra"
          :mensaje-compra="mensajeCompra"
          @cerrar="cerrarDetalle"
          @alternar-favorito="alternarFavorito"
          @realizar-compra="realizarCompra"
        />
      </template>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.aplicacion {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #1A1B25;
}

.contenido-principal {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 2rem;
}

.barra-filtros {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.mensaje-error-catalogo {
  background-color: rgba(239, 68, 68, 0.15);
  border: 1px solid #EF4444;
  color: #FCA5A5;
  padding: 0.85rem 1.1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
}
</style>
