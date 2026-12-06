<script setup>
import { ref } from "vue";
import { state } from "../state.js";
import { LOGO_PRESETS, readLogoFile } from "../lib/logos.js";

const error = ref("");
const fileInput = ref(null);

function setLogo(src) {
  state.design.logo.src = src;
  error.value = "";
  // A logo hides part of the code; the highest error correction keeps it scannable.
  if (src && state.design.ecl !== "H") state.design.ecl = "H";
}

async function onFile(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    setLogo(await readLogoFile(file));
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <div class="panel-body">
    <div class="logo-grid">
      <button
        type="button"
        class="logo-option"
        :class="{ selected: !state.design.logo.src }"
        title="No logo"
        @click="setLogo('')"
      >
        <span class="no-logo">None</span>
      </button>
      <button
        v-for="p in LOGO_PRESETS"
        :key="p.id"
        type="button"
        class="logo-option"
        :class="{ selected: state.design.logo.src === p.src }"
        :title="p.label"
        @click="setLogo(p.src)"
      >
        <img :src="p.src" :alt="p.label" />
      </button>
      <button
        v-if="state.design.logo.src && !LOGO_PRESETS.some((p) => p.src === state.design.logo.src)"
        type="button"
        class="logo-option selected"
        title="Your image"
      >
        <img :src="state.design.logo.src" alt="Your uploaded logo" />
      </button>
    </div>

    <div class="row">
      <button type="button" class="btn" @click="fileInput.click()">Upload image…</button>
      <input
        ref="fileInput"
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
        hidden
        @change="onFile"
      />
      <span class="hint inline">PNG, JPG, SVG or WEBP. The image never leaves your device.</span>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <template v-if="state.design.logo.src">
      <div class="row">
        <label class="field">
          <span class="field-label">Logo size: {{ Math.round(state.design.logo.size * 100) }}%</span>
          <input v-model.number="state.design.logo.size" type="range" min="0.1" max="0.5" step="0.01" />
        </label>
        <label class="field">
          <span class="field-label">Logo margin: {{ state.design.logo.margin }}</span>
          <input v-model.number="state.design.logo.margin" type="range" min="0" max="20" step="1" />
        </label>
      </div>
      <label class="check">
        <input v-model="state.design.logo.hideBackgroundDots" type="checkbox" />
        Remove the code's dots behind the logo
      </label>
      <p v-if="state.design.ecl === 'H'" class="hint">
        Error correction is <strong>High</strong>, so the code still scans with a logo covering part of it.
      </p>
      <p v-else class="warning">
        With a logo, use <strong>High</strong> error correction (in the preview panel) or the code may not scan.
      </p>
    </template>
  </div>
</template>
