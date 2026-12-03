"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const items = [
  "Beautifully Designed Invitations",
  "Easy Invitation Builder",
  "Personalised Your Way",
  "Customise Every Detail",
  "Guest Wishes & Messages",
  "Music & Photo Galleries",
  "Live Event Countdowns",
  "Seamless Guest Experience",
  "One Link, Every Detail",
  "Effortlessly Shareable",
  "Beautifully Designed Invitations",
  "Easy Invitation Builder",
  "Personalised Your Way",
  "Customise Every Detail",
  "Guest Wishes & Messages",
  "Music & Photo Galleries",
  "Live Event Countdowns",
  "Seamless Guest Experience",
  "One Link, Every Detail",
  "Effortlessly Shareable",
];

const unit = items.join("   ✳   ") + "   ✳   ";
const tileText = unit + unit;

// Typography
const FONT_SIZE = 15;
const LETTER_SPACING = 0.0;

// Wave geometry
const HALF = 450;
const HALVES = 12;
const WIDTH = HALF * HALVES;
const MID = 120;
const AMP = 20;

function buildWavePath() {
  let d = `M0 ${MID} Q${HALF / 2} ${MID - AMP * 2} ${HALF} ${MID}`;

  for (let i = 2; i <= HALVES; i++) {
    d += ` T${HALF * i} ${MID}`;
  }

  return d;
}

const WAVE_D = buildWavePath();

// Border settings
const BORDER_GAP_TOP = 54;
const BORDER_GAP_BOTTOM = 42;
const BORDER_COLOR = "var(--accent-primary)";
const BORDER_OPACITY = 0.5;

function buildBorderPath() {
  const start = -HALF * 2;

  let d = `M${start} ${MID} Q${start + HALF / 2} ${MID - AMP * 2} ${start + HALF} ${MID}`;

  for (let x = start + HALF * 2; x <= WIDTH + HALF * 2; x += HALF) {
    d += ` T${x} ${MID}`;
  }

  return d;
}

const BORDER_D = buildBorderPath();

export function Marquee() {
  const reduceMotion = useReducedMotion();

  const pathRef = useRef<SVGPathElement>(null);
  const measureRef = useRef<SVGTextElement>(null);

  const [fontLoaded, setFontLoaded] = useState(false);

  useLayoutEffect(() => {
    let cancelled = false;

    const loadFont = async () => {
      await document.fonts.load(`200 ${FONT_SIZE}px "Plus Jakarta Sans"`, tileText);

      await document.fonts.ready;

      if (!cancelled) {
        setFontLoaded(true);
      }
    };

    loadFont();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-label="MomentsEra features" className="relative z-99 pb-10">
      <div className="curved-marquee">
        <div className={`curved-track ${reduceMotion ? "paused" : ""}`}>
          {[0, 1].map((index) => (
            <svg key={index} viewBox={`0 0 ${WIDTH} 240`} className="curved-svg" aria-hidden="true" focusable="false">
              <defs>
                <path id={`momentsera-wave-${index}`} d={WAVE_D} ref={index === 0 ? pathRef : undefined} />
              </defs>

              {/* Top border */}
              <path
                d={BORDER_D}
                transform={`translate(0 ${-BORDER_GAP_TOP})`}
                fill="none"
                stroke={BORDER_COLOR}
                strokeOpacity={BORDER_OPACITY}
                strokeWidth="0.4"
                vectorEffect="non-scaling-stroke"
              />

              {/* Bottom border */}
              <path
                d={BORDER_D}
                transform={`translate(0 ${BORDER_GAP_BOTTOM})`}
                fill="none"
                stroke={BORDER_COLOR}
                strokeOpacity={BORDER_OPACITY}
                strokeWidth="0.4"
                vectorEffect="non-scaling-stroke"
              />

              {/* Hidden text measurement */}
              {index === 0 && (
                <text
                  ref={measureRef}
                  fontSize={FONT_SIZE}
                  fontWeight="200"
                  fontFamily="var(--font-ephesis)"
                  style={{ whiteSpace: "pre" }}
                  opacity="0"
                >
                  {tileText}
                </text>
              )}

              {/* Marquee text */}
              <text
                fill="var(--accent-primary)"
                fontSize={FONT_SIZE}
                fontWeight="200"
                fontFamily="var(--font-playwrite_hrvatska)"
                style={{
                  whiteSpace: "pre",
                  letterSpacing: `${LETTER_SPACING}px`,
                  opacity: fontLoaded ? 1 : 0,
                  transition: "opacity 0.3s",
                  textTransform: "capitalize",
                }}
              >
                <textPath href={`#momentsera-wave-${index}`}>{tileText}</textPath>
              </text>
            </svg>
          ))}
        </div>
      </div>
    </section>
  );
}
