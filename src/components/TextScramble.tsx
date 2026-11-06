"use client";

import React, { useEffect, useState, useRef } from "react";

interface TextScrambleProps {
  text: string;
  speed?: number;
  className?: string;
  enabled?: boolean;
}

const GLYPHS = "!<>-_\\/[]{}—=+*^?#01XYZΔΩ";

export function TextScramble({
  text,
  speed = 18,
  className = "",
  enabled = true,
}: TextScrambleProps) {
  const [displayText, setDisplayText] = useState(text);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled || text.length === 0) {
      setDisplayText(text);
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayText(text);
      return;
    }

    let frame = 0;
    const totalFrames = 6;
    const length = text.length;

    const tick = () => {
      frame += 1;
      if (frame >= totalFrames) {
        setDisplayText(text);
        return;
      }

      const settled = Math.floor((frame / totalFrames) * length);
      let output = "";
      for (let i = 0; i < length; i++) {
        const ch = text[i];
        output += i < settled || ch === " " || ch === "\n"
          ? ch
          : GLYPHS[(i + frame * 7) % GLYPHS.length];
      }
      setDisplayText(output);
      timerRef.current = window.setTimeout(tick, speed);
    };

    timerRef.current = window.setTimeout(tick, speed);

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, [text, enabled, speed]);

  return <span className={className}>{displayText}</span>;
}
