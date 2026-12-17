import { useEffect, useRef, useState } from "react";
import laos from "../../assets/flags/la.svg";
import bhutan from "../../assets/flags/bt.svg";
import vanuatu from "../../assets/flags/vu.svg";
import pakistan from "../../assets/flags/pk.svg";
import korea from "../../assets/flags/kr.svg";
import philippines from "../../assets/flags/ph.svg";
import styles from "./Flags.module.css";

const cultures = [
  { country: "Laos", hello: "Sabaidee!", language: "Lao", flag: laos, by: "Presented by Kem at Cultural Night, November 2026." },
  { country: "Bhutan", hello: "Kuzuzangpo la!", language: "Dzongkha", flag: bhutan, by: "Presented by Rinzin at Cultural Night, November 2026." },
  { country: "Vanuatu", hello: "Halo!", language: "Bislama", flag: vanuatu, by: "Presented by Jill and her family at Cultural Night, November 2026." },
  { country: "Pakistan", hello: "Assalam-o-Alaikum!", language: "Urdu", flag: pakistan, by: "Presented by Sumbal at Cultural Night, November 2026." },
  { country: "Korea", hello: "Annyeonghaseyo!", language: "Korean", flag: korea, by: "Celebrated at our KBBQ Night, September 2026." },
  { country: "Philippines", hello: "Kumusta!", language: "Filipino", flag: philippines, by: "Celebrated with FiLOS at our BBQ Party, October 2026." },
];

const N = cultures.length;
const SPEED = 26; // pixels per second while drifting by itself
const COPIES = 3; // the list is drawn three times so the strip can loop forever

// Reads a CSS variable as a colour the canvas understands
function cssColour(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// Draws one culture's card (flag, hello, language) once, to a canvas kept off screen
function paintCard(culture, flagImage, width, height, dpr, active) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  ctx.fillStyle = active ? cssColour("--ink") : cssColour("--paper");
  ctx.fillRect(0, 0, width, height);

  const flagHeight = width * 0.75;
  if (flagImage.complete && flagImage.naturalWidth) ctx.drawImage(flagImage, 0, 0, width, flagHeight);

  // Hello word: as big as fits on one line
  let size = Math.min(34, Math.max(22, window.innerWidth * 0.024));
  ctx.fillStyle = active ? cssColour("--bg") : cssColour("--ink");
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  while (ctx.measureText(culture.hello).width > width - 40 && size > 12) {
    size -= 1;
    ctx.font = `900 ${size}px system-ui, sans-serif`;
  }
  ctx.fillText(culture.hello, 20, flagHeight + 16 + size * 0.86);

  ctx.globalAlpha = 0.7;
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText(`${culture.language}, ${culture.country}`, 20, flagHeight + 16 + size * 1.05 + 20);
  return canvas;
}

function Flags() {
  const trackRef = useRef(null);
  const windowRef = useRef(null);
  const cursorRef = useRef(null);
  const nudgeRef = useRef(() => {});
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const wrapper = windowRef.current;
    const cursor = cursorRef.current;
    const cards = [...track.children];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let pos = 0; // how far the strip has scrolled, in pixels
    let vel = 0; // speed after a fling
    let target = null; // where the strip is gliding to after an arrow press or a click
    let dragging = false;
    let lastX = 0;
    let lastTime = 0;
    let moved = 0;
    let idleUntil = 0; // the drift waits until this time after someone touches it
    let active = -1;
    let prevFrame = performance.now();
    let frameId;
    let sources = []; // [normal, active] pre-painted canvas for each culture
    let cardW = 0;
    let cardH = 0;
    let dpr = 1;

    const rest = (ms) => (idleUntil = performance.now() + ms);
    const loopWidth = () => cards[N].offsetLeft - cards[0].offsetLeft;
    const centreOf = (k) => cards[k].offsetLeft + cards[k].offsetWidth / 2 - track.clientWidth / 2;
    const curve = () => Math.min(56, Math.max(22, window.innerWidth * 0.036)); // how deep the drum bends

    function nearest() {
      const middle = pos + track.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;
      cards.forEach((card, k) => {
        const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle);
        if (d < bestDistance) {
          bestDistance = d;
          best = k;
        }
      });
      return best;
    }

    function markActive() {
      const k = nearest();
      if (k === active) return;
      active = k;
      setCurrent(k % N);
    }

    const flagImages = cultures.map((c) => {
      const img = new Image();
      img.src = c.flag;
      return img;
    });

    function build() {
      cardW = cards[0].offsetWidth;
      cardH = cards[0].offsetHeight;
      if (!cardW) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      sources = cultures.map((c, i) => [
        paintCard(c, flagImages[i], cardW, cardH, dpr, false),
        paintCard(c, flagImages[i], cardW, cardH, dpr, true),
      ]);
      for (const card of cards) {
        const canvas = card.firstChild;
        canvas.width = Math.round(cardW * dpr);
        canvas.height = Math.round(cardH * dpr);
        card.ctx = canvas.getContext("2d");
      }
    }

    // The drum curve: each card is copied in 2px columns, and each column is squeezed
    // to the curve's height where it sits, so the flags bend instead of being cut off
    function warp() {
      if (!sources.length) return;
      const half = track.clientWidth / 2;
      const depth = curve();
      const step = 2;
      const w = Math.round(cardW * dpr);
      const h = Math.round(cardH * dpr);
      cards.forEach((card, k) => {
        const left = card.offsetLeft - pos - half;
        if (left > half + 40 || left + cardW < -half - 40) return; // off screen
        const src = sources[k % N][k === active ? 1 : 0];
        card.ctx.clearRect(0, 0, w, h);
        for (let sx = 0; sx < w; sx += step) {
          const u = (left + (sx + step / 2) / dpr) / half; // -1 at the left edge, 0 in the middle, 1 at the right
          const inset = depth * Math.max(0, 1 - u * u) * dpr;
          const sw = Math.min(step, w - sx);
          card.ctx.drawImage(src, sx, 0, sw, h, sx, inset, sw, h - 2 * inset);
        }
      });
    }

    const rebuild = () => {
      build();
      warp();
    };

    // Keeps the strip on the middle copy so it can loop forever
    function wrap() {
      const u = loopWidth();
      if (!u) return;
      const mid = centreOf(N);
      let shift = 0;
      if (pos < mid - u * 0.5) shift = u;
      else if (pos > mid + u * 0.5) shift = -u;
      if (shift) {
        pos += shift;
        if (target !== null) target += shift;
      }
    }

    function frame(time) {
      const dt = Math.min((time - prevFrame) / 1000, 0.05);
      prevFrame = time;
      if (!dragging) {
        if (target !== null) {
          pos += (target - pos) * Math.min(1, dt * 7);
          if (Math.abs(target - pos) < 0.6) {
            pos = target;
            target = null;
            rest(2500);
          }
        } else if (Math.abs(vel) > 8) {
          pos += vel * dt;
          vel *= Math.pow(0.05, dt); // slows a fling down smoothly
          if (Math.abs(vel) <= 8) rest(1800);
        } else if (!reduceMotion && time > idleUntil && !document.hidden) {
          pos += SPEED * dt;
        }
      }
      wrap();
      if (Math.abs(track.scrollLeft - pos) > 0.5) track.scrollLeft = pos;
      markActive();
      warp();
      frameId = requestAnimationFrame(frame);
    }

    // Someone scrolled it themselves (touch swipe, trackpad): follow them
    const onScroll = () => {
      if (!dragging && Math.abs(track.scrollLeft - pos) > 2) {
        pos = track.scrollLeft;
        target = null;
        vel = 0;
        rest(2500);
      }
    };
    const onTouchStart = () => {
      rest(4000);
      target = null;
      vel = 0;
    };
    const onTouchEnd = () => rest(2500);

    // Mouse and pen: drag and fling
    const onPointerDown = (e) => {
      if (e.pointerType === "touch" || e.button) return;
      dragging = true;
      moved = 0;
      vel = 0;
      target = null;
      lastX = e.clientX;
      lastTime = performance.now();
      track.setPointerCapture(e.pointerId);
      track.classList.add(styles.dragging);
    };
    const onPointerMove = (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const seconds = Math.max(now - lastTime, 8) / 1000;
      moved += Math.abs(dx);
      pos -= dx;
      vel = 0.75 * vel + 0.25 * (-dx / seconds);
      lastX = e.clientX;
      lastTime = now;
    };
    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove(styles.dragging);
      if (performance.now() - lastTime > 90) vel = 0; // held still before letting go: no fling
      vel = Math.max(-1800, Math.min(1800, vel));
      rest(2500);
    };
    // A click (not a drag) on a side card brings it to the middle
    const onClick = (e) => {
      if (moved > 6) {
        moved = 0;
        return;
      }
      const card = e.target.closest("li");
      if (card) {
        vel = 0;
        target = centreOf(cards.indexOf(card));
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        nudgeRef.current(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    nudgeRef.current = (d) => {
      vel = 0;
      target = centreOf(nearest() + d);
    };

    // The round "Drag" cursor follows the mouse over the strip
    const onCursorMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const r = wrapper.getBoundingClientRect();
      cursor.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
      cursor.classList.add(styles.show);
    };
    const onCursorLeave = () => cursor.classList.remove(styles.show);

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchend", onTouchEnd, { passive: true });
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", onPointerUp);
    track.addEventListener("pointercancel", onPointerUp);
    track.addEventListener("click", onClick);
    track.addEventListener("keydown", onKeyDown);
    wrapper.addEventListener("pointermove", onCursorMove);
    wrapper.addEventListener("pointerleave", onCursorLeave);
    window.addEventListener("resize", rebuild);

    Promise.all(flagImages.map((img) => img.decode().catch(() => {}))).then(rebuild);
    frameId = requestAnimationFrame(() => {
      pos = centreOf(N);
      track.scrollLeft = pos;
      rebuild();
      markActive();
      frameId = requestAnimationFrame(frame);
    });

    return () => {
      cancelAnimationFrame(frameId);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchend", onTouchEnd);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", onPointerUp);
      track.removeEventListener("pointercancel", onPointerUp);
      track.removeEventListener("click", onClick);
      track.removeEventListener("keydown", onKeyDown);
      wrapper.removeEventListener("pointermove", onCursorMove);
      wrapper.removeEventListener("pointerleave", onCursorLeave);
      window.removeEventListener("resize", rebuild);
    };
  }, []);

  const shown = cultures[current];

  return (
    <section className={styles.flags}>
      <div className={styles.window} ref={windowRef}>
        <div className={styles.cursor} ref={cursorRef} aria-hidden="true">
          Drag
        </div>
        <ul
          className={styles.track}
          ref={trackRef}
          tabIndex={0}
          aria-label="Hello from the cultures we've shared. Use the arrow keys to move."
        >
          {Array.from({ length: COPIES }, (_, copy) =>
            cultures.map((c, i) => (
              <li key={`${copy}-${i}`} aria-hidden={copy !== 1 || undefined}>
                <canvas aria-label={copy === 1 ? `${c.hello}, hello in ${c.language}, ${c.country}` : undefined} />
              </li>
            )),
          )}
        </ul>
      </div>

      <div className={styles.bar}>
        <p className={styles.caption} aria-live="polite">
          <b>{shown.hello}</b> means hello in {shown.language}. {shown.by}
        </p>
        <div className={styles.arrows}>
          <button type="button" aria-label="Previous culture" onClick={() => nudgeRef.current(-1)}>
            ←
          </button>
          <button type="button" aria-label="Next culture" onClick={() => nudgeRef.current(1)}>
            →
          </button>
        </div>
      </div>
    </section>
  );
}

export default Flags;
