// GlobalStyle.ts
import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  :root {
    /* backgrounds — warm espresso brown, not a neutral near-black */
    --bg: #17120d;
    --bg-2: #1e1712;
    --bg-3: #271e16;
    --bg-4: #32271b;

    /* borders */
    --border: #3a2d1f;
    --border-bright: #52402c;

    /* text — warm parchment ink */
    --text: #ece3d4;
    --text-dim: #a89985;
    --text-dimmer: #6f6252;

    /* layout */
    --sidebar-w: 240px;
    --radius: 6px;
    --radius-lg: 10px;

    /* fonts */
    --font-display: "Fraunces", "Playfair Display", serif;
    --font-body: "Inter", sans-serif;
    --font-mono: "JetBrains Mono", monospace;
    --sans: "Inter", system-ui, "Segoe UI", Roboto, sans-serif;

    /* brand + domain colors — brass/gold primary, muted jewel-tone family */
    --color-brand: #c9a227;
    --color-brand-dim: rgba(201, 162, 39, 0.15);

    --color-group-reading: #c17a3e;
    --color-group-backlog: #a8925c;
    --color-group-read: #4f7d5c;
    --color-group-other: #7d6a8c;

    --color-media-novel: #c9a227;
    --color-media-novella: #4f7d5c;
    --color-media-novelette: #7d6a8c;
    --color-media-short_story: #b0562f;
    --color-media-anthology: #3e7d84;
    --color-media-magazine: #a13f3f;
    --color-media-other: #8a7d6b;

    --color-accent: #c17a3e;
    --color-accent-dim: rgba(193, 122, 62, 0.14);
    --color-gold: #d4af37;
    --color-gold-dim: rgba(212, 175, 55, 0.15);
    --color-green: #4f7d5c;
    --color-green-dim: rgba(79, 125, 92, 0.14);
    --color-blue: #5c6f8c;
    --color-blue-dim: rgba(92, 111, 140, 0.14);
    --color-purple: #7d6a8c;
    --color-purple-dim: rgba(125, 106, 140, 0.16);
    --color-red: #a13f3f;
    --color-red-dim: rgba(161, 63, 63, 0.15);
  }

  html, body, #root {
    height: 100%;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    font-size: 20px;
    line-height: 1.65;
    -webkit-font-smoothing: antialiased;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  h1, h2 {
    color: var(--text);
  }
`;
