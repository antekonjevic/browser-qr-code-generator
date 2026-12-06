<script setup>
import { state } from "../state.js";
import ColorField from "./ColorField.vue";
</script>

<template>
  <div class="panel-body">
    <fieldset class="group">
      <legend>Foreground</legend>
      <div class="segmented" role="radiogroup" aria-label="Foreground color mode">
        <button
          type="button"
          :class="{ active: state.design.body.mode === 'solid' }"
          @click="state.design.body.mode = 'solid'"
        >
          Single color
        </button>
        <button
          type="button"
          :class="{ active: state.design.body.mode === 'gradient' }"
          @click="state.design.body.mode = 'gradient'"
        >
          Gradient
        </button>
      </div>

      <div v-if="state.design.body.mode === 'solid'" class="row">
        <ColorField v-model="state.design.body.color" label="Color" />
      </div>
      <template v-else>
        <div class="row">
          <ColorField v-model="state.design.body.color1" label="Start" />
          <ColorField v-model="state.design.body.color2" label="End" />
        </div>
        <div class="row">
          <label class="field">
            <span class="field-label">Gradient type</span>
            <select v-model="state.design.body.gradientType">
              <option value="linear">Linear</option>
              <option value="radial">Radial</option>
            </select>
          </label>
          <label v-if="state.design.body.gradientType === 'linear'" class="field">
            <span class="field-label">Angle: {{ state.design.body.rotation }}°</span>
            <input v-model.number="state.design.body.rotation" type="range" min="0" max="360" step="5" />
          </label>
        </div>
      </template>
    </fieldset>

    <fieldset class="group">
      <legend>Eyes</legend>
      <label class="check">
        <input v-model="state.design.eyes.customColor" type="checkbox" />
        Custom eye colors
      </label>
      <div v-if="state.design.eyes.customColor" class="row">
        <ColorField v-model="state.design.eyes.frameColor" label="Eye frame" />
        <ColorField v-model="state.design.eyes.ballColor" label="Eye ball" />
      </div>
    </fieldset>

    <fieldset class="group">
      <legend>Background</legend>
      <div class="row">
        <ColorField v-if="!state.design.background.transparent" v-model="state.design.background.color" label="Color" />
        <label class="check">
          <input v-model="state.design.background.transparent" type="checkbox" />
          Transparent
        </label>
      </div>
    </fieldset>

    <p class="hint">
      Keep strong contrast with a dark foreground on a light background. Low-contrast or inverted codes may not scan.
    </p>
  </div>
</template>
