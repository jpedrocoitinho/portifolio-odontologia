/* Sempre inicia a experiência no topo após recarregar a página */
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
window.addEventListener('load', () => {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}, { once: true });

const menuButton = document.querySelector('.botao-menu');
const menu = document.querySelector('.navegacao-principal');
const cabecalho = document.querySelector('.cabecalho-site');

function atualizarCabecalho() {
  cabecalho?.classList.toggle('rolado', window.scrollY > 12);
}

window.addEventListener('scroll', atualizarCabecalho, { passive: true });
atualizarCabecalho();

const botaoRota = document.querySelector('.botao-rota');
botaoRota?.addEventListener('click', () => {
  const url = botaoRota.dataset.url;
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
});

const cartoesTratamento = [...document.querySelectorAll('.cartao-tratamento')];

function alternarTratamento(cartaoSelecionado) {
  const estavaAberto = cartaoSelecionado.classList.contains('ativo-tratamento');
  cartoesTratamento.forEach((cartao) => {
    cartao.classList.remove('ativo-tratamento');
    cartao.setAttribute('aria-expanded', 'false');
  });

  if (!estavaAberto) {
    cartaoSelecionado.classList.add('ativo-tratamento');
    cartaoSelecionado.setAttribute('aria-expanded', 'true');
  }
}

cartoesTratamento.forEach((cartao) => {
  cartao.setAttribute('role', 'button');
  cartao.setAttribute('aria-expanded', 'false');
  cartao.addEventListener('click', () => alternarTratamento(cartao));
  cartao.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      alternarTratamento(cartao);
    }
  });
});
  
menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Abrir menu' : 'Fechar menu');
  menuButton.classList.toggle('open');
  menu.classList.toggle('open');
});

menu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Abrir menu');
    menuButton?.classList.remove('open');
    menu.classList.remove('open');
  });
});

const gallery = document.querySelector('.galeria-trilha');
const galleryCards = [...document.querySelectorAll('.cartao-galeria')];
const previousButton = document.querySelector('.galeria-anterior');
const nextButton = document.querySelector('.galeria-proxima');
const progress = document.querySelector('.galeria-progresso span');
const counter = document.querySelector('.galeria-contador span');
let isDragging = false;
let dragStartX = 0;
let initialScroll = 0;
let dragLastX = 0;
let dragLastTime = 0;
let touchVelocity = 0;
let touchAnimationFrame;
let autoplay;
let wheelEndTimer;
let wheelVelocity = 0;
let wheelAnimationFrame;

function cardStep() {
  const card = galleryCards[0];
  if (!card) return 320;
  return card.getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).gap || 0);
}

function updateGallery() {
  const maxScroll = gallery.scrollWidth - gallery.clientWidth;
  const ratio = maxScroll > 0 ? gallery.scrollLeft / maxScroll : 0;
  const nearestCard = galleryCards.reduce((nearest, card, index) => {
    return Math.abs(card.offsetLeft - gallery.scrollLeft - gallery.offsetLeft) < nearest.distance
      ? { index, distance: Math.abs(card.offsetLeft - gallery.scrollLeft - gallery.offsetLeft) }
      : nearest;
  }, { index: 0, distance: Infinity });

  const minimumProgress = 1 / galleryCards.length;
  progress.style.transform = `scaleX(${Math.max(minimumProgress, ratio)})`;
  counter.textContent = String(nearestCard.index + 1).padStart(2, '0');
  previousButton.disabled = gallery.scrollLeft <= 2;
  nextButton.disabled = gallery.scrollLeft >= maxScroll - 2;
}

function moveGallery(direction) {
  gallery.scrollBy({ left: cardStep() * direction, behavior: 'smooth' });
}

function stopAutoplay() { clearInterval(autoplay); }
function startAutoplay() {
  stopAutoplay();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  autoplay = setInterval(() => {
    const atEnd = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 4;
    gallery.scrollTo({ left: atEnd ? 0 : gallery.scrollLeft + cardStep(), behavior: 'smooth' });
  }, 4500);
}

previousButton?.addEventListener('click', () => moveGallery(-1));
nextButton?.addEventListener('click', () => moveGallery(1));
gallery?.addEventListener('scroll', updateGallery, { passive: true });
gallery?.addEventListener('wheel', (event) => {
  const movement = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (Math.abs(movement) < 1) return;

  const maxScroll = gallery.scrollWidth - gallery.clientWidth;
  const movingForward = movement > 0;
  const canMove = movingForward ? gallery.scrollLeft < maxScroll - 2 : gallery.scrollLeft > 2;
  if (!canMove) return;

  event.preventDefault();
  stopAutoplay();
  gallery.classList.add('rolagem-ativa');
  wheelVelocity += movement * 0.34;
  wheelVelocity = Math.max(-42, Math.min(42, wheelVelocity));

  if (!wheelAnimationFrame) {
    const glide = () => {
      gallery.scrollLeft += wheelVelocity;
      wheelVelocity *= 0.9;

      const reachedStart = gallery.scrollLeft <= 0 && wheelVelocity < 0;
      const reachedEnd = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 1 && wheelVelocity > 0;
      if (reachedStart || reachedEnd) wheelVelocity = 0;

      if (Math.abs(wheelVelocity) > 0.18) {
        wheelAnimationFrame = requestAnimationFrame(glide);
      } else {
        wheelVelocity = 0;
        wheelAnimationFrame = null;
      }
    };
    wheelAnimationFrame = requestAnimationFrame(glide);
  }

  window.clearTimeout(wheelEndTimer);
  wheelEndTimer = window.setTimeout(() => {
    const waitForGlide = () => {
      if (wheelAnimationFrame) {
        requestAnimationFrame(waitForGlide);
        return;
      }
      gallery.classList.remove('rolagem-ativa');
      startAutoplay();
    };
    waitForGlide();
  }, 90);
}, { passive: false });
gallery?.addEventListener('mouseenter', stopAutoplay);
gallery?.addEventListener('mouseleave', () => { if (!isDragging) startAutoplay(); });
gallery?.addEventListener('focusin', stopAutoplay);
gallery?.addEventListener('focusout', startAutoplay);

gallery?.addEventListener('pointerdown', (event) => {
  isDragging = true;
  dragStartX = event.clientX;
  dragLastX = event.clientX;
  dragLastTime = performance.now();
  touchVelocity = 0;
  initialScroll = gallery.scrollLeft;
  if (touchAnimationFrame) {
    cancelAnimationFrame(touchAnimationFrame);
    touchAnimationFrame = null;
  }
  gallery.classList.add('arrastando');
  gallery.setPointerCapture(event.pointerId);
  stopAutoplay();
});

gallery?.addEventListener('pointermove', (event) => {
  if (!isDragging) return;
  const now = performance.now();
  const elapsed = Math.max(1, now - dragLastTime);
  const instantVelocity = -(event.clientX - dragLastX) / elapsed * 16;
  touchVelocity = touchVelocity * 0.55 + instantVelocity * 0.45;
  dragLastX = event.clientX;
  dragLastTime = now;
  gallery.scrollLeft = initialScroll - (event.clientX - dragStartX) * 1.25;
});

function finishDrag() {
  if (!isDragging) return;
  isDragging = false;
  gallery.classList.remove('arrastando');
  gallery.classList.add('rolagem-ativa');

  const glideTouch = () => {
    gallery.scrollLeft += touchVelocity;
    touchVelocity *= 0.94;

    const reachedStart = gallery.scrollLeft <= 0 && touchVelocity < 0;
    const reachedEnd = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 1 && touchVelocity > 0;
    if (reachedStart || reachedEnd) touchVelocity = 0;

    if (Math.abs(touchVelocity) > 0.15) {
      touchAnimationFrame = requestAnimationFrame(glideTouch);
    } else {
      touchVelocity = 0;
      touchAnimationFrame = null;
      gallery.classList.remove('rolagem-ativa');
      startAutoplay();
    }
  };

  if (Math.abs(touchVelocity) > 0.3) {
    touchAnimationFrame = requestAnimationFrame(glideTouch);
  } else {
    gallery.classList.remove('rolagem-ativa');
    startAutoplay();
  }
}

gallery?.addEventListener('pointerup', finishDrag);
gallery?.addEventListener('pointercancel', finishDrag);
gallery?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') moveGallery(1);
  if (event.key === 'ArrowLeft') moveGallery(-1);
});

updateGallery();
startAutoplay();

if (window.Swiper) {
  new Swiper('.avaliacoes-swiper', {
    loop: true,
    speed: 850,
    spaceBetween: 16,
    grabCursor: true,
    autoplay: { delay: 4800, disableOnInteraction: false, pauseOnMouseEnter: true },
    mousewheel: {
      forceToAxis: false,
      releaseOnEdges: true,
      sensitivity: 0.75,
      thresholdDelta: 8,
    },
    pagination: { el: '.avaliacoes-paginacao', clickable: true },
    navigation: { nextEl: '.avaliacoes-proxima', prevEl: '.avaliacoes-anterior' },
    keyboard: { enabled: true, onlyInViewport: true },
    breakpoints: {
      0: { slidesPerView: 1.08, spaceBetween: 14 },
      700: { slidesPerView: 2, spaceBetween: 18 },
      1100: { slidesPerView: 3, spaceBetween: 20 },
    },
  });
}

const rodape = document.querySelector('.rodape-site');
const whatsappFlutuante = document.querySelector('.botao-whatsapp-flutuante');

if (rodape && whatsappFlutuante && 'IntersectionObserver' in window) {
  const observadorRodape = new IntersectionObserver(([entrada]) => {
    whatsappFlutuante.classList.toggle('oculto-no-rodape', entrada.isIntersecting);
  }, { threshold: 0.08 });
  observadorRodape.observe(rodape);
}

/* Animações de entrada e rolagem suave */
const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!movimentoReduzido && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.globalTimeline.timeScale(0.72);

  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.05,
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((tempo) => lenis.raf(tempo * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.scrollTo(0, { immediate: true, force: true });

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const seletor = link.getAttribute('href');
        if (!seletor || seletor === '#') return;
        const destino = document.querySelector(seletor);
        if (!destino) return;
        event.preventDefault();
        const alturaCabecalho = document.querySelector('.cabecalho-site')?.offsetHeight || 0;
        lenis.scrollTo(destino, { offset: -alturaCabecalho, duration: 1.15 });
      });
    });
  }

  const limparTransformacao = 'transform,opacity';

  const entradaInicial = gsap.timeline({ defaults: { ease: 'power3.out' } });
  entradaInicial
    .from('.destaque-conteudo .rotulo-secao', { y: 18, opacity: 0, duration: 0.65, clearProps: limparTransformacao })
    .from('.destaque-conteudo h1', { y: 34, opacity: 0, duration: 0.9, clearProps: limparTransformacao }, '-=.35')
    .from('.destaque-conteudo .introducao', { y: 24, opacity: 0, duration: 0.7, clearProps: limparTransformacao }, '-=.5')
    .from('.destaque-acoes > *', { y: 18, opacity: 0, duration: 0.55, stagger: 0.1, clearProps: limparTransformacao }, '-=.42')
    .from('.destaque-visual', { opacity: 0, duration: 1.1, clearProps: 'opacity' }, '-=.9');

  gsap.utils.toArray('main section:not(.destaque)').forEach((secao) => {
    const rotulo = secao.querySelector('.rotulo-secao');
    const titulo = secao.querySelector('h2');
    const introducao = secao.querySelector(':scope > div p:not(.rotulo-secao), :scope > p:not(.rotulo-secao)');
    const alvos = [rotulo, titulo, introducao].filter(Boolean);
    if (!alvos.length) return;

    gsap.from(alvos, {
      y: 52,
      opacity: 0,
      duration: 1,
      stagger: 0.14,
      ease: 'power4.out',
      clearProps: limparTransformacao,
      scrollTrigger: {
        trigger: secao,
        start: 'top 88%',
        once: true,
      },
    });
  });

  gsap.utils.toArray('.botao-whatsapp-principal, .botao-rota, .botao-agendamento, .botao-avaliacoes-google').forEach((botao) => {
    gsap.from(botao, {
      y: 30,
      scale: 0.96,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: limparTransformacao,
      scrollTrigger: { trigger: botao, start: 'top 92%', once: true },
    });
  });

  gsap.from('.cartao-avaliacao', {
    y: 62,
    opacity: 0,
    duration: 0.95,
    stagger: 0.14,
    ease: 'power4.out',
    clearProps: limparTransformacao,
    scrollTrigger: {
      trigger: '.secao-avaliacoes',
      start: 'top 86%',
      once: true,
    },
  });

  const elementosRodape = gsap.utils.toArray('.rodape-apresentacao, .rodape-coluna');
  const animacaoRodape = gsap.timeline({
    scrollTrigger: {
      trigger: '.rodape-site',
      start: 'top 88%',
      once: true,
    },
    defaults: { ease: 'power3.out' },
  });

  animacaoRodape
    .from(elementosRodape, {
      y: 42,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      clearProps: limparTransformacao,
    })
    .from('.cartao-redes .botao-social', {
      y: 18,
      scale: 0.82,
      opacity: 0,
      duration: 0.5,
      stagger: 0.08,
      clearProps: limparTransformacao,
    }, '-=.4')
    .from('.rodape-base', {
      y: 22,
      opacity: 0,
      duration: 0.65,
      clearProps: limparTransformacao,
    }, '-=.2')
    .from('.marca-gigante img', {
      opacity: 0,
      duration: 1.35,
      ease: 'power2.out',
      clearProps: 'opacity',
    }, '-=.15');

  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
