/* ==========================================================================
   Croc Cookies — interações da página
   Cada bloco é independente: se um elemento não existir, o bloco não roda.
   ========================================================================== */

const WHATSAPP = '5581993109077';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* --------------------------------------------------------------------------
   1. Barra de progresso e navegação "grudada"
   Um único listener de scroll, limitado a um quadro por vez (requestAnimationFrame).
   -------------------------------------------------------------------------- */
const progress = document.querySelector('.progress');
const nav = document.querySelector('[data-nav]');
let scrollTicking = false;

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const ratio = max > 0 ? scrollY / max : 0;

  if (progress) progress.style.transform = `scaleX(${ratio})`;
  if (nav) nav.classList.toggle('is-scrolled', scrollY > 10);

  scrollTicking = false;
}

addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });

onScroll();

/* --------------------------------------------------------------------------
   2. Revelar ao rolar, com escalonamento entre itens que aparecem juntos
   -------------------------------------------------------------------------- */
const revealItems = document.querySelectorAll('.reveal');

function show(item) {
  item.classList.add('is-visible');
  // tira o atraso depois que entrou, para o hover não ficar "lento"
  setTimeout(() => item.style.removeProperty('--delay'), 900);
}

if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, index) => {
        entry.target.style.setProperty('--delay', `${index * 70}ms`);
        show(entry.target);
        observer.unobserve(entry.target);
      });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach(show);
}

/* --------------------------------------------------------------------------
   3. Status da loja (qua a dom, a partir das 14h, horário de Recife)
   -------------------------------------------------------------------------- */
const statusShort = document.querySelector('[data-status]');
const statusLong = document.querySelector('[data-status-long]');

function recifeNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Recife',
    weekday: 'short',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(new Date());

  const get = (type) => parts.find((part) => part.type === type).value;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return { day: days.indexOf(get('weekday')), hour: Number(get('hour')) };
}

function updateStatus() {
  const { day, hour } = recifeNow();
  const openDay = day === 0 || day >= 3; // domingo, ou de quarta a sábado
  const isOpen = openDay && hour >= 14;

  let short;
  let long;

  if (isOpen) {
    short = 'Aberto hoje';
    long = 'Aberto desde as 14h 🩷';
  } else if (openDay) {
    short = 'Abre hoje às 14h';
    long = 'Abre hoje às 14h';
  } else {
    short = 'Abre quarta às 14h';
    long = 'Hoje a loja descansa. Volta quarta, às 14h.';
  }

  if (statusShort) {
    statusShort.textContent = short;
    statusShort.classList.toggle('is-open', isOpen);
  }
  if (statusLong) statusLong.textContent = long;
}

updateStatus();
setInterval(updateStatus, 60_000);

/* --------------------------------------------------------------------------
   4. Monte seu combo: escolha 2 sabores e o link do WhatsApp se atualiza.
   Ao escolher um 3º, o primeiro escolhido sai.
   -------------------------------------------------------------------------- */
const flavorButtons = document.querySelectorAll('[data-flavor]');
const combo = document.querySelector('[data-combo]');

if (flavorButtons.length && combo) {
  const slots = combo.querySelectorAll('[data-slot]');
  const hint = combo.querySelector('[data-combo-hint]');
  const cta = combo.querySelector('[data-combo-cta]');
  const live = combo.querySelector('[data-combo-live]');
  const slotLabels = [...slots].map((slot) => slot.textContent);
  const fallbackHref = cta.href;
  let picked = [];

  function render() {
    flavorButtons.forEach((button) => {
      const position = picked.indexOf(button.dataset.flavor);
      button.setAttribute('aria-pressed', String(position > -1));
      button.querySelector('.flavor-check').textContent = position > -1 ? position + 1 : '';
    });

    slots.forEach((slot, index) => {
      const flavor = picked[index];
      const changed = slot.textContent !== (flavor || slotLabels[index]);

      slot.textContent = flavor || slotLabels[index];
      slot.classList.toggle('is-filled', Boolean(flavor));

      // reinicia a animação "pop" só no slot que mudou
      if (changed && flavor) {
        slot.style.animation = 'none';
        void slot.offsetWidth;
        slot.style.animation = '';
      }
    });

    const remaining = 2 - picked.length;
    hint.textContent = remaining === 0
      ? 'combo pronto!'
      : `falta${remaining > 1 ? 'm' : ''} ${remaining} sabor${remaining > 1 ? 'es' : ''}`;

    if (picked.length) {
      const message = `Oi! Quero o combo de 2 pacotes por R$ 27,90: ${picked.join(' + ')} 🍪`;
      cta.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
    } else {
      cta.href = fallbackHref;
    }

    combo.classList.toggle('is-ready', picked.length === 2);
    live.textContent = picked.length
      ? `Escolhidos: ${picked.join(' e ')}. ${hint.textContent}.`
      : 'Nenhum sabor escolhido.';
  }

  flavorButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const flavor = button.dataset.flavor;

      if (picked.includes(flavor)) {
        picked = picked.filter((item) => item !== flavor);
      } else {
        picked = [...picked, flavor].slice(-2);
      }

      render();
    });
  });

  render();
}

/* --------------------------------------------------------------------------
   5. Inclinação 3D nos cards de sabor (só com mouse, sem movimento reduzido)
   -------------------------------------------------------------------------- */
if (finePointer && !reduceMotion) {
  flavorButtons.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      card.style.setProperty('--rx', `${y * -8}deg`);
      card.style.setProperty('--ry', `${x * 10}deg`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
}

/* --------------------------------------------------------------------------
   6. Parallax leve no hero: gotas de chocolate e nota seguem o mouse
   -------------------------------------------------------------------------- */
const heroVisual = document.querySelector('[data-parallax]');

if (heroVisual && finePointer && !reduceMotion) {
  const layers = heroVisual.querySelectorAll('[data-depth]');

  heroVisual.addEventListener('pointermove', (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    layers.forEach((layer) => {
      const depth = Number(layer.dataset.depth);
      layer.style.setProperty('--px', `${x * depth}px`);
      layer.style.setProperty('--py', `${y * depth}px`);
    });
  });

  heroVisual.addEventListener('pointerleave', () => {
    layers.forEach((layer) => {
      layer.style.removeProperty('--px');
      layer.style.removeProperty('--py');
    });
  });
}
