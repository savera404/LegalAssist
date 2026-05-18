"use client";
import Image from "next/image";
import React from "react";

interface LeftHeroProps {
  title?: string;
  subtitle?: string;
  caption?: string;
}

const LeftHero: React.FC<LeftHeroProps> = ({
  title = "LegalAssist",
  subtitle = "Professional Legal Services",
  caption = "Connecting clients with experienced lawyers",
}) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 w-1/2 min-h-screen flex-col items-center justify-center p-12 bg-bgBlack overflow-hidden">
      {/* Subtle background accents */}
      <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-primary/5 blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-primary/5 blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

      {/* Watermark logo — pinned to bottom-right corner */}
      <div className="absolute bottom-0 right-0 z-0 pointer-events-none">
        <Image
          src="/logo.jpeg"
          alt=""
          width={180}
          height={180}
          className="object-contain opacity-10"
          aria-hidden="true"
        />
      </div>

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center text-center gap-5">
        <h1 className="text-4xl md:text-5xl  text-primary font-imbue">
          {title}
        </h1>

        <p className="font-instrument text-base text-white/60 max-w-xs leading-relaxed">
          {subtitle}
        </p>

        <p className="font-instrument text-sm text-white/40 max-w-xs leading-relaxed tracking-wide">
          {caption}
        </p>
      </div>
    </div>
  );
};

export default LeftHero;
