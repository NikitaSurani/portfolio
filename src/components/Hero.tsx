"use client";

import { useEffect, useRef } from "react";

export default function Hero() {
  const glowRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorPosition = useRef({ x: -100, y: -100 });
  const ringPosition = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const canUseCustomCursor =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!canUseCustomCursor) return;

    let animationFrame = 0;

    const renderCursor = () => {
      const ringEase = 0.14;
      ringPosition.current.x +=
        (cursorPosition.current.x - ringPosition.current.x) * ringEase;
      ringPosition.current.y +=
        (cursorPosition.current.y - ringPosition.current.y) * ringEase;

      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform =
          `translate3d(${cursorPosition.current.x}px, ${cursorPosition.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform =
          `translate3d(${ringPosition.current.x}px, ${ringPosition.current.y}px, 0) translate(-50%, -50%)`;
      }
      animationFrame = window.requestAnimationFrame(renderCursor);
    };

    const handler = (event: MouseEvent) => {
      const x = event.clientX;
      const y = event.clientY;
      cursorPosition.current = { x, y };

      if (window.innerWidth < 768) return;
      if (glowRef.current) {
        glowRef.current.style.left = `${x}px`;
        glowRef.current.style.top = `${y}px`;
      }
      if (fieldRef.current) {
        const offsetX = (x / window.innerWidth - 0.5) * 18;
        const offsetY = (y / window.innerHeight - 0.5) * 18;
        fieldRef.current.style.setProperty("--field-x", `${offsetX}px`);
        fieldRef.current.style.setProperty("--field-y", `${offsetY}px`);
      }
    };

    const onEnterInteractive = (event: Event) => {
      const target = event.target as HTMLElement;
      if (!target.closest("a, button")) return;
      cursorRingRef.current?.classList.add("is-active");
    };

    const onLeaveInteractive = (event: Event) => {
      const target = event.target as HTMLElement;
      if (!target.closest("a, button")) return;
      cursorRingRef.current?.classList.remove("is-active");
    };

    const magneticButtons = Array.from(
      document.querySelectorAll<HTMLElement>(".hero-actions a")
    );
    const cleanupMagnetic: Array<() => void> = [];

    magneticButtons.forEach((button) => {
      const move = (event: MouseEvent) => {
        if (window.innerWidth < 768) return;
        const rect = button.getBoundingClientRect();
        const x = event.clientX - (rect.left + rect.width / 2);
        const y = event.clientY - (rect.top + rect.height / 2);
        button.style.transform = `translate(${x * 0.12}px, ${y * 0.16}px)`;
      };
      const reset = () => {
        button.style.transform = "";
      };
      button.addEventListener("mousemove", move);
      button.addEventListener("mouseleave", reset);
      cleanupMagnetic.push(() => {
        button.removeEventListener("mousemove", move);
        button.removeEventListener("mouseleave", reset);
      });
    });

    window.addEventListener("mousemove", handler);
    document.addEventListener("mouseover", onEnterInteractive);
    document.addEventListener("mouseout", onLeaveInteractive);
    document.documentElement.classList.add("custom-cursor");
    animationFrame = window.requestAnimationFrame(renderCursor);

    return () => {
      window.removeEventListener("mousemove", handler);
      document.removeEventListener("mouseover", onEnterInteractive);
      document.removeEventListener("mouseout", onLeaveInteractive);
      document.documentElement.classList.remove("custom-cursor");
      cleanupMagnetic.forEach((cleanup) => cleanup());
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <>
      <style>{`
        @keyframes revealUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes contourDrift {
          0%, 100% { transform: translate(var(--field-x, 0), var(--field-y, 0)) rotate(-8deg) scale(1); }
          50% { transform: translate(var(--field-x, 0), var(--field-y, 0)) rotate(4deg) scale(1.06); }
        }

        @keyframes signalPulse {
          0%, 100% { opacity: 0.18; transform: scale(0.72); }
          45% { opacity: 0.9; transform: scale(1); }
          65% { opacity: 0.28; transform: scale(1.24); }
        }

        @keyframes grainShift {
          0%, 100% { background-position: 0 0; }
          25% { background-position: 9px -7px; }
          50% { background-position: -6px 11px; }
          75% { background-position: 12px 5px; }
        }

        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          padding: 132px 22px 84px;
          overflow: hidden;
        }

        .hero-content {
          width: 100%;
          position: relative;
          z-index: 2;
        }

        .hero-chip,
        .hero-title,
        .hero-copy,
        .hero-actions,
        .hero-stats {
          animation: revealUp 0.7s ease both;
        }

        .hero-title { animation-delay: 0.08s; }
        .hero-copy { animation-delay: 0.16s; }
        .hero-actions { animation-delay: 0.24s; }
        .hero-stats { animation-delay: 0.32s; }

        .hero-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 26px;
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
          background: color-mix(in srgb, var(--accent) 14%, transparent);
          color: var(--accent);
          text-transform: uppercase;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
        }

        .hero-chip i {
          width: 7px;
          height: 7px;
          border-radius: 999px;
          background: var(--accent);
          box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent);
        }

        .hero-title {
          font-family: var(--font-syne);
          font-size: clamp(2.3rem, 7vw, 5rem);
          line-height: 1.06;
          letter-spacing: -0.03em;
          margin-bottom: 20px;
        }

        .hero-copy {
          max-width: 720px;
          color: var(--muted);
          font-size: clamp(1rem, 2vw, 1.12rem);
          line-height: 1.75;
          margin-bottom: 34px;
          text-wrap: balance;
        }

        .hero-field {
          --field-x: 0px;
          --field-y: 0px;
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          overflow: hidden;
          mask-image: linear-gradient(to right, transparent 5%, black 38%, black 78%, transparent 100%);
        }

        .contour {
          position: absolute;
          border: 1px solid color-mix(in srgb, var(--accent) 20%, transparent);
          border-radius: 44% 56% 61% 39% / 48% 42% 58% 52%;
          will-change: transform;
          animation: contourDrift 14s ease-in-out infinite;
        }

        .contour-one {
          width: 520px;
          height: 340px;
          top: 11%;
          right: -155px;
          border-color: color-mix(in srgb, var(--accent) 26%, transparent);
        }

        .contour-two {
          width: 620px;
          height: 420px;
          top: 2%;
          right: -210px;
          border-color: color-mix(in srgb, var(--accent-2) 20%, transparent);
          animation-duration: 18s;
          animation-delay: -4s;
        }

        .contour-three {
          width: 390px;
          height: 260px;
          right: -75px;
          bottom: 8%;
          border-color: color-mix(in srgb, var(--accent-2) 17%, transparent);
          animation-duration: 20s;
          animation-delay: -8s;
        }

        .hero-grain {
          position: absolute;
          inset: 0;
          opacity: 0.11;
          background-image:
            radial-gradient(circle, var(--text) 0.5px, transparent 0.7px);
          background-size: 8px 8px;
          mask-image: linear-gradient(110deg, transparent 20%, black 58%, transparent 88%);
          animation: grainShift 9s steps(4) infinite;
        }

        .signal-point {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 70%, transparent);
          animation: signalPulse 5s ease-in-out infinite;
        }

        .signal-one { top: 22%; right: 18%; }
        .signal-two { top: 62%; right: 8%; animation-delay: -1.7s; background: var(--accent-2); }
        .signal-three { top: 74%; right: 31%; animation-delay: -3.2s; }
        .signal-four { top: 34%; right: 43%; animation-delay: -2.4s; background: var(--accent-2); }

        .hero-glow {
          position: fixed;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background:
            radial-gradient(circle, color-mix(in srgb, var(--accent) 12%, transparent), transparent 68%);
          pointer-events: none;
          transform: translate(-50%, -50%);
          transition: left 0.16s linear, top 0.16s linear;
          z-index: 1;
        }

        .cursor-dot,
        .cursor-ring {
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1200;
          pointer-events: none;
          will-change: transform;
        }

        .cursor-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 12px color-mix(in srgb, var(--accent) 70%, transparent);
        }

        .cursor-ring {
          width: 34px;
          height: 34px;
          border: 1px solid color-mix(in srgb, var(--text) 58%, transparent);
          border-radius: 50%;
          transition: width 0.18s ease, height 0.18s ease, background 0.18s ease, border-color 0.18s ease;
        }

        .cursor-ring::before,
        .cursor-ring::after {
          content: "";
          position: absolute;
          top: 50%;
          left: 50%;
          background: color-mix(in srgb, var(--accent) 55%, transparent);
          transform: translate(-50%, -50%);
        }

        .cursor-ring::before {
          width: 6px;
          height: 1px;
        }

        .cursor-ring::after {
          width: 1px;
          height: 6px;
        }

        .cursor-ring.is-active {
          width: 54px;
          height: 54px;
          background: color-mix(in srgb, var(--accent) 10%, transparent);
          border-color: var(--accent);
        }

        .custom-cursor,
        .custom-cursor a,
        .custom-cursor button {
          cursor: none;
        }

        .custom-cursor .cursor-dot,
        .custom-cursor .cursor-ring {
          display: block;
        }

        .hero-actions {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
        }

        .hero-stats {
          margin-top: 56px;
          padding-top: 36px;
          border-top: 1px solid var(--border-strong);
          display: flex;
          flex-wrap: wrap;
          gap: 24px;
        }

        .hero-stat {
          min-width: 160px;
        }

        .hero-stat strong {
          display: block;
          font-family: var(--font-syne);
          font-size: 2rem;
          letter-spacing: -0.02em;
        }

        .hero-stat span {
          font-size: 0.86rem;
          color: var(--muted);
        }

        @media (max-width: 1024px) {
          .hero {
            padding-left: 18px;
            padding-right: 18px;
          }
        }

        @media (max-width: 768px) {
          .hero {
            min-height: auto;
            padding: 118px 14px 64px;
          }

          .hero-actions {
            flex-direction: column;
          }

          .hero-actions a {
            width: 100%;
            text-align: center;
          }

          .hero-stats {
            gap: 18px;
          }

          .hero-stat {
            min-width: calc(50% - 9px);
          }
        }

        @media (max-width: 560px) {
          .hero-title {
            font-size: clamp(2.1rem, 12vw, 3.2rem);
          }

          .hero-copy {
            line-height: 1.65;
          }

          .hero-stat {
            min-width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .contour,
          .signal-point,
          .hero-grain {
            animation: none !important;
          }
        }
      `}</style>

      <div
        ref={glowRef}
        className="hero-glow"
        aria-hidden="true"
      />
      <div ref={cursorDotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={cursorRingRef} className="cursor-ring" aria-hidden="true" />

      <section id="about" className="hero">
        <div ref={fieldRef} className="hero-field" aria-hidden="true">
          <div className="contour contour-one" />
          <div className="contour contour-two" />
          <div className="contour contour-three" />
          <div className="hero-grain" />
          <div className="signal-point signal-one" />
          <div className="signal-point signal-two" />
          <div className="signal-point signal-three" />
          <div className="signal-point signal-four" />
        </div>

        <div className="hero-content section-content">
          <div className="hero-chip">
            <i />
            Available for opportunities
          </div>

          <h1 className="hero-title">
            Nikita Surani
            <br />
            <span className="gradient-text">Full-stack Software Engineer</span>
          </h1>

          <p className="hero-copy">
            Full-stack Software Engineer with <b>4+ years</b> of experience
            building scalable, production-grade systems on NestJS, Node.js,
            React, and Next.js, deployed on <b>AWS and DigitalOcean</b>. Grown
            from shipping features to owning end-to-end architecture, now
            leading engineers while championing quality, performance, and
            reliability.
          </p>

          <div className="hero-actions">
            <a href="#projects" className="cta-btn-primary">
              View Projects
            </a>
            <a
              href="https://www.linkedin.com/in/nikita-surani/"
              target="_blank"
              rel="noreferrer"
              className="cta-btn-secondary"
            >
              LinkedIn
            </a>
            <a
              href="/Nikita_Surani_Resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="cta-btn-secondary"
            >
              View Resume
            </a>
          </div>

          <div className="hero-stats">
            {[
              { value: "4+", label: "Years Experience" },
              { value: "6", label: "Client Products Led" },
              { value: "-70%", label: "API p95 Latency Cut" },
              { value: "1000+", label: "Concurrent Users Load-Tested" },
            ].map((item) => (
              <div key={item.label} className="hero-stat">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
