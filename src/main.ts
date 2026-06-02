import "./styles.css";

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
  app.innerHTML = `
    <main class="app-shell">
      <section class="intro">
        <p class="eyebrow">JSON Snap</p>
        <h1>Format JSON without leaving your browser.</h1>
        <p class="lede">A local-first scratchpad for formatting, minifying, and comparing JSON.</p>
      </section>
    </main>
  `;
}

