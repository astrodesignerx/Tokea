"use client";

import { useCallback, useRef, useState } from "react";
import { CalendarDays, ClipboardList, QrCode, RotateCcw, UserPlus } from "lucide-react";
import glass from "@/components/ui/glass.module.css";

/**
 * The hero's interactive 3D object: a business card that leans towards the
 * pointer and flips to its QR side when clicked.
 *
 * Pointer motion updates CSS variables so it does not trigger React renders.
 */

const MAX_TILT = 8;

export function TiltCard({
  qrDataUrl,
  qrLabel,
}: {
  qrDataUrl: string;
  /** Host the QR encodes. Passed in rather than hardcoded so the two never disagree. */
  qrLabel: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const el = frame.current;
    if (!el || event.pointerType === "touch" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const rect = el.getBoundingClientRect();
    // -1 to 1 across each axis, measured from the centre.
    const px = (event.clientX - rect.left) / rect.width * 2 - 1;
    const py = (event.clientY - rect.top) / rect.height * 2 - 1;

    el.style.setProperty("--rx", `${(-py * MAX_TILT).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * MAX_TILT).toFixed(2)}deg`);
  }, []);

  const reset = useCallback(() => {
    const el = frame.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }, []);

  return (
    <div className="tilt-scene">
      <div className="tilt-stage">
        <div className={`tilt-layer tilt-form ${glass.surface} ${glass.blue}`} aria-hidden="true">
          <ClipboardList className="size-7" strokeWidth={1.25} />
        </div>
        <div className={`tilt-layer tilt-invite ${glass.surface} ${glass.mauve}`} aria-hidden="true">
          <CalendarDays className="size-7" strokeWidth={1.25} />
        </div>
        <div
          ref={frame}
          className="tilt-frame"
          onPointerMove={onPointerMove}
          onPointerLeave={reset}
        >
          <div className={`tilt-card ${flipped ? "is-flipped" : ""}`}>
            <div className={`tilt-face tilt-front ${glass.surface} ${glass.lime}`} aria-hidden={flipped}>
              <div className="relative flex h-full flex-col justify-between p-3 sm:p-5">
                <span className="font-mono text-[0.625rem] font-semibold tracking-[0.14em] uppercase">
                  Karibu Health
                </span>
                <div>
                  <p className="font-display text-lg leading-tight font-semibold text-white sm:text-2xl">Ada Kimani</p>
                  <p className="text-xs text-white sm:text-sm">Programme Lead</p>
                </div>
                <div className="flex items-center gap-1.5 text-[0.625rem] sm:text-xs">
                  <UserPlus className="size-3.5" aria-hidden="true" />
                  Save to contacts
                </div>
              </div>
            </div>

            <div className="tilt-face tilt-back" aria-hidden={!flipped}>
              <div className="flex h-full flex-col items-center justify-center gap-1.5 p-2 sm:gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt={`QR code linking to ${qrLabel}`}
                  className="size-[min(7.5rem,26vw)] rounded-sm"
                />
                <span className="max-w-full text-center font-mono text-[0.625rem] wrap-anywhere">
                  {qrLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="tilt-flip"
      >
        {flipped ? <RotateCcw className="size-3.5" aria-hidden="true" /> : <QrCode className="size-3.5" aria-hidden="true" />}
        {flipped ? "Show the card" : "Show the QR code"}
      </button>
    </div>
  );
}
