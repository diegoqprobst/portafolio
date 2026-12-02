"use client";

import { useEffect, useRef, useState } from "react";
import { FEATURED_WORK } from "@/lib/featured-work";
import "./reel.css";

// La tira de la portada: las láminas de "Work" pasan solas, despacio, de
// derecha a izquierda. Es lo único de la página que se mueve sin que el
// visitante haga nada, así que lleva su propio botón de pausa, se detiene al
// pasar el cursor o al recibir foco, y con movimiento reducido queda como una
// fila quieta que se recorre a mano.
//
// Qué se mueve dentro de cada lámina: `clip` es un video corto en silencio y
// `frames` una secuencia de páginas que cambian a corte seco. Sin ninguno de
// los dos, la lámina es la foto fija de siempre.
const MOTION: Record<string, { clip?: string; poster?: string; frames?: string[] }> = {
  "/kelvin": {
    clip: "/assets/video/cover-loop.mp4",
    poster: "/assets/video/cover-loop-poster.jpg",
  },
  "/luxarmonie": {
    frames: [
      "/assets/projects/1.jpg",
      "/assets/projects/2.jpg",
      "/assets/projects/3.jpg",
      "/assets/projects/4.jpg",
    ],
  },
};

function T({ en, es }: { en: React.ReactNode; es: React.ReactNode }) {
  return (
    <>
      <span data-en="" lang="en">
        {en}
      </span>
      <span data-es="" lang="es">
        {es}
      </span>
    </>
  );
}

function Plate({ i, copy }: { i: number; copy: boolean }) {
  const project = FEATURED_WORK[i];
  const motion = MOTION[project.href];
  const external = project.kind === "document";
  return (
    <a
      href={project.href}
      className="ur-plate"
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      tabIndex={copy ? -1 : undefined}
    >
      <span className="ur-frame">
        <span className="ur-no">{String(i + 1).padStart(2, "0")}</span>
        {motion?.clip ? (
          <video
            className="ur-media ur-clip"
            src={motion.clip}
            poster={motion.poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
        ) : motion?.frames ? (
          <span className="ur-media ur-frames" aria-hidden="true">
            {motion.frames.map((src, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                style={{ ["--k" as string]: k, ["--n" as string]: motion.frames!.length }}
              />
            ))}
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="ur-media" src={project.image} alt="" loading="lazy" />
        )}
      </span>
      <span className="ur-cap">
        <span className="ur-cap-t">{project.title}</span>
        <span className="ur-cap-m">
          {project.client} · {project.year}
        </span>
      </span>
    </a>
  );
}

export default function CoverReel() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false); // movimiento reducido

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Los clips siguen al estado de la tira: corren con ella y paran con ella.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
      if (paused || still) v.pause();
      else v.play().catch(() => {});
    });
  }, [paused, still]);

  const order = FEATURED_WORK.map((_, i) => i);

  return (
    <div
      ref={rootRef}
      className={`ur${paused ? " is-paused" : ""}${still ? " is-still" : ""}`}
    >
      <div className="u-sheet ur-head">
        <p className="ur-label">
          <T en="Work, in motion" es="Trabajo, en movimiento" />
          <span className="ur-count">
            <T
              en={`${FEATURED_WORK.length} plates`}
              es={`${FEATURED_WORK.length} láminas`}
            />
          </span>
        </p>
        {!still && (
          <button
            type="button"
            className="ur-toggle"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <T en="Play" es="Reanudar" /> : <T en="Pause" es="Pausar" />}
          </button>
        )}
      </div>

      <div className="ur-window">
        <div className="ur-track">
          <div className="ur-set">
            {order.map((i) => (
              <Plate key={i} i={i} copy={false} />
            ))}
          </div>
          {/* Segunda pasada: solo existe para que el bucle no tenga costura. */}
          <div className="ur-set ur-set--copy" aria-hidden="true">
            {order.map((i) => (
              <Plate key={i} i={i} copy />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
