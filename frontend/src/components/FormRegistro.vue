<script setup>
import { ref } from 'vue'

defineProps({
  error: {
    type: String,
    default: ''
  },
  cargando: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['registrar', 'cambiar-vista'])

const nombre = ref('')
const correo = ref('')
const contrasena = ref('')

function enviarFormulario() {
  emit('registrar', {
    nombre: nombre.value.trim(),
    correo: correo.value.trim(),
    contrasena: contrasena.value
  })
}
</script>

<template>
  <section class="contenedor-auth">
    <div class="tarjeta-auth">
      <h2 class="titulo-auth">Crear cuenta</h2>
      <p class="subtitulo-auth">
        Regístrate en Cinéverso para guardar tus películas y series favoritas.
      </p>

      <p v-if="error" class="alerta-error">{{ error }}</p>

      <form class="formulario-auth" @submit.prevent="enviarFormulario">
        <div class="campo-grupo">
          <label for="registro-nombre" class="etiqueta-campo">Nombre</label>
          <input
            id="registro-nombre"
            v-model="nombre"
            type="text"
            class="entrada-campo"
            placeholder="Tu nombre"
            required
            minlength="2"
            maxlength="100"
          />
        </div>

        <div class="campo-grupo">
          <label for="registro-correo" class="etiqueta-campo">Correo electrónico</label>
          <input
            id="registro-correo"
            v-model="correo"
            type="email"
            class="entrada-campo"
            placeholder="correo@ejemplo.com"
            required
            maxlength="150"
          />
        </div>

        <div class="campo-grupo">
          <label for="registro-contrasena" class="etiqueta-campo">Contraseña</label>
          <input
            id="registro-contrasena"
            v-model="contrasena"
            type="password"
            class="entrada-campo"
            placeholder="Mínimo 6 caracteres"
            required
            minlength="6"
          />
        </div>

        <button type="submit" class="boton-enviar" :disabled="cargando">
          {{ cargando ? 'Registrando...' : 'Registrarse' }}
        </button>
      </form>

      <p class="texto-cambio">
        ¿Ya tienes una cuenta?
        <button
          type="button"
          class="enlace-cambio"
          @click="emit('cambiar-vista', 'login')"
        >
          Inicia sesión aquí
        </button>
      </p>
    </div>
  </section>
</template>

<style scoped>
.contenedor-auth {
  display: flex;
  justify-content: center;
  padding: 1.5rem 0;
}

.tarjeta-auth {
  width: 100%;
  max-width: 440px;
  background-color: #242634;
  border: 1px solid #33364A;
  border-radius: 12px;
  padding: 2rem;
}

.titulo-auth {
  font-size: 1.6rem;
  font-weight: 700;
  color: #38BDF8;
  margin-bottom: 0.4rem;
}

.subtitulo-auth {
  color: #94A3B8;
  font-size: 0.95rem;
  margin-bottom: 1.5rem;
}

.alerta-error {
  background-color: rgba(239, 68, 68, 0.15);
  border: 1px solid #EF4444;
  color: #FCA5A5;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  margin-bottom: 1.25rem;
}

.formulario-auth {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.campo-grupo {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.etiqueta-campo {
  font-size: 0.9rem;
  font-weight: 600;
  color: #FFFFFF;
}

.entrada-campo {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 0.95rem;
  color: #FFFFFF;
  background-color: #1A1B25;
  border: 2px solid #33364A;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s ease;
}

.entrada-campo::placeholder {
  color: #64748B;
}

.entrada-campo:focus {
  border-color: #38BDF8;
}

.boton-enviar {
  margin-top: 0.5rem;
  padding: 0.8rem 1.25rem;
  font-size: 1rem;
  font-weight: 700;
  color: #1A1B25;
  background-color: #38BDF8;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.boton-enviar:hover:not(:disabled) {
  opacity: 0.9;
}

.boton-enviar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.texto-cambio {
  margin-top: 1.5rem;
  text-align: center;
  color: #94A3B8;
  font-size: 0.9rem;
}

.enlace-cambio {
  background: none;
  border: none;
  color: #38BDF8;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 0;
  margin-left: 0.25rem;
}

.enlace-cambio:hover {
  text-decoration: underline;
}
</style>
