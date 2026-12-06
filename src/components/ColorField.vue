<script setup>
// Color picker paired with a hex text input.
const props = defineProps({ modelValue: { type: String, required: true }, label: { type: String, required: true } });
const emit = defineEmits(["update:modelValue"]);

function onText(e) {
  let v = e.target.value.trim();
  if (!v.startsWith("#")) v = "#" + v;
  if (/^#[0-9a-f]{6}$/i.test(v)) emit("update:modelValue", v.toLowerCase());
  else if (/^#[0-9a-f]{3}$/i.test(v))
    emit("update:modelValue", ("#" + [...v.slice(1)].map((c) => c + c).join("")).toLowerCase());
}
</script>

<template>
  <label class="field color-field">
    <span class="field-label">{{ label }}</span>
    <span class="color-input">
      <input
        type="color"
        :value="props.modelValue"
        :aria-label="label + ' picker'"
        @input="emit('update:modelValue', $event.target.value)"
      />
      <input
        type="text"
        :value="props.modelValue"
        spellcheck="false"
        maxlength="7"
        :aria-label="label + ' hex'"
        @change="onText"
      />
    </span>
  </label>
</template>
