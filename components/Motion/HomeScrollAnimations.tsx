"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface HomeScrollAnimationsProps {
  children: React.ReactNode;
}

export default function HomeScrollAnimations({
  children,
}: HomeScrollAnimationsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero entrance (snappy, editorial)
      const heroItems = root.querySelectorAll("[data-hero-item]");
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      // 2. Subtle Hero background parallax on scroll
      const heroSection = root.querySelector("[data-hero-section]");
      const heroBg = root.querySelector("[data-hero-bg]");
      if (heroSection && heroBg) {
        gsap.to(heroBg, {
          yPercent: 10,
          ease: "none",
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // 3. Section headings reveal
      root.querySelectorAll<HTMLElement>("[data-reveal-heading]").forEach((heading) => {
        gsap.from(heading, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: heading,
            start: "top 88%",
            once: true,
          },
        });
      });

      // 4. Staggered card grids (clears transform after reveal so CSS hover stays crisp)
      root.querySelectorAll<HTMLElement>("[data-reveal-grid]").forEach((grid) => {
        const cards = grid.querySelectorAll<HTMLElement>("[data-reveal-card]");
        if (cards.length === 0) return;

        gsap.from(cards, {
          y: 30,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: grid,
            start: "top 86%",
            once: true,
          },
        });
      });

      // 5. BetaGames protruding controllers: organic floating + opposing scroll parallax
      const betaSection = root.querySelector("[data-beta-section]");
      const blackFloat = root.querySelector("[data-controller-float='black']");
      const whiteFloat = root.querySelector("[data-controller-float='white']");
      const blackParallax = root.querySelector("[data-controller-parallax='black']");
      const whiteParallax = root.querySelector("[data-controller-parallax='white']");

      if (blackFloat) {
        gsap.to(blackFloat, {
          y: -14,
          rotation: -2.5,
          duration: 2.8,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }

      if (whiteFloat) {
        gsap.to(whiteFloat, {
          y: 14,
          rotation: 2.5,
          duration: 3.1,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }

      if (betaSection && blackParallax) {
        gsap.fromTo(
          blackParallax,
          { y: 24 },
          {
            y: -24,
            ease: "none",
            scrollTrigger: {
              trigger: betaSection,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }

      if (betaSection && whiteParallax) {
        gsap.fromTo(
          whiteParallax,
          { y: -22 },
          {
            y: 22,
            ease: "none",
            scrollTrigger: {
              trigger: betaSection,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }

      // 6. Beta copy reveal
      const betaCopy = root.querySelectorAll("[data-beta-item]");
      if (betaSection && betaCopy.length > 0) {
        gsap.from(betaCopy, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: betaSection,
            start: "top 82%",
            once: true,
          },
        });
      }
    }, root);

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, []);

  return <div ref={containerRef}>{children}</div>;
}
