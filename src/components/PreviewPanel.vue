<script setup>
import { ref, watch, onMounted } from "vue";
import QRCodeStyling from "qr-code-styling";
import { state, currentData } from "../state.js";
import { buildQrOptions } from "../lib/qrOptions.js";
import { downloadQR, FORMATS } from "../lib/exporter.js";

const box = ref(null);
const error = ref("");
const busy = ref("");
const PREVIEW_SIZE = 300;

const ECL_OPTIONS = [
  { value: "L", label: "Low (7%)" },
  { value: "M", label: "Medium (15%)" },
  { value: "Q", label: "Quartile (25%)" },
  { value: "H", label: "High (30%)" },
];

function render() {
  if (!box.value) return;
  box.value.innerHTML = "";
  const data = currentData.value;
  if (!data) {
    error.value = "Fill in the content fields to generate your code.";
    return;
  }
  try {
    new QRCodeStyling(buildQrOptions(data, state.design, PREVIEW_SIZE, "svg")).append(box.value);
    error.value = "";
  } catch (e) {
    const msg = String(e?.message || e);
    error.value = /overflow/i.test(msg)
      ? "Too much content for one QR code. Shorten it or lower the error correction level."
      : `Could not generate the code: ${msg}`;
  }
}

let timer;
watch(
  [currentData, () => state.design],
  () => {
    clearTimeout(timer);
    timer = setTimeout(render, 60);
  },
  { deep: true },
);
onMounted(render);

async function download(format) {
  if (!currentData.value || error.value) return;
  busy.value = format;
  try {
    await downloadQR({
      data: currentData.value,
      design: state.design,
      size: state.exportSize,
      format,
      filename: `qr-${state.contentType}`,
    });
  } catch (e) {
    error.value = `Download failed: ${e?.message || e}`;
  } finally {
    busy.value = "";
  }
}
</script>

<template>
  <section class="card preview-card">
    <div class="qr-stage" :class="{ checker: state.design.background.transparent }">
      <div ref="box" class="qr-box" :class="{ empty: !!error }" role="img" aria-label="QR code preview"></div>
      <p v-if="error" class="stage-message">{{ error }}</p>
    </div>

    <label class="field">
      <span class="field-label">Error correction</span>
      <select v-model="state.design.ecl">
        <option v-for="o in ECL_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
    </label>
    <p class="hint">Higher levels survive damage and logos better but make the code denser.</p>

    <div class="row">
      <label class="field">
        <span class="field-label">Image size: {{ state.exportSize }} × {{ state.exportSize }} px</span>
        <input v-model.number="state.exportSize" type="range" min="200" max="4000" step="50" />
      </label>
    </div>
    <div class="row">
      <label class="field">
        <span class="field-label">Quiet zone (border): {{ state.design.margin }}%</span>
        <input v-model.number="state.design.margin" type="range" min="0" max="15" step="1" />
      </label>
    </div>

    <div class="downloads">
      <button
        v-for="(f, i) in FORMATS"
        :key="f.value"
        type="button"
        class="btn"
        :class="{ primary: i === 0, ghost: i > 2 }"
        :disabled="!!error || !!busy"
        :title="f.note"
        @click="download(f.value)"
      >
        {{ busy === f.value ? "Preparing…" : `Download ${f.label}` }}
      </button>
    </div>
    <p class="hint">Always test-scan your code with a phone before printing it.</p>
  </section>
</template>
