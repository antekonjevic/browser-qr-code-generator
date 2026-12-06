<script setup>
// Grid of visual choices (shapes, presets). v-model is the selected value.
defineProps({
  options: { type: Array, required: true }, // [{ value, label }]
  modelValue: { type: [String, Number], default: "" },
  name: { type: String, required: true },
});
defineEmits(["update:modelValue"]);
</script>

<template>
  <div class="option-grid" role="radiogroup" :aria-label="name">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      role="radio"
      class="option"
      :class="{ selected: opt.value === modelValue }"
      :aria-checked="opt.value === modelValue"
      :title="opt.label"
      @click="$emit('update:modelValue', opt.value)"
    >
      <slot :option="opt" />
      <span class="option-label">{{ opt.label }}</span>
    </button>
  </div>
</template>
