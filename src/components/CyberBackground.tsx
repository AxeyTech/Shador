"use client";

import React from "react";

export function CyberBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      style={{ contain: "strict", backgroundColor: "#07050a" }}
    >
      {/* 1. Solar Eclipse Aurora Mesh — Pure Zero-Filter Radial Gradients (GPU transform-only drift) */}
      <div
        className="absolute -top-[18%] -left-[12%] w-[78vw] max-w-[980px] h-[64vh] max-h-[680px] rounded-full animate-aurora-a"
        style={{
          background:
            "radial-gradient(closest-side, rgba(255, 122, 24, 0.22), rgba(255, 84, 54, 0.08) 48%, transparent 74%)",
        }}
      />
      <div
        className="absolute -top-[10%] -right-[14%] w-[82vw] max-w-[1040px] h-[68vh] max-h-[720px] rounded-full animate-aurora-b"
        style={{
          background:
            "radial-gradient(closest-side, rgba(168, 85, 247, 0.24), rgba(109, 40, 217, 0.09) 50%, transparent 76%)",
        }}
      />
      <div
        className="absolute bottom-[-18%] left-1/2 -translate-x-1/2 w-[110vw] max-w-[1300px] h-[44vh] rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(251, 191, 36, 0.09), rgba(124, 58, 237, 0.07) 52%, transparent 78%)",
        }}
      />

      {/* 2. Dramatic Solar Eclipse Horizon Limb (Sweeping Curved Rim Behind Hero) */}
      <div className="absolute left-1/2 -translate-x-1/2 top-[340px] sm:top-[380px] w-[1400px] sm:w-[1900px] h-[1400px] sm:h-[1900px] rounded-full pointer-events-none">
        {/* Outer molten corona glow */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #07050a 63%, rgba(255, 122, 24, 0.24) 68%, rgba(168, 85, 247, 0.14) 71%, transparent 75%)",
          }}
        />
        {/* Crisp Razor Eclipse Rim */}
        <div
          className="absolute inset-[13%] rounded-full border-t"
          style={{
            backgroundColor: "#07050a",
            borderColor: "rgba(255, 186, 92, 0.5)",
            boxShadow:
              "0 -10px 44px -4px rgba(255, 122, 24, 0.42), 0 -2px 14px rgba(253, 230, 138, 0.55), inset 0 2px 18px rgba(168, 85, 247, 0.22)",
          }}
        />
      </div>

      {/* 3. Subtle 3D Perspective Horizon Grid Floor (Zero JS, Zero Canvas) */}
      <div className="hidden sm:block absolute left-0 right-0 bottom-0 h-[34vh] overflow-hidden opacity-45">
        <div className="w-full h-[220%] eclipse-perspective-grid" />
      </div>

      {/* 4. Architectural Warm Micro-Dot Texture */}
      <div className="absolute inset-0 bg-eclipse-dots opacity-50" />

      {/* 5. Top Subtle Warm Specular Wash */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, transparent 5%, rgba(255,122,24,0.65) 30%, rgba(253,230,138,0.85) 50%, rgba(168,85,247,0.7) 72%, transparent 95%)",
        }}
      />
    </div>
  );
}
