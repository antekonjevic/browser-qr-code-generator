<script setup>
import ContentEditor from "./components/ContentEditor.vue";
import ColorEditor from "./components/ColorEditor.vue";
import LogoEditor from "./components/LogoEditor.vue";
import ShapeEditor from "./components/ShapeEditor.vue";
import TemplateManager from "./components/TemplateManager.vue";
import PreviewPanel from "./components/PreviewPanel.vue";

// Set this to your repository URL to show a GitHub link in the header and footer.
const REPO_URL = "https://github.com/antekonjevic/browser-qr-code-generator";
// Sister project, linked from the footer.
const TOOLBOX_URL = "https://toolbox.konjevicante.com";
const logoUrl = import.meta.env.BASE_URL + "favicon.svg";
</script>

<template>
  <header class="site-header">
    <div class="wrap header-inner">
      <div class="brand">
        <img :src="logoUrl" alt="" width="32" height="32" />
        <div>
          <h1>QR Code Generator</h1>
          <p>Free and open source. Runs entirely in your browser.</p>
        </div>
      </div>
      <a v-if="REPO_URL" class="btn ghost" :href="REPO_URL" target="_blank" rel="noopener">Source on GitHub</a>
    </div>
  </header>

  <div class="wrap">
    <aside class="privacy" aria-label="Privacy">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4zm-1 15-4-4 1.4-1.4L11 13.2l5.6-5.6L18 9l-7 7z"
        />
      </svg>
      <div>
        <strong>Nothing leaves your device.</strong>
        Your codes are generated in your browser. There is no server, no account and no tracking. Nothing you type or
        upload is sent or stored anywhere. The content is written directly into the QR image, so your downloaded codes
        work forever. That also means they can't be edited or tracked after you download them.
      </div>
    </aside>
  </div>

  <main class="wrap layout">
    <div class="editor">
      <ContentEditor />

      <section class="card">
        <h2 class="card-title"><span class="step">2</span> Customize <span class="optional">optional</span></h2>
        <details class="panel" open>
          <summary>Colors</summary>
          <ColorEditor />
        </details>
        <details class="panel">
          <summary>Logo</summary>
          <LogoEditor />
        </details>
        <details class="panel">
          <summary>Shapes</summary>
          <ShapeEditor />
        </details>
        <details class="panel">
          <summary>Templates</summary>
          <TemplateManager />
        </details>
      </section>
    </div>

    <div class="preview">
      <h2 class="card-title preview-title"><span class="step">3</span> Download</h2>
      <PreviewPanel />
    </div>
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <p>
        Open source under the MIT License<template v-if="REPO_URL">
          · <a :href="REPO_URL" target="_blank" rel="noopener">GitHub</a></template
        >. Built with
        <a href="https://github.com/kozakdenys/qr-code-styling" target="_blank" rel="noopener">qr-code-styling</a>,
        <a href="https://github.com/parallax/jsPDF" target="_blank" rel="noopener">jsPDF</a> and
        <a href="https://vuejs.org" target="_blank" rel="noopener">Vue</a> (all MIT).
      </p>
      <p>
        More free tools that run in your browser:
        <a :href="TOOLBOX_URL" target="_blank" rel="noopener">Toolbox</a>.
      </p>
      <p class="small">“QR Code” is a registered trademark of DENSO WAVE INCORPORATED.</p>
    </div>
  </footer>
</template>
