(() => {
  const wordmark = document.querySelector('.intro-wordmark');
  const marker = document.querySelector('.intro-marker');
  const caption = document.querySelector('.intro-caption');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const states = [
    ['design', '#72de48', 'polygon(50% 0, 100% 36%, 81% 100%, 19% 100%, 0 36%)'],
    ['explore', '#8427e6', 'circle(48%)'],
    ['create', '#f9ca16', 'polygon(0 0, 100% 50%, 0 100%)'],
    ['build', '#fa3936', 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)'],
    ['think', '#40bd40', 'circle(48%)']
  ];
  const loader = document.querySelector('.intro-loader');
  const bounceDuration = 1200;
  let timer;
  let markerMotion;
  let captionMotion;

  function showState(index) {
    const [label, color, shape] = states[index];
    wordmark.style.color = color;
    marker.style.clipPath = shape;
    caption.textContent = label;
    if (reducedMotion.matches) return;

    captionMotion = caption.animate([
      { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 220, easing: 'ease-out' });
    timer = setTimeout(() => showState((index + 1) % states.length), bounceDuration);
  }

  async function startIntro() {
    if (!reducedMotion.matches) {
      markerMotion = marker.animate([
        { transform: 'translateY(0) scale(1)', offset: 0, easing: 'ease-in' },
        { transform: 'translateY(0) scale(1.14, .83)', offset: .07, easing: 'cubic-bezier(.16,.65,.35,1)' },
        { transform: 'translateY(-276%) scale(1)', offset: .35, easing: 'cubic-bezier(.62,0,.88,.46)' },
        { transform: 'translateY(0) scale(.95, 1.08)', offset: .59, easing: 'ease-out' },
        { transform: 'translateY(0) scale(1.18, .78)', offset: .64, easing: 'cubic-bezier(.18,.7,.39,1)' },
        { transform: 'translateY(-73.6%) scale(1)', offset: .76, easing: 'ease-in' },
        { transform: 'translateY(0) scale(1.06,.94)', offset: .89, easing: 'ease-out' },
        { transform: 'translateY(0) scale(1)', offset: .95 },
        { transform: 'translateY(0) scale(1)', offset: 1 }
      ], { duration: bounceDuration, iterations: Infinity });
    }
    showState(0);

    const criticalImages = [...document.querySelectorAll('.hero-keys img'), wordmark.querySelector('img')];
    const heroFont = document.fonts.load('400 1rem "Special Gothic Expanded One"');
    const assetsReady = Promise.allSettled([...criticalImages.map(image => image.decode()), heroFont]);
    const minimumTime = new Promise(resolve => setTimeout(resolve, reducedMotion.matches ? 0 : bounceDuration * states.length));
    let deadline;
    const timeout = new Promise(resolve => { deadline = setTimeout(resolve, 6000); });
    await Promise.all([minimumTime, Promise.race([assetsReady, timeout])]);
    loader.classList.add('is-ready');
    clearTimeout(deadline);
    clearTimeout(timer);
    markerMotion?.cancel();
    captionMotion?.cancel();

    if (!reducedMotion.matches) {
      await Promise.allSettled([wordmark, loader.querySelector('.intro-loading-line')].map(element =>
        element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' }).finished
      ));
    }
  }

  startIntro().finally(() => {
    document.documentElement.classList.remove('intro-pending');
    loader.remove();
  });
})();
