<script setup>
// Small rendered QR used for shape pickers and template cards.
import { ref, watch, onMounted } from "vue";
import QRCodeStyling from "qr-code-styling";

const props = defineProps({
  options: { type: Object, required: true },
  size: { type: Number, default: 56 },
  // Zoom: "eye" shows the top-left finder pattern, "body" a patch of data modules.
  zoom: { type: String, default: "" },
});

const el = ref(null);

function draw() {
  if (!el.value) return;
  el.value.innerHTML = "";
  // Thumbnails use a version-1 code (21 modules). "eye" shows ~8.5 modules from
  // the corner; "body" shows 9 modules starting at module 7, clear of the eyes.
  const shown = props.zoom === "eye" ? 8.5 : props.zoom === "body" ? 9 : 21;
  const renderSize = Math.round((props.size * 21) / shown);
  const inner = document.createElement("div");
  if (props.zoom === "body") inner.style.margin = `-${(renderSize * 7) / 21}px 0 0 -${(renderSize * 7) / 21}px`;
  el.value.appendChild(inner);
  new QRCodeStyling({ ...props.options, type: "svg", width: renderSize, height: renderSize }).append(inner);
}

onMounted(draw);
watch(() => props.options, draw, { deep: true });
</script>

<template>
  <div ref="el" class="qr-thumb" :style="{ width: size + 'px', height: size + 'px' }" aria-hidden="true"></div>
</template>
