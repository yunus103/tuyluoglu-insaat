"use client";

import Image from "next/image";
import Link from "next/link";
import { ComponentProps, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RiArrowDownLine } from "react-icons/ri";
import { SanityImage } from "@/components/ui/SanityImage";

interface HeroSectionProps {
  data: {
    heroVideoUrl?: string;
    heroPosterImage?: ComponentProps<typeof SanityImage>["image"];
    heroCtaLabel?: string;
    heroCtaLink?: string;
  } | null;
}

export function HeroSection({ data }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const ctaLabel = data?.heroCtaLabel || "Projelerimizi İnceleyin";
  const ctaLink  = data?.heroCtaLink  || "/projeler";

  // Ensure muted autoplay and handle race conditions/state buffering
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Explicitly set muted and playsinline to satisfy browser policies
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("playsinline", "true");

    // Safety Check 1: If the video is already ready and playing (e.g. from cache or fast load)
    if (video.readyState >= 3 && !video.paused) {
      requestAnimationFrame(() => {
        setVideoReady(true);
      });
    }

    // Safety Check 2: Attempt play, handle browser play promise
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (!video.paused) {
            setVideoReady(true);
          }
        })
        .catch((error) => {
          console.warn("Autoplay was prevented by browser policies:", error);
          // Autoplay blocked (e.g. Low Power Mode) — poster stays visible gracefully
        });
    }
  }, [data?.heroVideoUrl]);

  return (
    <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">

      {/* ── Background Poster (Always rendered at z-0 as the base layer) ── */}
      {data?.heroPosterImage && (
        <div className="absolute inset-0 z-0">
          <SanityImage
            image={data.heroPosterImage}
            fill
            className="object-cover"
            priority
            sizes="100vw"
            quality={65} // Optimized quality to speed up initial load
          />
        </div>
      )}

      {/* ── Video Element (Rendered at z-10 above the poster) ────────────── */}
      {data?.heroVideoUrl && (
        <video
          ref={videoRef}
          className={`absolute inset-0 w-full h-full object-cover z-10 transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
          autoPlay
          muted
          loop
          playsInline
          webkit-playsinline="true"
          preload="auto"
          // @ts-expect-error — fetchPriority is valid HTML but not yet in React types
          fetchPriority="high"
          onPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
        >
          <source src={data.heroVideoUrl} type="video/mp4" />
        </video>
      )}

      {/* ── Overlay gradient (z-20) ───────────────────────── */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-black/65 z-20" />

      {/* ── Center content (z-30) ────────────────────────── */}
      <div className="relative z-30 flex flex-col items-center justify-center text-center px-6">
        {/* Logo */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{ opacity: 0 }}
          className="mb-10"
        >
          <Image
            src="/images/logo/tuyluoglu-logo.png"
            alt="Tüylüoğlu İnşaat"
            width={320}
            height={96}
            className="w-72 md:w-[26rem] h-auto object-contain"
            priority
          />
          <span className="sr-only">Tüylüoğlu Yaşar İnşaat | İstanbul Dönüşüm ve İnşaat Projeleri</span>
        </motion.h1>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
          style={{ opacity: 0 }}
        >
          <Link
            prefetch={false}
            href={ctaLink}
            className="inline-block px-10 py-3.5 border border-white text-white text-[11px] tracking-[0.2em] uppercase font-body transition-all duration-300 hover:bg-white hover:text-[var(--color-black)]"
          >
            {ctaLabel}
          </Link>
        </motion.div>
      </div>

      {/* ── Scroll indicator (z-30) ──────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        style={{ opacity: 0 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2"
      >
        <span className="text-white/40 text-[9px] tracking-[0.3em] uppercase">Kaydır</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
        >
          <RiArrowDownLine size={16} className="text-white/40" />
        </motion.div>
      </motion.div>
    </section>
  );
}
