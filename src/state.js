import { reactive, computed } from "vue";
import { CONTENT_TYPES, defaultValues } from "./lib/payloads.js";
import { defaultDesign } from "./lib/qrOptions.js";

// In-memory only: nothing here is persisted or sent anywhere.
export const state = reactive({
  contentType: "url",
  values: defaultValues(),
  design: defaultDesign(),
  exportSize: 1000,
});

export const currentType = computed(() => CONTENT_TYPES.find((t) => t.id === state.contentType));
export const currentData = computed(() => currentType.value.build(state.values[state.contentType]));

export function applyDesign(design) {
  state.design = JSON.parse(JSON.stringify(design));
}
