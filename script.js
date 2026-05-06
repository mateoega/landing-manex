/* ================================================================
   MANEX — Landing Page Script
   Chatbot demo, glass hover effect, scroll suave
   ================================================================ */

'use strict';

/* ────────────────────────────────────────────────────────────────
   1. GLASS HOVER EFFECT — highlight especular siguiendo al cursor
   ──────────────────────────────────────────────────────────────── */
(function initGlassEffect() {
  const glassEls = document.querySelectorAll('.glass');

  glassEls.forEach(el => {
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      el.style.setProperty('--mx', x + '%');
      el.style.setProperty('--my', y + '%');
    });

    el.addEventListener('mouseleave', () => {
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '0%');
    });
  });
})();

/* ────────────────────────────────────────────────────────────────
   2. CHATBOT DEMO
   ──────────────────────────────────────────────────────────────── */
(function initChatbot() {
  const messagesContainer = document.getElementById('chat-messages');
  const input             = document.getElementById('chat-input');
  const sendBtn           = document.getElementById('chat-send');

  if (!messagesContainer || !input || !sendBtn) return;

  /* ── Estado ── */
  let isBotTyping  = false;
  let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Intents (con tolerancia a tipeos y sinónimos) ── */
  const intents = [
    {
      id: 'saludo',
      keywords: ['hola', 'buenas', 'buen dia', 'buenos dias', 'buenas tardes', 'buenas noches', 'hey', 'hi', 'que tal', 'holis', 'saludos'],
      reply: '¡Hola! 👋 Soy el asistente de Rotisería La Esquina. ¿Querés ver el menú del día, hacer un pedido, consultar horarios o saber cuánto tarda el delivery?'
    },
    {
      id: 'menu',
      keywords: ['menu', 'menú', 'meni', 'comida', 'carta', 'platos', 'opciones', 'que hay', 'que tienen', 'comer', 'plato del dia', 'especial', 'que hacen', 'recomendas'],
      reply: 'Hoy tenemos: 🍝 Canelones de jamón y queso ($420), 🥩 Milanesa con puré ($380), 🍗 Pollo al horno con papas ($350), 🥗 Ensalada César ($290) y 🍕 Pizza muzzarella ($350). ¿Te tomo el pedido?'
    },
    {
      id: 'pedido',
      keywords: ['pedido', 'pedir', 'quiero', 'dame', 'llevar', 'encargar', 'pido', 'me llevo', 'voy a pedir', 'quiero pedir', 'tomame'],
      reply: '¡Genial! 📝 Decime tu nombre, dirección y qué querés pedir. Lo confirmamos en menos de 2 minutos.'
    },
    {
      id: 'horarios',
      keywords: ['horario', 'horarios', 'abierto', 'abren', 'cierran', 'hora', 'a que hora', 'hasta que hora', 'hasta cuando', 'estan abiertos', 'abris'],
      reply: 'Estamos abiertos de lunes a sábado de 11:30 a 15:00 y de 19:30 a 23:30. Domingos solo al mediodía. 🕐'
    },
    {
      id: 'demora',
      keywords: ['demora', 'demoran', 'tarda', 'tardan', 'tiempo', 'cuanto tarda', 'cuanto demora', 'cuanto tiempo', 'cuanto tarde', 'cuando llega', 'llega', 'esperar', 'rapido', 'rápido'],
      reply: 'El delivery llega en 25–40 min según la zona. Para retirar por el local, lo tenemos listo en 15 min. ⏱️'
    },
    {
      id: 'delivery',
      keywords: ['delivery', 'envio', 'envío', 'mando', 'mandas', 'mandan', 'traen', 'reparto', 'enviar', 'a domicilio', 'domicilio'],
      reply: '¡Sí, hacemos delivery! Pedido mínimo $500, envío gratis a menos de 3 km, $80 más allá. ¿Cuál es tu dirección? 🛵'
    },
    {
      id: 'precio',
      keywords: ['precio', 'precios', 'cuesta', 'cuestan', 'vale', 'valen', 'costo', 'cuanto sale', 'cuanto cuesta', 'cuanto vale', 'cuanto es', 'cuanto salen'],
      reply: 'Canelones $420 · Milanesa con puré $380 · Pollo al horno $350 · Ensalada César $290 · Pizza muzzarella $350. ¿Hacemos el pedido?'
    },
    {
      id: 'direccion',
      keywords: ['direccion', 'dirección', 'donde', 'dónde', 'ubicacion', 'ubicación', 'local', 'queda', 'lugar', 'donde estan', 'donde quedan', 'como llego'],
      reply: 'Estamos en Av. Gorlero 1234, Punta del Este. ¡Te esperamos! 📍'
    },
    {
      id: 'pago',
      keywords: ['pago', 'pagar', 'efectivo', 'tarjeta', 'debito', 'débito', 'credito', 'crédito', 'transferencia', 'mercado pago', 'mercadopago', 'que aceptan', 'como se paga', 'formas de pago', 'medios de pago'],
      reply: 'Aceptamos efectivo, tarjeta de débito/crédito, Mercado Pago y transferencia bancaria. 💳'
    },
    {
      id: 'vegetariano',
      keywords: ['vegetariano', 'vegetariana', 'vegano', 'vegana', 'sin carne', 'sin gluten', 'celiaco', 'celíaco', 'celiaca', 'celíaca', 'vegetales', 'sin tacc', 'apto vegano'],
      reply: 'Tenemos opciones vegetarianas: 🥗 Ensalada César sin pollo ($240), 🍕 Pizza muzzarella ($350) y canelones de espinaca ($420). Para celíacos consultanos antes del pedido. 🌱'
    },
    {
      id: 'reserva',
      keywords: ['reservar', 'reserva', 'reservo', 'mesa', 'mesas', 'reservacion', 'reservación'],
      reply: '¡Por supuesto! Decime día, hora y para cuántas personas, y lo coordinamos. 🪑'
    },
    {
      id: 'humano',
      keywords: ['humano', 'persona', 'hablar', 'llamar', 'dueno', 'dueño', 'encargado', 'real', 'alguien del equipo', 'mozo'],
      reply: 'Te paso con alguien del equipo. Esperá un segundo… 👨‍🍳 (en producción, esto deriva al WhatsApp del dueño)'
    },
    {
      id: 'agradecimiento',
      keywords: ['gracias', 'muchas gracias', 'genial', 'perfecto', 'dale', 'okey', 'buenisimo', 'buenísimo', 'excelente', 'bárbaro', 'barbaro'],
      reply: '¡A vos! Cualquier cosa, escribime de nuevo. 🙌'
    },
    {
      id: 'despedida',
      keywords: ['chau', 'adios', 'adiós', 'nos vemos', 'hasta luego', 'hasta pronto'],
      reply: '¡Chau! Que tengas un gran día. 👋'
    }
  ];

  const fallback = '¡Disculpá! No estoy seguro de eso. Puedo ayudarte con: 🍽️ menú, 📝 pedidos, ⏰ horarios, 🛵 demora del delivery, 💲 precios, 📍 dirección, 💳 formas de pago o 🌱 opciones vegetarianas. ¿Sobre qué querés saber?';

  /* ── Matching tolerante: normalización + Levenshtein ── */
  const DIACRITICS_RE = new RegExp('[\\u0300-\\u036f]', 'g');
  function normalize(text) {
    return text.toLowerCase()
      .normalize('NFD').replace(DIACRITICS_RE, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    let curr = new Array(b.length + 1);
    for (let i = 1; i <= a.length; i++) {
      curr[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      [prev, curr] = [curr, prev];
    }
    return prev[b.length];
  }

  function fuzzyWordScore(word, kw) {
    if (word === kw) return 3;
    if (kw.length >= 5 && word.length >= 5 && (word.includes(kw) || kw.includes(word))) return 2;
    const len = Math.max(word.length, kw.length);
    if (len < 4) return 0;
    if (len <= 5 && word[0] !== kw[0]) return 0;
    const threshold = len <= 5 ? 1 : 2;
    const dist = levenshtein(word, kw);
    if (dist <= threshold) return Math.max(1, 3 - dist);
    return 0;
  }

  function matchIntent(message) {
    const normalized = normalize(message);
    if (!normalized) return null;
    const words = normalized.split(' ').filter(w => w.length > 1);

    let best = null;
    let bestScore = 0;
    for (const intent of intents) {
      let score = 0;
      for (const kwRaw of intent.keywords) {
        const kw = normalize(kwRaw);
        if (kw.includes(' ')) {
          if (normalized.includes(kw)) score += 5;
          continue;
        }
        let bestForKw = 0;
        for (const w of words) {
          const s = fuzzyWordScore(w, kw);
          if (s > bestForKw) bestForKw = s;
        }
        score += bestForKw;
      }
      if (score > bestScore) {
        bestScore = score;
        best = intent;
      }
    }
    return bestScore >= 1 ? best : null;
  }

  /* ── Funciones auxiliares ── */
  function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function createBubble(text, role) {
    const div = document.createElement('div');
    div.className = 'bubble ' + role;
    div.textContent = text;
    return div;
  }

  function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'bubble-typing';
    indicator.id = 'typing-indicator';
    indicator.setAttribute('aria-label', 'El asistente está escribiendo');
    indicator.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
    messagesContainer.appendChild(indicator);
    scrollToBottom();
    return indicator;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
  }

  /* ── Efecto typing carácter a carácter ── */
  function typeMessage(text, bubble) {
    return new Promise(resolve => {
      if (isReducedMotion) {
        bubble.textContent = text;
        resolve();
        return;
      }

      let i = 0;
      const speed = 22; // ms por carácter

      // Click para saltar al texto completo
      const skipTyping = () => {
        i = text.length;
        bubble.textContent = text;
        resolve();
      };
      bubble.addEventListener('click', skipTyping, { once: true });

      function tick() {
        if (i < text.length) {
          bubble.textContent = text.slice(0, i + 1);
          i++;
          scrollToBottom();
          setTimeout(tick, speed);
        } else {
          resolve();
        }
      }
      tick();
    });
  }

  /* ── Obtener respuesta (scripted o webhook) ── */
  async function getReply(message) {
    // Modo real: si hay webhook configurado
    if (typeof window.MANEX_WEBHOOK_URL === 'string' && window.MANEX_WEBHOOK_URL) {
      try {
        const res = await fetch(window.MANEX_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message }),
          signal: AbortSignal.timeout(8000)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (data && typeof data.reply === 'string') return data.reply;
      } catch {
        // Webhook falló — cae al modo scripted
      }
    }

    // Modo scripted: matching tolerante a tipeos y sinónimos
    const intent = matchIntent(message);
    return intent ? intent.reply : fallback;
  }

  /* ── Enviar mensaje del usuario ── */
  async function sendMessage() {
    const text = input.value.trim();
    if (!text || isBotTyping) return;

    // Mostrar burbuja del usuario
    const userBubble = createBubble(text, 'user');
    messagesContainer.appendChild(userBubble);
    input.value = '';
    scrollToBottom();

    // Bloquear input mientras el bot responde
    isBotTyping = true;
    sendBtn.disabled = true;
    input.disabled = true;

    // Delay humano aleatorio para typing indicator
    const typingDelay = isReducedMotion ? 0 : (600 + Math.random() * 400);

    const typingIndicator = showTypingIndicator();
    await new Promise(resolve => setTimeout(resolve, typingDelay));
    removeTypingIndicator();

    // Obtener respuesta
    const replyText = await getReply(text);

    // Mostrar burbuja del bot con efecto typing
    const botBubble = createBubble('', 'bot');
    messagesContainer.appendChild(botBubble);
    scrollToBottom();

    await typeMessage(replyText, botBubble);

    // Desbloquear input
    isBotTyping = false;
    sendBtn.disabled = false;
    input.disabled = false;
    input.focus();
  }

  /* ── Evento de envío ── */
  sendBtn.addEventListener('click', sendMessage);

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  /* ── Mensaje inicial del bot (via IntersectionObserver) ── */
  const demoSection = document.getElementById('demo');
  if (demoSection && 'IntersectionObserver' in window) {
    let initialMessageSent = false;

    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !initialMessageSent) {
        initialMessageSent = true;
        observer.disconnect();

        const delay = isReducedMotion ? 0 : 800;
        setTimeout(async () => {
          isBotTyping = true;
          sendBtn.disabled = true;
          input.disabled = true;

          if (!isReducedMotion) {
            showTypingIndicator();
            await new Promise(resolve => setTimeout(resolve, 900));
            removeTypingIndicator();
          }

          const welcomeText = '¡Hola! 👋 Soy el asistente de Rotisería La Esquina. Probá preguntarme por: 🍽️ menú, 📝 pedidos, ⏰ horarios, 🛵 demora del delivery, 💳 pago u 🌱 opciones vegetarianas.';
          const botBubble = createBubble('', 'bot');
          messagesContainer.appendChild(botBubble);
          scrollToBottom();

          await typeMessage(welcomeText, botBubble);

          isBotTyping = false;
          sendBtn.disabled = false;
          input.disabled = false;
        }, delay);
      }
    }, { threshold: 0.4 });

    observer.observe(demoSection);
  }

})();

/* ────────────────────────────────────────────────────────────────
   3. SMOOTH SCROLL para los links de nav (refuerzo cross-browser)
   ──────────────────────────────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const targetId = link.getAttribute('href').slice(1);
      const target   = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

/* ────────────────────────────────────────────────────────────────
   4. HEADER — añadir sombra al hacer scroll
   ──────────────────────────────────────────────────────────────── */
(function initHeaderShadow() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.style.boxShadow = '0 4px 24px -8px rgba(0,0,0,0.5)';
    } else {
      header.style.boxShadow = 'none';
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
})();
