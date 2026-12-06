<script setup>
import { computed } from "vue";
import { CONTENT_TYPES } from "../lib/payloads.js";
import { state, currentType } from "../state.js";

const values = computed(() => state.values[state.contentType]);
const visibleFields = computed(() => currentType.value.fields.filter((f) => !f.showIf || f.showIf(values.value)));
</script>

<template>
  <section class="card">
    <h2 class="card-title"><span class="step">1</span> Content</h2>

    <div class="type-tabs" role="tablist" aria-label="Content type">
      <button
        v-for="t in CONTENT_TYPES"
        :key="t.id"
        type="button"
        role="tab"
        class="type-tab"
        :class="{ active: t.id === state.contentType }"
        :aria-selected="t.id === state.contentType"
        @click="state.contentType = t.id"
      >
        {{ t.label }}
      </button>
    </div>

    <form class="fields" @submit.prevent>
      <template v-for="f in visibleFields" :key="state.contentType + f.key">
        <label v-if="f.type === 'checkbox'" class="check">
          <input v-model="values[f.key]" type="checkbox" />
          {{ f.label }}
        </label>
        <label v-else class="field" :class="{ half: f.half }">
          <span class="field-label">{{ f.label }}</span>
          <textarea
            v-if="f.type === 'textarea'"
            v-model="values[f.key]"
            :placeholder="f.placeholder"
            rows="3"
          ></textarea>
          <select v-else-if="f.type === 'select'" v-model="values[f.key]">
            <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
          <input
            v-else
            v-model="values[f.key]"
            :type="f.type"
            :placeholder="f.placeholder"
            :step="f.type === 'number' ? 'any' : undefined"
            autocomplete="off"
          />
        </label>
      </template>
    </form>
  </section>
</template>
