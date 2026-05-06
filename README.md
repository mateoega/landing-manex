# Landing Page Manex

Landing pública de Manex — Automatización con IA para negocios en Uruguay.
Stack: HTML + CSS + JS plano. Sin framework, sin dependencias externas (salvo Google Fonts).

---

## 1. Qué es esta landing

Una página de una sola pantalla que:
- Presenta la propuesta de valor de Manex
- Muestra los servicios con precios reales
- Incluye un demo interactivo de chatbot (simula el asistente de una rotisería)
- Lleva al visitante a contactar por WhatsApp en un click

Funciona como pieza de venta presencial (abrís en el celular) y como link para enviar por WhatsApp después de una charla.

---

## 2. Cómo abrirla

**Opción A — Sin servidor (la más simple):**
Doble click en `index.html`. Se abre directo en tu navegador por defecto.

**Opción B — Con servidor local (recomendado para ver los efectos glass correctamente):**
```bash
# Si tenés Python instalado:
python -m http.server 8080
# Luego abrí http://localhost:8080

# Si tenés Node.js:
npx serve .
```

> El efecto `backdrop-filter` (vidrio) requiere que la página se sirva sobre HTTPS o localhost. Abriendo el `.html` directo en Chrome puede verse sin blur — en producción (HTTPS) funciona perfecto.

---

## 3. Cómo cambiar el copy

Todo el texto editable está en `index.html`. Buscá las secciones por su comentario HTML:

| Sección | Comentario en el HTML |
|---|---|
| Hero (headline + sub) | `<!-- 1. HERO -->` |
| Cómo funciona | `<!-- 2. CÓMO FUNCIONA -->` |
| Servicios y precios | `<!-- 3. SERVICIOS -->` |
| Demo del chatbot | `<!-- 4. DEMO INTERACTIVO -->` |
| Garantía y pro-bono | `<!-- 5. GARANTÍA + PRO-BONO -->` |
| Cliente ideal | `<!-- 6. CLIENTE IDEAL -->` |
| CTA final | `<!-- 7. CTA FINAL -->` |
| Footer | `<!-- FOOTER -->` |

Para cambiar el headline del hero, buscá el `<h1>` dentro de la sección Hero.
Para cambiar los precios de servicios, buscá las etiquetas `<span class="price">` dentro de `<!-- 3. SERVICIOS -->`.

---

## 4. Cómo cambiar la paleta

Todos los colores están como variables CSS en `styles.css`, al inicio del archivo bajo `:root { ... }`.

```css
:root {
  /* Paleta Aurora Tech — cambiá estos valores */
  --color-indigo:   #6366F1;  /* color primario */
  --color-violet:   #A855F7;  /* color secundario del gradiente */
  --color-magenta:  #EC4899;  /* color terciario del gradiente */
  --color-cyan:     #22D3EE;  /* acento (CTAs, checks, highlights) */
  --color-base:     #0A0A1A;  /* fondo base (casi negro) */
  --color-base-2:   #0F0F24;  /* variante del fondo */

  /* Gradientes (se arman a partir de los colores de arriba) */
  --grad-primary: linear-gradient(135deg, var(--color-indigo), var(--color-violet), var(--color-magenta));
  --grad-text:    linear-gradient(90deg, #A5B4FC, #F0ABFC, #FBCFE8);
}
```

Cambiando `--color-indigo`, `--color-violet`, `--color-magenta` y `--color-cyan` ya cambia toda la identidad visual de la página.

---

## 5. Cómo cambiar los datos de contacto

Hacé una búsqueda global (Ctrl+H en VS Code) en `index.html` y reemplazá:

| Qué buscar | Reemplazar con |
|---|---|
| `+598 93 804 580` | Tu número definitivo (actualmente uno provisorio) |
| `59893804580` | Tu número sin espacios ni `+`, ej: `59891234567` |
| `manex.soporte@gmail.com` | Tu email real (cambiar cuando pases a dominio propio) |
| `@manex.ai` | Tu handle de Instagram real |
| `https://instagram.com/manex.ai` | Tu URL de Instagram real |

El número de WhatsApp aparece en tres lugares:
1. Botón CTA del hero
2. Botón "Quiero ser el primero" en la sección Garantía
3. Botón CTA final
4. Footer

Todos usan el formato `https://wa.me/NUMERO?text=Mensaje`. Cambiá `NUMERO` por el tuyo en todos.

---

## 6. Cómo conectar el chatbot al n8n real

Por defecto, el chatbot usa un árbol de respuestas pre-cargado (modo simulado). Para conectarlo a tu instancia de n8n real:

**Paso 1:** En n8n, creá un workflow con un nodo Webhook que reciba un POST con `{ "message": "..." }` y devuelva `{ "reply": "..." }`.

**Paso 2:** Antes de la etiqueta `<script src="script.js"></script>` en `index.html`, agregá:

```html
<script>
  window.MANEX_WEBHOOK_URL = 'https://tu-instancia.n8n.cloud/webhook/TU-WEBHOOK-ID';
</script>
<script src="script.js"></script>
```

**Formato esperado:**

Request (lo que manda la landing):
```json
{ "message": "hola, qué hay de menú hoy?" }
```

Response (lo que debe devolver tu n8n):
```json
{ "reply": "Hola! Hoy tenemos..." }
```

Si el webhook falla o no responde en 8 segundos, el chatbot vuelve automáticamente al modo simulado (sin que el visitante lo note).

**Nota:** El webhook de n8n debe tener CORS habilitado para el dominio de tu landing. En la configuración del nodo Webhook en n8n, habilitá "Allow all origins" o especificá tu dominio.

---

## 7. Cómo deployar

**Opción A — Vercel (recomendado, gratis):**
1. Creá cuenta en vercel.com
2. Arrastrá la carpeta `landing-manex` al dashboard de Vercel
3. Listo — te da un URL tipo `landing-manex.vercel.app`

**Opción B — Netlify (también gratis):**
1. Creá cuenta en netlify.com
2. Arrastrá la carpeta `landing-manex` al área de deploy
3. Configurá el dominio personalizado si querés

**Opción C — Hostinger (si ya tenés hosting):**
1. Accedé al panel de Hostinger
2. Abrí el File Manager
3. Subí los 3 archivos (`index.html`, `styles.css`, `script.js`) a la carpeta `public_html`

**Opción D — GitHub Pages (gratis, necesitás saber algo de git):**
1. Creá un repositorio público en GitHub
2. Subí los archivos
3. En Settings > Pages, activá desde la rama `main`
4. URL queda tipo `tuusuario.github.io/landing-manex`

---

## Estructura de archivos

```
landing-manex/
├── index.html     Estructura HTML completa
├── styles.css     Estilos con variables CSS y efectos glass
├── script.js      Lógica del chatbot, hover effect, scroll
└── README.md      Este archivo
```

---

Manex · 2026 · Punta del Este, Uruguay
