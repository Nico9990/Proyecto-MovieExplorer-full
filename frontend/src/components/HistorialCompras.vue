<script setup>
defineProps({
  compras: {
    type: Array,
    default: () => []
  },
  membresiaActiva: {
    type: Object,
    default: null
  },
  cargandoCompra: {
    type: Boolean,
    default: false
  },
  errorCompra: {
    type: String,
    default: ''
  },
  mensajeCompra: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['realizar-compra', 'cambiar-vista'])

function formatearFecha(fecha) {
  if (!fecha) return ''
  return new Date(fecha).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function etiquetaTipo(tipo) {
  if (tipo === 'individual') return 'Compra individual'
  if (tipo === 'mensual') return 'Membresía mensual'
  if (tipo === 'anual') return 'Membresía anual'
  return tipo
}

function estaExpirada(fechaExpiracion) {
  if (!fechaExpiracion) return false
  return new Date(fechaExpiracion) <= new Date()
}
</script>

<template>
  <section class="historial-compras">
    <div class="encabezado-seccion">
      <div>
        <h2 class="titulo-seccion">Mis compras y membresía</h2>
        <p class="subtitulo-seccion">
          Consulta tus títulos adquiridos, contrata una membresía simulada y revisa tu historial.
        </p>
      </div>

      <button
        type="button"
        class="boton-volver"
        @click="emit('cambiar-vista', 'catalogo')"
      >
        ← Volver al catálogo
      </button>
    </div>

    <p v-if="mensajeCompra" class="alerta-exito">{{ mensajeCompra }}</p>
    <p v-if="errorCompra" class="alerta-error">{{ errorCompra }}</p>

    <div v-if="membresiaActiva" class="tarjeta-membresia-activa">
      <div>
        <span class="etiqueta-activa">Membresía activa</span>
        <h3 class="titulo-membresia">
          {{ membresiaActiva.tipo_compra === 'anual' ? 'Plan Anual' : 'Plan Mensual' }}
        </h3>
        <p class="detalle-membresia">
          Acceso ilimitado a todo el catálogo de películas y series hasta el
          <strong>{{ formatearFecha(membresiaActiva.fecha_expiracion) }}</strong>.
        </p>
      </div>
      <div class="precio-membresia-activa">
        ${{ Number(membresiaActiva.monto).toFixed(2) }} MXN
      </div>
    </div>

    <div v-else class="planes-membresia">
      <article class="tarjeta-plan">
        <div class="plan-info">
          <span class="plan-badge">Plan Mensual</span>
          <h3 class="plan-titulo">Membresía mensual</h3>
          <p class="plan-descripcion">
            Acceso ilimitado a todas las películas y series del catálogo durante 1 mes.
          </p>
        </div>
        <div class="plan-pie">
          <span class="plan-precio">$99.00 MXN <small>/ mes</small></span>
          <button
            type="button"
            class="boton-plan"
            :disabled="cargandoCompra"
            @click="emit('realizar-compra', { tipoCompra: 'mensual' })"
          >
            {{ cargandoCompra ? 'Procesando...' : 'Adquirir mensual' }}
          </button>
        </div>
      </article>

      <article class="tarjeta-plan plan-destacado">
        <div class="plan-info">
          <span class="plan-badge badge-anual">Mejor valor</span>
          <h3 class="plan-titulo">Membresía anual</h3>
          <p class="plan-descripcion">
            Acceso ilimitado a todo el catálogo durante 1 año completo con ahorro frente al plan mensual.
          </p>
        </div>
        <div class="plan-pie">
          <span class="plan-precio">$999.00 MXN <small>/ año</small></span>
          <button
            type="button"
            class="boton-plan"
            :disabled="cargandoCompra"
            @click="emit('realizar-compra', { tipoCompra: 'anual' })"
          >
            {{ cargandoCompra ? 'Procesando...' : 'Adquirir anual' }}
          </button>
        </div>
      </article>
    </div>

    <div class="bloque-historial">
      <h3 class="titulo-historial">Historial de compras</h3>

      <div v-if="compras.length === 0" class="mensaje-vacio">
        <p>Aún no has realizado ninguna compra.</p>
        <button
          type="button"
          class="boton-explorar"
          @click="emit('cambiar-vista', 'catalogo')"
        >
          Explorar catálogo
        </button>
      </div>

      <div v-else class="lista-compras">
        <article
          v-for="compra in compras"
          :key="compra.id"
          class="item-compra"
        >
          <img
            v-if="compra.pelicula_imagen"
            :src="compra.pelicula_imagen"
            :alt="compra.pelicula_titulo"
            class="compra-imagen"
          />
          <div v-else class="compra-icono-membresia">★</div>

          <div class="compra-detalles">
            <div class="compra-cabecera">
              <span class="compra-tipo">{{ etiquetaTipo(compra.tipo_compra) }}</span>
              <span class="compra-folio">Folio #{{ compra.id }}</span>
            </div>

            <h4 class="compra-titulo">
              {{
                compra.tipo_compra === 'individual'
                  ? compra.pelicula_titulo
                  : etiquetaTipo(compra.tipo_compra)
              }}
            </h4>

            <p class="compra-fechas">
              Comprado el {{ formatearFecha(compra.fecha_compra) }}
              <template v-if="compra.tipo_compra === 'individual'">
                · Acceso permanente
              </template>
              <template v-else>
                · {{ estaExpirada(compra.fecha_expiracion) ? 'Expiró el' : 'Vigente hasta el' }}
                {{ formatearFecha(compra.fecha_expiracion) }}
              </template>
            </p>
          </div>

          <div class="compra-monto-bloque">
            <span class="compra-monto">${{ Number(compra.monto).toFixed(2) }} MXN</span>
            <span class="compra-estado">Simulada</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.historial-compras {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.encabezado-seccion {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.titulo-seccion {
  font-size: 1.6rem;
  font-weight: 700;
  color: #38BDF8;
  margin-bottom: 0.25rem;
}

.subtitulo-seccion {
  color: #94A3B8;
  font-size: 0.95rem;
}

.boton-volver {
  padding: 0.55rem 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: #94A3B8;
  background-color: #242634;
  border: 1px solid #33364A;
  border-radius: 8px;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.boton-volver:hover {
  color: #FFFFFF;
  border-color: #38BDF8;
}

.alerta-exito {
  background-color: rgba(16, 185, 129, 0.15);
  border: 1px solid #10B981;
  color: #6EE7B7;
  padding: 0.85rem 1.1rem;
  border-radius: 8px;
  font-size: 0.95rem;
}

.alerta-error {
  background-color: rgba(239, 68, 68, 0.15);
  border: 1px solid #EF4444;
  color: #FCA5A5;
  padding: 0.85rem 1.1rem;
  border-radius: 8px;
  font-size: 0.95rem;
}

.tarjeta-membresia-activa {
  background-color: #242634;
  border: 1px solid #10B981;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.etiqueta-activa {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 700;
  color: #1A1B25;
  background-color: #10B981;
  padding: 0.2rem 0.65rem;
  border-radius: 6px;
  margin-bottom: 0.5rem;
}

.titulo-membresia {
  font-size: 1.25rem;
  color: #FFFFFF;
  margin-bottom: 0.3rem;
}

.detalle-membresia {
  color: #94A3B8;
  font-size: 0.95rem;
}

.detalle-membresia strong {
  color: #FFFFFF;
}

.precio-membresia-activa {
  font-size: 1.25rem;
  font-weight: 700;
  color: #10B981;
}

.planes-membresia {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}

.tarjeta-plan {
  background-color: #242634;
  border: 1px solid #33364A;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.25rem;
}

.plan-destacado {
  border-color: #38BDF8;
}

.plan-badge {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 700;
  color: #1A1B25;
  background-color: #38BDF8;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  margin-bottom: 0.6rem;
}

.badge-anual {
  background-color: #10B981;
}

.plan-titulo {
  font-size: 1.2rem;
  color: #FFFFFF;
  margin-bottom: 0.4rem;
}

.plan-descripcion {
  color: #94A3B8;
  font-size: 0.92rem;
  line-height: 1.5;
}

.plan-pie {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding-top: 1rem;
  border-top: 1px solid #33364A;
}

.plan-precio {
  font-size: 1.15rem;
  font-weight: 700;
  color: #FFFFFF;
}

.plan-precio small {
  font-size: 0.85rem;
  font-weight: 400;
  color: #94A3B8;
}

.boton-plan {
  padding: 0.6rem 1.15rem;
  font-size: 0.92rem;
  font-weight: 700;
  color: #1A1B25;
  background-color: #38BDF8;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.boton-plan:hover:not(:disabled) {
  opacity: 0.9;
}

.boton-plan:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.titulo-historial {
  font-size: 1.2rem;
  color: #FFFFFF;
  margin-bottom: 1rem;
}

.mensaje-vacio {
  text-align: center;
  color: #94A3B8;
  font-size: 1rem;
  padding: 2.5rem 1rem;
  background-color: #242634;
  border: 1px solid #33364A;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.boton-explorar {
  padding: 0.6rem 1.25rem;
  font-size: 0.92rem;
  font-weight: 700;
  color: #1A1B25;
  background-color: #38BDF8;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.lista-compras {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.item-compra {
  background-color: #242634;
  border: 1px solid #33364A;
  border-radius: 10px;
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  flex-wrap: wrap;
}

.compra-imagen {
  width: 54px;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: 6px;
  background-color: #1A1B25;
  flex-shrink: 0;
}

.compra-icono-membresia {
  width: 54px;
  height: 81px;
  border-radius: 6px;
  background-color: #1A1B25;
  border: 1px solid #38BDF8;
  color: #38BDF8;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.compra-detalles {
  flex: 1;
  min-width: 200px;
}

.compra-cabecera {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: 0.25rem;
}

.compra-tipo {
  font-size: 0.78rem;
  font-weight: 700;
  color: #38BDF8;
}

.compra-folio {
  font-size: 0.78rem;
  color: #64748B;
}

.compra-titulo {
  font-size: 1.05rem;
  color: #FFFFFF;
  margin-bottom: 0.25rem;
}

.compra-fechas {
  font-size: 0.88rem;
  color: #94A3B8;
}

.compra-monto-bloque {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.compra-monto {
  font-size: 1.05rem;
  font-weight: 700;
  color: #FFFFFF;
}

.compra-estado {
  font-size: 0.75rem;
  font-weight: 600;
  color: #6EE7B7;
  background-color: rgba(16, 185, 129, 0.15);
  border: 1px solid #10B981;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
}
</style>
