// components/HeroSection.tsx
"use client";

import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative flex flex-col lg:flex-row items-center justify-between px-8 lg:px-20 h-screen text-white">
      {/* Left text content */}
      <div className="w-full lg:w-1/2 flex flex-col items-start justify-center space-y-6 text-center lg:text-left space-x-0 lg:space-x-8">
        <h1 className="font-imbue text-5xl lg:text-6xl font-normal text-primary leading-tight">
          We Fight For Right
        </h1>
        <p className="font-instrument text-lg  max-w-md text-center lg:text-left">
          Empowering women and families by making them aware of their rights.
        </p>

        <div className="font-hedvig flex flex-col sm:flex-row gap-4 mt-4">
          <Link
            href="#focus-areas"
            className="bg-primary text-white px-8 py-3 rounded-full font-semibold hover:bg-yellow-600 transition"
          >
            Get Started
          </Link>
          <Link
            href="#services"
            className="border border-primary text-primary px-8 py-3 rounded-full font-semibold hover:bg-primary hover:text-white transition"
          >
            Learn More
          </Link>
        </div>
      </div>

      {/* Right image */}
      {/* Right image */}
      <div className="w-full lg:w-1/2 relative mt-10 lg:mt-0 flex justify-center lg:ml-10">
        <div className="relative flex items-center justify-center">
          {/* Spinning dashed ring */}
          <div
            className="absolute w-[320px] h-[320px] rounded-full border-2 border-dashed border-white/40 animate-spin"
            style={{ animationDuration: "10s" }}
          />

          {/* Counter-spinning solid ring */}
          <div
            className="absolute w-[345px] h-[345px] rounded-full border border-white/20 animate-spin"
            style={{ animationDuration: "18s", animationDirection: "reverse" }}
          />

          <Image
            src="/logo.jpeg"
            alt="LegalAssist Logo"
            width={300}
            height={300}
            className="object-contain drop-shadow-2xl rounded-full relative z-10"
            priority
          />
        </div>
      </div>
    </section>
  );
}
