<script setup>
import { ref } from "vue";
import { state, applyDesign } from "../state.js";
import { buildQrOptions, defaultDesign } from "../lib/qrOptions.js";
import {
  BUILT_IN_TEMPLATES,
  loadSavedTemplates,
  saveTemplate,
  deleteTemplate,
  exportTemplateFile,
  importTemplateFile,
} from "../lib/templates.js";
import QrThumb from "./QrThumb.vue";

const saved = ref(loadSavedTemplates());
const newName = ref("");
const message = ref("");
const error = ref("");
const importInput = ref(null);

const thumb = (design) => buildQrOptions("https://example.com", design, 72, "svg");

function flash(text) {
  message.value = text;
  error.value = "";
  setTimeout(() => (message.value === text ? (message.value = "") : null), 2500);
}

function onSave() {
  try {
    saved.value = saveTemplate(saved.value, newName.value, state.design);
    newName.value = "";
    flash("Template saved in this browser.");
  } catch (e) {
    error.value = e.message;
  }
}

function onDelete(t) {
  if (!confirm(`Delete template “${t.name}”?`)) return;
  saved.value = deleteTemplate(saved.value, t.id);
}

async function onImport(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    const { name, design } = await importTemplateFile(file);
    applyDesign(design);
    flash(`Applied “${name}”. Save it to keep it in this browser.`);
    newName.value = name;
  } catch (err) {
    error.value = err.message;
  }
}

function onReset() {
  applyDesign(defaultDesign());
  flash("Design reset to defaults.");
}
</script>

<template>
  <div class="panel-body">
    <h3 class="sub">Starter designs</h3>
    <div class="template-grid">
      <button
        v-for="t in BUILT_IN_TEMPLATES"
        :key="t.id"
        type="button"
        class="template-card"
        @click="applyDesign(t.design)"
      >
        <QrThumb :options="thumb(t.design)" :size="72" />
        <span>{{ t.name }}</span>
      </button>
    </div>

    <h3 class="sub">Your templates</h3>
    <p class="hint">
      Saved only in this browser (local storage). Clearing site data removes them. Export a file to back one up or share
      it.
    </p>
    <div v-if="saved.length" class="template-grid">
      <div v-for="t in saved" :key="t.id" class="template-card saved">
        <button type="button" class="template-apply" :title="`Apply ${t.name}`" @click="applyDesign(t.design)">
          <QrThumb :options="thumb(t.design)" :size="72" />
          <span>{{ t.name }}</span>
        </button>
        <div class="template-actions">
          <button type="button" class="link" @click="exportTemplateFile(t.name, t.design)">Export</button>
          <button type="button" class="link danger" @click="onDelete(t)">Delete</button>
        </div>
      </div>
    </div>

    <form class="row" @submit.prevent="onSave">
      <label class="field">
        <span class="field-label">Save current design as</span>
        <input v-model="newName" type="text" placeholder="My template" maxlength="40" />
      </label>
      <button type="submit" class="btn">Save</button>
    </form>

    <div class="row">
      <button type="button" class="btn ghost" @click="exportTemplateFile(newName || 'qr-design', state.design)">
        Export current design
      </button>
      <button type="button" class="btn ghost" @click="importInput.click()">Import design file…</button>
      <input ref="importInput" type="file" accept="application/json,.json" hidden @change="onImport" />
      <button type="button" class="btn ghost" @click="onReset">Reset design</button>
    </div>
    <p v-if="message" class="success" role="status">{{ message }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </div>
</template>
