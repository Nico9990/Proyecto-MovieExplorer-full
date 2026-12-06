<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  pelicula: Object,
  esFavorito: Boolean,
  estaComprada: Boolean,
  membresiaActiva: {
    type: Object,
    default: null
  },
  usuario: {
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

const emit = defineEmits(['cerrar', 'alternar-favorito', 'realizar-compra'])

const mostrarOpcionesCompra = ref(false)
const tipoSeleccionado = ref('individual')

const precioIndividual = computed(() => {
  return props.pelicula?.tipo === 'Serie' ? 79 : 49
})

function abrirOpcionesCompra() {
  if (!props.usuario) {
    emit('realizar-compra', {
      tipoCompra: 'individual',
      peliculaId: props.pelicula.id
    })
    return
  }

  mostrarOpcionesCompra.value = true
}

function confirmarCompra() {
  emit('realizar-compra', {
    tipoCompra: tipoSeleccionado.value,
    peliculaId: tipoSeleccionado.value === 'individual' ? props.pelicula.id : null
  })
}
</script>

<template>
  <div class="fondo-modal" @click.self="emit('cerrar')">
    <section class="detalle-tarjeta">
      <button type="button" class="boton-cerrar" @click="emit('cerrar')">
        ✕ Cerrar
      </button>

      <div class="detalle-contenido">
        <img
          :src="pelicula.imagen"
          :alt="pelicula.titulo"
          class="detalle-imagen"
        />

        <div class="detalle-informacion">
          <span class="detalle-etiqueta">{{ pelicula.tipo }}</span>
          <h2 class="detalle-titulo">{{ pelicula.titulo }}</h2>

          <div class="detalle-datos">
            <p><strong>Género:</strong> {{ pelicula.genero }}</p>
            <p><strong>Año:</strong> {{ pelicula.anio }}</p>
            <p>
              <strong>{{ pelicula.tipo === 'Serie' ? 'Temporadas:' : 'Duración:' }}</strong>
              {{ pelicula.duracion }}
            </p>
          </div>

          <div class="detalle-sinopsis">
            <h3>Sinopsis</h3>
            <p>{{ pelicula.sinopsis }}</p>
          </div>

          <p v-if="mensajeCompra" class="alerta-compra-exito">{{ mensajeCompra }}</p>
          <p v-if="errorCompra" class="alerta-compra-error">{{ errorCompra }}</p>

          <div class="detalle-acciones">
            <button
              type="button"
              class="boton-favorito-detalle"
              :class="{ activo: esFavorito }"
              @click="emit('alternar-favorito', pelicula.id)"
            >
              <span class="icono-favorito-detalle">{{ esFavorito ? '❤️' : '🤍' }}</span>
              <span>{{ esFavorito ? 'Quitar de favoritos' : 'Agregar a favoritos' }}</span>
            </button>

            <span v-if="estaComprada" class="estado-adquirido">
              ✓ Título adquirido
            </span>

            <span v-else-if="membresiaActiva" class="estado-adquirido">
              ✓ Incluido en tu membresía {{ membresiaActiva.tipo_compra }}
            </span>

            <button
              v-else-if="!mostrarOpcionesCompra"
              type="button"
              class="boton-comprar"
              @click="abrirOpcionesCompra"
            >
              🛒 Comprar ({{ `$${precioIndividual} MXN` }})
            </button>
          </div>

          <div
            v-if="mostrarOpcionesCompra && !estaComprada && !membresiaActiva"
            class="panel-compra"
          >
            <h4 class="panel-compra-titulo">Compra simulada</h4>
            <p class="panel-compra-subtitulo">
              Selecciona cómo deseas adquirir acceso:
            </p>

            <div class="opciones-compra">
              <label class="opcion-compra" :class="{ seleccionada: tipoSeleccionado === 'individual' }">
                <input v-model="tipoSeleccionado" type="radio" value="individual" />
                <div class="opcion-texto">
                  <strong>Compra individual</strong>
                  <span>Acceso permanente a {{ pelicula.titulo }}</span>
                </div>
                <span class="opcion-precio">${{ precioIndividual }} MXN</span>
              </label>

              <label class="opcion-compra" :class="{ seleccionada: tipoSeleccionado === 'mensual' }">
                <input v-model="tipoSeleccionado" type="radio" value="mensual" />
                <div class="opcion-texto">
                  <strong>Membresía mensual</strong>
                  <span>Todo el catálogo durante 1 mes</span>
                </div>
                <span class="opcion-precio">$99 MXN</span>
              </label>

              <label class="opcion-compra" :class="{ seleccionada: tipoSeleccionado === 'anual' }">
                <input v-model="tipoSeleccionado" type="radio" value="anual" />
                <div class="opcion-texto">
                  <strong>Membresía anual</strong>
                  <span>Todo el catálogo durante 1 año</span>
                </div>
                <span class="opcion-precio">$999 MXN</span>
              </label>
            </div>

            <div class="panel-compra-botones">
              <button
                type="button"
                class="boton-confirmar-compra"
                :disabled="cargandoCompra"
                @click="confirmarCompra"
              >
                {{ cargandoCompra ? 'Procesando...' : 'Confirmar compra simulada' }}
              </button>

              <button
                type="button"
                class="boton-cancelar-compra"
                :disabled="cargandoCompra"
                @click="mostrarOpcionesCompra = false"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.fondo-modal {
  position: fixed;
  inset: 0;
  background-color: rgba(26, 27, 37, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  z-index: 100;
}

.detalle-tarjeta {
  background-color: #242634;
  border: 1px solid #33364A;
  border-radius: 12px;
  max-width: 780px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  padding: 1.75rem;
  position: relative;
}

.boton-cerrar {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  background-color: #1A1B25;
  color: #94A3B8;
  border: 1px solid #33364A;
  border-radius: 6px;
  padding: 0.4rem 0.85rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.boton-cerrar:hover {
  color: #FFFFFF;
  border-color: #38BDF8;
}

.detalle-contenido {
  display: flex;
  gap: 1.75rem;
  align-items: flex-start;
}

.detalle-imagen {
  width: 220px;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: 8px;
  background-color: #1A1B25;
  flex-shrink: 0;
}

.detalle-informacion {
  flex: 1;
}

.detalle-etiqueta {
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #1A1B25;
  background-color: #38BDF8;
  padding: 0.2rem 0.65rem;
  border-radius: 6px;
  margin-bottom: 0.6rem;
}

.detalle-titulo {
  font-size: 1.6rem;
  color: #FFFFFF;
  margin-bottom: 1rem;
  padding-right: 5rem;
}

.detalle-datos {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  color: #94A3B8;
  margin-bottom: 1.25rem;
  font-size: 0.95rem;
}

.detalle-datos strong {
  color: #FFFFFF;
}

.detalle-sinopsis h3 {
  font-size: 1.05rem;
  color: #38BDF8;
  margin-bottom: 0.4rem;
}

.detalle-sinopsis p {
  color: #FFFFFF;
  line-height: 1.6;
}

.alerta-compra-exito {
  margin-top: 1rem;
  background-color: rgba(16, 185, 129, 0.15);
  border: 1px solid #10B981;
  color: #6EE7B7;
  padding: 0.65rem 0.95rem;
  border-radius: 8px;
  font-size: 0.9rem;
}

.alerta-compra-error {
  margin-top: 1rem;
  background-color: rgba(239, 68, 68, 0.15);
  border: 1px solid #EF4444;
  color: #FCA5A5;
  padding: 0.65rem 0.95rem;
  border-radius: 8px;
  font-size: 0.9rem;
}

.detalle-acciones {
  margin-top: 1.25rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.boton-favorito-detalle {
  padding: 0.6rem 1.25rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #FFFFFF;
  background-color: #1A1B25;
  border: 1px solid #33364A;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
}

.boton-favorito-detalle:hover {
  border-color: #EF4444;
}

.boton-favorito-detalle.activo {
  background-color: #EF4444;
  border-color: #EF4444;
}

.icono-favorito-detalle {
  font-size: 1.1rem;
}

.boton-comprar {
  padding: 0.6rem 1.25rem;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1A1B25;
  background-color: #10B981;
  border: 1px solid #10B981;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  transition: opacity 0.2s ease;
}

.boton-comprar:hover {
  opacity: 0.9;
}

.estado-adquirido {
  display: inline-flex;
  align-items: center;
  padding: 0.55rem 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: #6EE7B7;
  background-color: rgba(16, 185, 129, 0.15);
  border: 1px solid #10B981;
  border-radius: 8px;
}

.panel-compra {
  margin-top: 1.25rem;
  padding: 1.1rem;
  background-color: #1A1B25;
  border: 1px solid #33364A;
  border-radius: 10px;
}

.panel-compra-titulo {
  font-size: 1rem;
  color: #38BDF8;
  margin-bottom: 0.25rem;
}

.panel-compra-subtitulo {
  font-size: 0.88rem;
  color: #94A3B8;
  margin-bottom: 0.85rem;
}

.opciones-compra {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.opcion-compra {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.9rem;
  background-color: #242634;
  border: 1px solid #33364A;
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.opcion-compra.seleccionada {
  border-color: #38BDF8;
}

.opcion-texto {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.opcion-texto strong {
  color: #FFFFFF;
  font-size: 0.92rem;
}

.opcion-texto span {
  color: #94A3B8;
  font-size: 0.82rem;
}

.opcion-precio {
  font-weight: 700;
  color: #10B981;
  font-size: 0.95rem;
}

.panel-compra-botones {
  margin-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.boton-confirmar-compra {
  padding: 0.65rem 1.2rem;
  font-size: 0.92rem;
  font-weight: 700;
  color: #1A1B25;
  background-color: #10B981;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.boton-confirmar-compra:hover:not(:disabled) {
  opacity: 0.9;
}

.boton-confirmar-compra:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.boton-cancelar-compra {
  padding: 0.65rem 1rem;
  font-size: 0.92rem;
  font-weight: 600;
  color: #94A3B8;
  background-color: transparent;
  border: 1px solid #33364A;
  border-radius: 8px;
  cursor: pointer;
}

.boton-cancelar-compra:hover:not(:disabled) {
  color: #FFFFFF;
  border-color: #94A3B8;
}

@media (max-width: 600px) {
  .detalle-contenido {
    flex-direction: column;
    align-items: center;
  }

  .detalle-imagen {
    width: 170px;
  }

  .detalle-titulo {
    padding-right: 0;
  }
}
</style>
