import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const dishes = [
  { name: 'CHEESE BHAJI PAV', image: '/dish_images/01-960.webp', bg: '#d9dfb8', ink: '#293722' },
  { name: 'TAWA PULAV', image: '/dish_images/07-960.webp', bg: '#efd29e', ink: '#49331b' },
  { name: 'TANDOORI PANEER DOSA', image: '/dish_images/30-960.webp', bg: '#b6c9a9', ink: '#263a2a' },
  { name: 'ITALIAN PIZZA DOSA', image: '/dish_images/39-960.webp', bg: '#e5b5a4', ink: '#462c26' },
  { name: 'MASALA DOSA', image: '/dish_images/08-960.webp', bg: '#dfb8a3', ink: '#472b20' },
];

const plateFill = 0.985;
const ringOuter = 462.5;
const ringInner = 354;
const ringBand = (ringOuter + ringInner) / 2 / ringOuter;
const steps = dishes.length;
const stepDegrees = 360 / steps;
const holdDuration = 1400;
const turnDuration = 500;

const bezier = (x1, y1, x2, y2) => t => {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  let x = t;
  for (let index = 0; index < 8; index += 1) {
    const error = ((ax * x + bx) * x + cx) * x - t;
    const derivative = (3 * ax * x + 2 * bx) * x + cx;
    if (Math.abs(error) < 1e-5 || !derivative) break;
    x -= error / derivative;
  }
  return ((ay * x + by) * x + cy) * x;
};
const easeInOut = bezier(0.42, 0, 0.58, 1);
const colorMix = (from, to, amount) => {
  const a = from.match(/[\da-f]{2}/gi).map(value => parseInt(value, 16));
  const b = to.match(/[\da-f]{2}/gi).map(value => parseInt(value, 16));
  return `rgb(${a.map((value, index) => Math.round(value + (b[index] - value) * amount)).join(',')})`;
};

export default function RestaurantHero() {
  const hero = useRef(null);
  const ring = useRef(null);
  const title = useRef(null);
  const eyebrow = useRef(null);
  const dishName = useRef(null);
  const menuButton = useRef(null);
  const reserveButton = useRef(null);
  const pauseButton = useRef(null);
  const plates = useRef([]);
  const layoutRef = useRef(null);
  const renderFrame = useRef(null);
  const clock = useRef({ step: 0, phaseStart: 0, last: 0, position: 0 });
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const reducedMotion = useRef(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = query.matches;
    const updateMotion = () => { reducedMotion.current = query.matches; };
    query.addEventListener?.('change', updateMotion);

    const heroElement = hero.current;
    const headerElement = document.querySelector('.header');
    if (!heroElement) return () => query.removeEventListener?.('change', updateMotion);

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(heroElement);

    const render = position => {
      const layout = layoutRef.current;
      if (!layout) return;
      const { unit, radius, big, small, cx, cy } = layout;
      const baseDiameter = big / plateFill;

      ring.current.style.left = `${(cx - layout.ringDiameter / 2) * unit}px`;
      ring.current.style.top = `${(cy - layout.ringDiameter / 2) * unit}px`;

      for (let index = 0; index < steps; index += 1) {
        let difference = ((index - position) % steps + steps) % steps;
        if (difference >= steps / 2) difference -= steps;
        const angle = (90 - difference * stepDegrees) * Math.PI / 180;
        const distance = Math.abs(difference);
        const scale = distance <= 1
          ? 1 + (small / big - 1) * distance
          : small / big - (distance - 1) * 0.08;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        const plate = plates.current[index];
        if (!plate) continue;
        plate.style.transform = `translate(${(x - baseDiameter / 2) * unit}px, ${(y - baseDiameter / 2) * unit}px) scale(${scale}) rotate(${(position - index) * stepDegrees}deg)`;
        plate.style.zIndex = String(4 + Math.round(100 - distance * 20));
        plate.style.opacity = String(Math.max(0, Math.min(1, (1.5 - distance) * 2)));
      }

      const current = Math.floor(position) % steps;
      const amount = position - Math.floor(position);
      const next = (current + 1) % steps;
      const background = colorMix(dishes[current].bg, dishes[next].bg, amount);
      const ink = colorMix(dishes[current].ink, dishes[next].ink, amount);
      heroElement.style.backgroundColor = background;
      heroElement.style.color = ink;
      heroElement.style.setProperty('--gg-bg', background);
      heroElement.style.setProperty('--gg-ink', ink);
      const showingNext = amount >= 0.5;
      const shownIndex = showingNext ? next : current;
      if (dishName.current.dataset.dish !== String(shownIndex)) {
        dishName.current.textContent = dishes[shownIndex].name;
        dishName.current.dataset.dish = String(shownIndex);
      }
      const fade = showingNext ? (1 - amount) * 2 : amount * 2;
      dishName.current.style.opacity = String(1 - fade);
      dishName.current.style.transform = `translateY(${(showingNext ? 1 : -1) * fade * 8 * unit}px)`;
    };
    renderFrame.current = render;

    const layout = () => {
      const headerHeight = headerElement?.getBoundingClientRect().height || 74;
      heroElement.style.setProperty('--gg-header-height', `${headerHeight}px`);
      const width = heroElement.clientWidth;
      const height = heroElement.clientHeight;
      if (!width || !height) return;
      const desktop = width >= 901;
      const portrait = !desktop && width / height < 0.9;
      let unit;
      let stageWidth;
      let stageHeight;
      let radius;
      let big;
      let small;
      let bowlY;
      let copyTop = 0;
      let titleTop = 0;
      let titleWidth;
      let geometryScale = 1;

      if (!portrait) {
        unit = Math.min(width / 1440, height / 680);
        geometryScale = Math.min(width / 1440, height / 900) / unit;
        stageWidth = 1440;
        stageHeight = 680;
        radius = 430 * geometryScale;
        big = 470 * geometryScale;
        small = 292 * geometryScale;
        bowlY = 445 * geometryScale;
        titleWidth = 1062 * geometryScale;
        copyTop = 500 * geometryScale;
        titleTop = 715 * geometryScale;
      } else {
        unit = Math.min(width / 390, height / 600);
        stageWidth = 390;
        stageHeight = height / unit;
        big = 292;
        small = 174;
        radius = 100;
        titleWidth = 350;
        bowlY = Math.min(200, Math.max(big / 2 + 18, stageHeight * 0.27));
        copyTop = bowlY + big / 2 + 16;
      }

      const cx = stageWidth / 2;
      const cy = bowlY - radius;
      const ringDiameter = 2 * radius / ringBand;
      layoutRef.current = { unit, stageWidth, stageHeight, radius, big, small, cx, cy, ringDiameter, portrait };
      const stageElement = heroElement.querySelector('.gg-hero__stage');
      heroElement.classList.toggle('gg-hero--portrait', portrait);
      heroElement.style.setProperty('--gg-u', `${unit}px`);
      heroElement.style.setProperty('--gg-hs', String(stageHeight));
      stageElement.style.width = `${stageWidth * unit}px`;
      stageElement.style.height = `${stageHeight * unit}px`;

      if (ring.current) {
        const diameter = ringDiameter * unit;
        ring.current.style.width = `${diameter}px`;
        ring.current.style.height = `${diameter}px`;
        ring.current.style.borderWidth = `${diameter * (ringOuter - ringInner) / (2 * ringOuter)}px`;
      }
      plates.current.forEach(plate => {
        if (!plate) return;
        const diameter = big / plateFill * unit;
        plate.style.width = `${diameter}px`;
        plate.style.height = `${diameter}px`;
        plate.style.borderWidth = `${Math.max(4, 8 * unit)}px`;
      });

      const stageLeft = (width - stageWidth * unit) / 2;
      const copyLeft = desktop
        ? width * 0.055 - stageLeft
        : portrait ? 20 - stageLeft : 130 * unit;
      const copyWidth = desktop ? width * 0.3 : portrait ? width - 40 : 300 * unit;
      eyebrow.current.style.left = `${copyLeft}px`;
      eyebrow.current.style.top = `${(portrait ? copyTop : 500 * geometryScale) * unit}px`;
      eyebrow.current.style.width = desktop ? 'max-content' : `${copyWidth}px`;
      eyebrow.current.style.fontSize = desktop || portrait ? '' : `${Math.max(10, 15 * unit)}px`;
      dishName.current.style.left = `${copyLeft}px`;
      const dishNameTop = portrait ? (copyTop + 24) * unit : 542 * geometryScale * unit;
      dishName.current.style.top = `${dishNameTop}px`;
      dishName.current.style.width = `${copyWidth}px`;
      dishName.current.style.fontSize = desktop || portrait ? '' : `${Math.max(12, 21 * unit)}px`;
      menuButton.current.style.left = `${desktop || portrait ? copyLeft : 150 * unit}px`;
      const menuTop = portrait
        ? dishNameTop + dishName.current.offsetHeight + 12
        : 615 * geometryScale * unit;
      menuButton.current.style.top = `${menuTop}px`;
      menuButton.current.style.width = desktop ? 'auto' : portrait ? `${copyWidth}px` : `${156 * unit}px`;
      menuButton.current.style.height = desktop ? 'auto' : portrait ? '44px' : `${50 * unit}px`;
      menuButton.current.style.fontSize = desktop || portrait ? '' : `${Math.max(10, 14 * unit)}px`;
      reserveButton.current.style.left = `${copyLeft}px`;
      reserveButton.current.style.top = `${menuTop + 54}px`;
      reserveButton.current.style.width = `${copyWidth}px`;
      reserveButton.current.style.height = '44px';

      if (portrait) {
        const contentTitleTop = menuTop + 54 + 44 + 18;
        titleTop = Math.max(contentTitleTop, Math.min(height - 140, contentTitleTop + 90)) / unit;
      }

      title.current.style.left = `${((stageWidth - titleWidth) / 2) * unit}px`;
      title.current.style.top = `${titleTop * unit}px`;
      title.current.style.fontSize = '100px';
      const measuredTitleWidth = title.current.getBoundingClientRect().width;
      if (measuredTitleWidth) title.current.style.fontSize = `${100 * (titleWidth * unit) / measuredTitleWidth}px`;

      pauseButton.current.style.right = `${(portrait ? 18 : 40) * unit}px`;
      pauseButton.current.style.bottom = `${(portrait ? 20 : 26) * unit}px`;
      pauseButton.current.style.fontSize = portrait ? '' : `${Math.max(10, 13 * unit)}px`;
      pauseButton.current.style.padding = `${Math.max(6, 9 * unit)}px ${Math.max(9, 12 * unit)}px`;
      render(clock.current.position);
    };

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(heroElement);
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', layout);
    document.fonts.ready.then(layout);
    layout();

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', layout);
      window.removeEventListener('orientationchange', layout);
      query.removeEventListener?.('change', updateMotion);
      renderFrame.current = null;
    };
  }, []);

  useEffect(() => {
    if (paused || !inView || reducedMotion.current) return undefined;
    let frame = 0;
    const tick = now => {
      const state = clock.current;
      if (!state.phaseStart) state.phaseStart = now;
      if (state.last && now - state.last > 250) state.phaseStart += now - state.last - 16;
      state.last = now;
      const elapsed = now - state.phaseStart;
      if (elapsed < holdDuration) state.position = state.step;
      else if (elapsed < holdDuration + turnDuration) {
        state.position = state.step + easeInOut((elapsed - holdDuration) / turnDuration);
      } else {
        state.step = (state.step + 1) % steps;
        state.phaseStart += holdDuration + turnDuration;
        state.position = state.step;
      }

      renderFrame.current?.(state.position);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, inView]);

  return (
    <section className="gg-hero" ref={hero} aria-label="Featured Green Garlic dishes">
      <div className="gg-hero__waves" aria-hidden="true" />
      <div className="gg-hero__stage">
        <div className="gg-hero__ring" ref={ring} aria-hidden="true" />
        {dishes.map((dish, index) => (
          <figure className="gg-hero__dish" key={dish.name} ref={element => { plates.current[index] = element; }} aria-hidden="true">
            <img src={dish.image} alt="" fetchPriority={index === 0 ? 'high' : undefined} />
          </figure>
        ))}
        <div className="gg-hero__copy">
          <p className="gg-hero__eyebrow" ref={eyebrow}>TASTE OF SURAT · AHMEDABAD</p>
          <p className="gg-hero__dish-name" ref={dishName} aria-live="polite" aria-atomic="true">{dishes[0].name}</p>
          <Link className="gg-hero__cta" ref={menuButton} to="/menu">VIEW MENU ↗</Link>
          <Link className="gg-hero__reserve" ref={reserveButton} to="/book">RESERVE A TABLE</Link>
        </div>
        <h1 className="gg-hero__title" ref={title}>THE GREEN GARLIC</h1>
      </div>
      <button className="gg-hero__pause" ref={pauseButton} type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused} aria-label={paused ? 'Resume dish animation' : 'Pause dish animation'}>
        {paused ? 'PLAY' : 'PAUSE'} <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
      </button>
      <style>{`
        @font-face{font-family:GGArchivo;font-style:normal;font-weight:500;src:url('/fonts/archivo-500.woff2') format('woff2');font-display:swap}
        @font-face{font-family:GGArchivo;font-style:normal;font-weight:600;src:url('/fonts/archivo-600.woff2') format('woff2');font-display:swap}
        @font-face{font-family:GGArchivo;font-style:normal;font-weight:700;src:url('/fonts/archivo-700.woff2') format('woff2');font-display:swap}
        @font-face{font-family:GGDela;font-style:normal;font-weight:400;src:url('/fonts/dela-gothic-one.woff2') format('woff2');font-display:swap}
        .gg-hero{position:relative;isolation:isolate;width:100%;height:calc(100svh - var(--gg-header-height, 74px));min-height:0;margin-top:var(--gg-header-height, 74px);overflow:hidden;background:#d9dfb8;color:#293722;font-family:GGArchivo,Arial,sans-serif}
        .gg-hero__waves{position:absolute;inset:0;pointer-events:none;opacity:.26;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='28' viewBox='0 0 120 28'%3E%3Cpath d='M0 14 C15 4 30 4 45 14 S75 24 90 14 S112 6 120 14' fill='none' stroke='%23293822' stroke-opacity='.38' stroke-width='1'/%3E%3C/svg%3E");background-size:120px 28px}
        .gg-hero__stage{position:absolute;left:50%;top:50%;width:calc(1440 * var(--gg-u, 1px));height:calc(680 * var(--gg-u, 1px));transform:translate(-50%,-50%)}
        .gg-hero--portrait .gg-hero__stage{width:calc(390 * var(--gg-u));height:calc(var(--gg-hs) * var(--gg-u))}
        .gg-hero__ring{position:absolute;border:42px solid rgba(255,255,255,.7);border-radius:50%;box-shadow:0 20px 60px rgba(40,35,25,.12),inset 0 0 0 2px rgba(255,255,255,.35);pointer-events:none}
        .gg-hero__dish{position:absolute;left:0;top:0;display:block;margin:0;overflow:hidden;border:8px solid rgba(255,255,255,.9);border-radius:50%;background:#eee8db;box-shadow:0 17px 34px rgba(42,38,27,.22);will-change:transform,opacity;transition:none;animation:none}
        .gg-hero__dish img{display:block;width:100%;height:100%;object-fit:cover}
        .gg-hero__copy{position:absolute;inset:0;z-index:5;pointer-events:none}
        .gg-hero__eyebrow,.gg-hero__dish-name{position:absolute;margin:0;color:inherit;font-weight:600;letter-spacing:.18em;line-height:1.3;pointer-events:none}
        .gg-hero__eyebrow{letter-spacing:.24em}
        .gg-hero__dish-name{letter-spacing:.16em;will-change:transform,opacity}
        .gg-hero__cta{position:absolute;z-index:6;display:grid;place-items:center;border:2px solid currentColor;border-radius:8px;background:transparent;color:inherit;font-family:GGArchivo,Arial,sans-serif;font-weight:600;letter-spacing:.16em;text-decoration:none;white-space:nowrap;pointer-events:auto;transition:background .2s ease,color .2s ease}
        .gg-hero__cta:hover,.gg-hero__cta:focus-visible{background:#1f3320;color:#fff;opacity:1;visibility:visible}
        .gg-hero__reserve{position:absolute;display:none;place-items:center;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit;font-family:GGArchivo,Arial,sans-serif;font-size:14px;font-weight:600;letter-spacing:.12em;text-decoration:none;pointer-events:auto}
        .gg-hero__title{position:absolute;z-index:3;margin:0;color:inherit;font-family:GGDela,GGArchivo,sans-serif;font-weight:400;line-height:1;letter-spacing:-.01em;white-space:nowrap;pointer-events:none}
        .gg-hero__pause{position:absolute;z-index:7;display:flex;align-items:center;gap:8px;border:1px solid color-mix(in srgb,currentColor 45%,transparent);border-radius:99px;background:transparent;color:inherit;font-family:GGArchivo,Arial,sans-serif;font-weight:600;letter-spacing:.08em;cursor:pointer;min-height:36px}
        @media(min-width:901px){
          .gg-hero__eyebrow{font-size:clamp(13px,1vw,19px);white-space:nowrap}
          .gg-hero__dish-name{max-width:30vw;font-size:clamp(22px,1.9vw,36px);font-weight:700}
          .gg-hero__cta{padding:16px 30px;font-size:clamp(13px,.9vw,17px);opacity:1;visibility:visible;animation:none}
        }
        @media(max-width:700px){.gg-hero{height:calc(100svh - var(--gg-header-height, 62px));margin-top:var(--gg-header-height, 62px)}}
        @media(max-width:700px){
          .gg-hero__eyebrow{font-size:16px;letter-spacing:.06em;white-space:nowrap}
          .gg-hero__dish-name{font-size:clamp(22px,6vw,28px);font-weight:700;letter-spacing:.04em;color:#1f3320;max-width:calc(100vw - 40px)}
          .gg-hero__cta{padding:0 16px;font-size:15px;letter-spacing:.1em}
          .gg-hero__reserve{display:grid;font-size:15px;letter-spacing:.1em}
          .gg-hero__pause{right:12px!important;bottom:12px!important;width:44px;height:44px;min-height:44px;padding:0!important;justify-content:center;gap:0;font-size:0}
          .gg-hero__pause span{font-size:16px}
        }
        @media(prefers-reduced-motion:reduce){.gg-hero__cta{transition:none}}
      `}</style>
    </section>
  );
}
