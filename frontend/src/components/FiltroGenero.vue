<script setup>
defineProps({
  generos: {
    type: Array,
    default: () => []
  },
  generoActual: {
    type: String,
    default: 'Todos'
  }
})

const emit = defineEmits(['cambiar-genero'])
</script>

<template>
  <div class="filtro-genero">
    <label for="selector-genero" class="etiqueta-genero">Género:</label>
    <select
      id="selector-genero"
      class="selector-genero"
      :value="generoActual"
      @change="emit('cambiar-genero', $event.target.value)"
    >
      <option value="Todos">Todos los géneros</option>
      <option
        v-for="genero in generos"
        :key="genero.id"
        :value="genero.nombre"
      >
        {{ genero.nombre }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.filtro-genero {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: 2rem;
}

.etiqueta-genero {
  font-size: 0.95rem;
  font-weight: 600;
  color: #94A3B8;
}

.selector-genero {
  padding: 0.6rem 1rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #FFFFFF;
  background-color: #242634;
  border: 2px solid #33364A;
  border-radius: 8px;
  outline: none;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.selector-genero:hover,
.selector-genero:focus {
  border-color: #38BDF8;
}
</style>
