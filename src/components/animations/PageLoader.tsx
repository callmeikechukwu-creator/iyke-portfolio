"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";

/**
 * PageLoader — Cinematic Brand Aperture & Telemetry Reveal
 * 
 * - Gold Standard: Single Hardware-Accelerated 614KB WebP Spritesheet Texture Atlas
 * - True Anthropic squircle clipping (rx: 27%) with subtle sapphire rim
 * - Proportional 1.5x blade scale balanced inside the container
 * - Exact 100% synchronization: Frame 000 -> 072 (completed 7-blade iris)
 * - Luminous sapphire glass pill charging with pure blue liquid (zero white glare)
 * - Natural flow: materializes, charges to 100%, holds crescendo, then smoothly reveals #main-content
 */
const SPRITE_FRAME_SIZE = 420;
const SPRITE_COLS = 9;
const SPRITE_TOTAL_FRAMES = 73;
const MAX_ASSEMBLY_FRAME = SPRITE_TOTAL_FRAMES - 1; // Frame 0 = empty void, Frame 72 = complete 7-blade iris + center dot
const SPRITESHEET_SRC = "/brand/animations/iyke_iris_spritesheet.webp";

export default function PageLoader() {
  const [visible, setVisible] = useState(true);

  const overlayRef  = useRef<HTMLDivElement>(null);
  const badgeRef    = useRef<HTMLDivElement>(null);
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const capsuleRef  = useRef<HTMLDivElement>(null);
  const fillRef     = useRef<HTMLDivElement>(null);
  
  const sheetImgRef = useRef<HTMLImageElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // ── Draw specific frame onto canvas from 0-network Base64 Spritesheet ──
  const drawFrame = useCallback((frameIndex: number) => {
    const clamped = Math.max(0, Math.min(MAX_ASSEMBLY_FRAME, Math.floor(frameIndex)));
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sheet = sheetImgRef.current;
    if (sheet && sheet.complete && sheet.naturalWidth > 0) {
      const col = clamped % SPRITE_COLS;
      const row = Math.floor(clamped / SPRITE_COLS);
      ctx.clearRect(0, 0, SPRITE_FRAME_SIZE, SPRITE_FRAME_SIZE);
      ctx.drawImage(
        sheet,
        col * SPRITE_FRAME_SIZE,
        row * SPRITE_FRAME_SIZE,
        SPRITE_FRAME_SIZE,
        SPRITE_FRAME_SIZE,
        0,
        0,
        SPRITE_FRAME_SIZE,
        SPRITE_FRAME_SIZE
      );
    }
  }, []);

  // ── Update Fill Progress (0% -> 100%) ──
  const updateProgress = useCallback((num: number) => {
    const clamped = Math.max(0, Math.min(100, num));
    if (fillRef.current) {
      fillRef.current.style.width = `${clamped}%`;
    }
  }, []);

  // ── Unlock Scroll & Restore Native Layout ──
  const unlockScroll = useCallback(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("loader-active");
      document.body.classList.remove("loader-active");
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.documentElement.style.height = "";
      document.body.style.height = "";
    }
    if (typeof window !== "undefined") {
      const lenis = (window as unknown as { lenisInstance?: { start: () => void } }).lenisInstance;
      if (lenis && typeof lenis.start === "function") {
        lenis.start();
      }
    }
  }, []);

  // ── Launch Cinematic Flow ──
  const playSequence = useCallback(() => {
    // Guard: refs can be briefly null between React Strict Mode's
    // synthetic double-invoke of this effect in development. If the
    // badge (our primary target) isn't mounted yet, bail out — the
    // rAF-deferred call in the mount effect will retry once it is.
    if (!badgeRef.current) {
      return;
    }

    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    const DURATION = 3.0; // Smooth cinematic progression
    const animState = { frame: 0, progress: 0 };

    // Initial states
    drawFrame(0);
    gsap.set(badgeRef.current, { scale: 0.9, opacity: 0, filter: "blur(12px)" });
    if (capsuleRef.current) {
      gsap.set(capsuleRef.current, { opacity: 0, y: 16 });
    }
    if (fillRef.current) {
      fillRef.current.style.width = "0%";
    }
    if (overlayRef.current) {
      gsap.set(overlayRef.current, { opacity: 1 });
    }

    const tl = gsap.timeline({
      onComplete: () => {
        unlockScroll();
        gsap.set("#main-content", { clearProps: "all" });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("page-loader-done"));
        }
        setVisible(false);
      },
    });

    timelineRef.current = tl;

    // ① Materialization: Badge & Frosted Pill emerge from void
    tl.to(
      badgeRef.current,
      {
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.6,
        ease: "power2.out",
      },
      0.15
    );

    if (capsuleRef.current) {
      tl.to(
        capsuleRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out",
        },
        0.3
      );
    }

    // ② Asynchronous Motion: Iris Assembly (Frames 0 -> 72)
    tl.to(
      animState,
      {
        frame: MAX_ASSEMBLY_FRAME,
        duration: DURATION,
        ease: "power1.inOut",
        onUpdate: () => {
          drawFrame(Math.floor(animState.frame));
        },
      },
      0.55
    );

    // ③ Luminous Pure Blue Pill Charge: 0% -> 100%
    tl.to(
      animState,
      {
        progress: 100,
        duration: DURATION,
        ease: "power2.inOut",
        onUpdate: () => {
          updateProgress(animState.progress);
        },
      },
      0.55
    );

    // ④ Crescendo Hold at 100% (Completed Brand Emblem + Full Sapphire Charge)
    const holdEnd = 0.55 + DURATION + 0.5; // ~4.05s
    tl.to({}, { duration: 0.5 }, 0.55 + DURATION);

    // ⑤ Exit Transition: Signature Aperture Portal Zoom
    // 1. Pill fades gently downward
    if (capsuleRef.current) {
      tl.to(
        capsuleRef.current,
        {
          opacity: 0,
          y: 12,
          duration: 0.35,
          ease: "power2.in",
        },
        holdEnd
      );
    }

    // 2. Aperture badge expands massively like a camera iris opening into the site
    if (badgeRef.current) {
      tl.to(
        badgeRef.current,
        {
          scale: 18,
          opacity: 0,
          duration: 0.85,
          ease: "expo.inOut",
        },
        holdEnd + 0.05
      );
    }

    // 3. Dark cosmic overlay dissolves away smoothly
    if (overlayRef.current) {
      tl.to(
        overlayRef.current,
        {
          opacity: 0,
          duration: 0.8,
          ease: "power2.inOut",
        },
        holdEnd + 0.15
      );
    }

    // 4. Main content plunges in through the aperture
    tl.fromTo(
      "#main-content",
      { scale: 0.92, opacity: 0, transformOrigin: "center top" },
      {
        scale: 1,
        opacity: 1,
        duration: 0.85,
        ease: "expo.out",
      },
      holdEnd + 0.15
    );

    // 5. Notify Hero and page components that content reveal has begun
    tl.call(() => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("page-loader-done"));
      }
    }, [], holdEnd + 0.15);
  }, [drawFrame, updateProgress]);

  const playSequenceRef = useRef(playSequence);
  playSequenceRef.current = playSequence;
  const unlockScrollRef = useRef(unlockScroll);
  unlockScrollRef.current = unlockScroll;

  // ── Preload All Frames on Mount ──
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Lock scroll and suppress all scrollbars across html and body
    document.documentElement.classList.add("loader-active");
    document.body.classList.add("loader-active");
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (typeof window !== "undefined") {
      const lenis = (window as unknown as { lenisInstance?: { stop: () => void } }).lenisInstance;
      if (lenis && typeof lenis.stop === "function") {
        lenis.stop();
      }
    }

    // Single hardware-accelerated WebP Spritesheet (1 fast local/CDN fetch)
    const sheet = new Image();
    sheetImgRef.current = sheet;

    let rafId: number;
    let rafId2: number;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;
      // Always defer via rAF so canvasRef.current is guaranteed to be mounted.
      // Critical for React StrictMode: the cleanup/remount cycle means the canvas
      // ref may not be re-attached yet when this fires synchronously.
      rafId = requestAnimationFrame(() => {
        drawFrame(0);
        rafId2 = requestAnimationFrame(() => {
          playSequenceRef.current();
        });
      });
    };

    // Attach handlers before setting src (browser fires onload synchronously for cached images)
    sheet.onload = start;
    sheet.onerror = () => console.error('[PageLoader] Failed to load spritesheet:', SPRITESHEET_SRC);
    sheet.src = SPRITESHEET_SRC;

    // If already cached, browser may have fired onload synchronously before we could assign it.
    // The started guard prevents double-execution if both paths trigger.
    if (sheet.complete && sheet.naturalWidth > 0) {
      start();
    }

    return () => {
      started = true; // Prevent start() from running after cleanup
      sheet.onload = null;
      sheet.onerror = null;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(rafId2);
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
      unlockScrollRef.current();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[var(--z-loader)] select-none overflow-hidden flex items-center justify-center bg-[#070a11]"
      style={{ willChange: "transform, opacity" }}
    >
      {/* ── 1. Cosmic Deep Navy Radial Ambient Glow ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle 600px at center, rgba(28, 51, 94, 0.55) 0%, rgba(14, 22, 40, 0.35) 45%, rgba(7, 10, 17, 1) 75%)",
        }}
      />

      {/* ── 2. Subtle Micro-Grid Overlay ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(70, 140, 225, 0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(70, 140, 225, 0.3) 1px, transparent 1px)",
          backgroundSize: "3.5rem 3.5rem",
        }}
      />

      {/* ── 3. Center Stage: Master Instrument Cluster ── */}
      <div className="relative z-10 flex flex-col items-center justify-center">

        {/* Squircle Badge Container — Beveled Double-Rim Hardware Depth */}
        <div
          ref={badgeRef}
          className="relative w-[210px] h-[210px] sm:w-[260px] sm:h-[260px] rounded-[3.2rem] sm:rounded-[4rem] p-1.5 flex items-center justify-center shadow-[0_0_75px_rgba(28,51,94,0.7),inset_0_1px_2px_rgba(255,255,255,0.15),inset_0_-2px_6px_rgba(0,0,0,0.6)] border border-[#223b63]/85 bg-gradient-to-b from-[#1c335e]/55 via-[#0e1628]/85 to-[#070a11] backdrop-blur-md"
          style={{ willChange: "transform, opacity" }}
        >
          {/* Inner Recessed Well / Lens Chamber */}
          <div className="relative w-full h-full rounded-[2.9rem] sm:rounded-[3.6rem] overflow-hidden flex items-center justify-center border border-[#223b63]/50 shadow-[inset_0_2px_12px_rgba(0,0,0,0.85),0_0_25px_rgba(70,140,225,0.15)] bg-gradient-to-b from-[#101d36]/60 to-[#070a11]">
            {/* HTML5 Canvas with 1.5x Blade Scale */}
            <canvas
              ref={canvasRef}
              width={420}
              height={420}
              className="w-full h-full object-contain pointer-events-none select-none transition-transform duration-200"
              style={{
                transform: "scale(1.5)",
                transformOrigin: "center center",
              }}
            />
          </div>
        </div>

        {/* ── Precision Sapphire Glass Pill (Badge DNA, Translucent Luminous Core, Pure Fill Bar) ── */}
        <div
          ref={capsuleRef}
          className="mt-6 sm:mt-8 relative flex-none w-[140px] sm:w-[156px] h-[16px] sm:h-[18px] rounded-full p-[2.5px] border border-[#acd0f6]/35 bg-gradient-to-b from-[#1b2f52]/50 via-[#0d182b]/70 to-[#070d18]/90 backdrop-blur-md shadow-[0_8px_24px_-2px_rgba(0,0,0,0.8),0_0_24px_rgba(70,140,225,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.4),inset_0_-1px_2px_rgba(0,0,0,0.5)] overflow-hidden"
          style={{ willChange: "transform, opacity" }}
        >
          {/* Luminous Sapphire / Cerulean Fill Track (Pure Blue DNA, Zero Harsh White) */}
          <div className="relative w-full h-full rounded-full overflow-hidden flex items-center">
            <div
              ref={fillRef}
              className="h-full rounded-full bg-gradient-to-r from-[#1b3868] via-[#387be5] to-[#60a5fa] shadow-[0_0_12px_rgba(70,140,225,0.7),0_0_24px_rgba(37,99,235,0.4)] relative will-change-[width]"
              style={{ width: "0%" }}
            />
          </div>
        </div>

      </div>

    </div>
  );
}


