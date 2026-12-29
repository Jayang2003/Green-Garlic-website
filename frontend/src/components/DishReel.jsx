import { useEffect, useRef } from "react";

/**
 * Curved, endlessly moving strip of dish cards.
 * items: [{ name, image, video? }]   video = short muted mp4 (optional)
 * Use at least 8 items so the strip fills wide screens.
 */
export default function DishReel({ items, speed = 40, ctaHref = "/menu", ctaLabel = "See all dishes" }) {
  const stage = useRef(null);
  const cards = useRef([]);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let offset = 0, last = 0, frame = 0, paused = false, dragX = null;
    const el = stage.current;

    const draw = () => {
      const width = el.clientWidth;
      const cardW = cards.current[0]?.offsetWidth || 180;
      const step = cardW * 1.16;
      const total = step * items.length;
      cards.current.forEach((card, i) => {
        if (!card) return;
        // position from the centre, wrapped so the strip never ends
        const x = ((((i * step - offset) % total) + total * 1.5) % total) - total / 2;
        const u = Math.max(-1.4, Math.min(1.4, x / (width / 2)));
        // edges come forward and turn inwards, like the inside of a cylinder
        card.style.transform =
          `translate(-50%, -50%) translateX(${x}px) translateZ(${u * u * 120}px) rotateY(${-u * 28}deg)`;
        card.style.visibility = Math.abs(x) > width / 2 + cardW ? "hidden" : "visible";
      });
    };

    const tick = (now) => {
      const dt = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      if (!paused && dragX === null && !still.matches) offset += speed * dt;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const enter = (e) => { if (e.pointerType === "mouse") paused = true; };
    const leave = () => { paused = false; dragX = null; };
    const down = (e) => { dragX = e.clientX; };
    const move = (e) => { if (dragX !== null) { offset -= e.clientX - dragX; dragX = e.clientX; } };
    const up = () => { dragX = null; };
    const events = { pointerenter: enter, pointerleave: leave, pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
    Object.entries(events).forEach(([n, f]) => el.addEventListener(n, f));
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      Object.entries(events).forEach(([n, f]) => el.removeEventListener(n, f));
    };
  }, [items, speed]);

  return (
    <section className="reel">
      <style>{css}</style>
      <p className="reel-label">Taste of Surat</p>
      <h2>Hot off the <em>tawa.</em></h2>
      <p className="reel-note" aria-hidden="true">100% veg →</p>
      <div className="reel-stage" ref={stage}>
        {items.map((d, i) => (
          <figure key={d.name} className="reel-card" ref={(n) => (cards.current[i] = n)}>
            {d.video ? (
              <video src={d.video} poster={d.image} muted loop autoPlay playsInline />
            ) : (
              <img src={d.image} alt={d.name} draggable="false" />
            )}
            <figcaption>{d.name}</figcaption>
          </figure>
        ))}
      </div>
      <a className="reel-cta" href={ctaHref}>{ctaLabel}</a>
    </section>
  );
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Cormorant+Garamond:wght@600&display=swap");
.reel{position:relative;overflow:hidden;padding:80px 0;background:#f5f8ef;text-align:center}
.reel-label{margin:0 0 12px;font-size:12px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:#4d6b45}
.reel h2{margin:0;font-family:"Cormorant Garamond",serif;font-weight:600;font-size:clamp(40px,6vw,76px);line-height:1;color:#2b2a26}
.reel h2 em{font-style:normal;color:#4d6b45}
.reel-note{position:absolute;right:16%;top:110px;margin:0;font:600 28px Caveat,cursive;color:#4d6b45;transform:rotate(9deg)}
.reel-stage{position:relative;height:clamp(300px,34vw,420px);margin:24px 0;perspective:900px;touch-action:pan-y;cursor:grab;user-select:none}
.reel-card{position:absolute;left:50%;top:50%;width:clamp(140px,13vw,190px);aspect-ratio:3/4.4;margin:0;border-radius:14px;overflow:hidden;background:#e8ecdf;box-shadow:0 18px 36px rgba(60,70,40,.16)}
.reel-card img,.reel-card video{width:100%;height:100%;object-fit:cover}
.reel-card figcaption{position:absolute;left:0;right:0;bottom:0;padding:36px 10px 12px;font-size:13px;font-weight:600;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.72))}
.reel-cta{display:inline-block;padding:15px 30px;border-radius:40px;background:#1f4d34;color:#fff;font-size:14px;font-weight:600;text-decoration:none}
@media (max-width:700px){.reel-note{display:none}}
`;
