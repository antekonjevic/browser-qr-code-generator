<script setup>
import { state } from "../state.js";
import { BODY_SHAPES, EYE_FRAME_SHAPES, EYE_BALL_SHAPES } from "../lib/qrOptions.js";
import OptionGrid from "./OptionGrid.vue";
import QrThumb from "./QrThumb.vue";

// A fixed version-1 sample keeps every thumbnail the same scale.
const ink = "#1f2937";
const base = {
  data: "HELLO",
  margin: 0,
  qrOptions: { typeNumber: 1, errorCorrectionLevel: "L" },
  backgroundOptions: { color: "transparent" },
};

const bodyThumb = (type) => ({
  ...base,
  dotsOptions: { type, color: ink },
  cornersSquareOptions: { type: "square", color: ink },
  cornersDotOptions: { type: "square", color: ink },
});
const frameThumb = (type) => ({
  ...base,
  dotsOptions: { type: "square", color: "#d1d5db" },
  cornersSquareOptions: { type, color: ink },
  cornersDotOptions: { type: "square", color: ink },
});
const isRisky = (list, value) => list.some((o) => o.value === value && o.risky);

const ballThumb = (type) => ({
  ...base,
  dotsOptions: { type: "square", color: "#d1d5db" },
  cornersSquareOptions: { type: "square", color: "#9ca3af" },
  cornersDotOptions: { type, color: ink },
});
</script>

<template>
  <div class="panel-body">
    <h3 class="sub">Body shape</h3>
    <OptionGrid v-slot="{ option }" v-model="state.design.body.shape" :options="BODY_SHAPES" name="Body shape">
      <QrThumb :options="bodyThumb(option.value)" :size="48" zoom="body" />
    </OptionGrid>

    <h3 class="sub">Eye frame shape</h3>
    <OptionGrid
      v-slot="{ option }"
      v-model="state.design.eyes.frameShape"
      :options="EYE_FRAME_SHAPES"
      name="Eye frame shape"
    >
      <QrThumb :options="frameThumb(option.value)" :size="44" zoom="eye" />
    </OptionGrid>

    <h3 class="sub">Eye ball shape</h3>
    <OptionGrid
      v-slot="{ option }"
      v-model="state.design.eyes.ballShape"
      :options="EYE_BALL_SHAPES"
      name="Eye ball shape"
    >
      <QrThumb :options="ballThumb(option.value)" :size="44" zoom="eye" />
    </OptionGrid>
    <p v-if="isRisky(EYE_FRAME_SHAPES, state.design.eyes.frameShape)" class="warning">
      Dotted eye frames are harder for some scanners to recognize. Test with a few phones before printing.
    </p>
  </div>
</template>
