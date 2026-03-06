import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function BuyToken() {
  const sectionRef = useRef(null);
  const coinRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      tl.from(coinRef.current, {
        autoAlpha: 0,
        scale: 0.6,
        y: 60,
        duration: 1,
        ease: "power3.out",
      }).from(
        ".content-item",
        {
          autoAlpha: 0,
          y: 40,
          stagger: 0.2,
          duration: 0.8,
          ease: "power3.out",
        },
        "-=0.6"
      );

      // Floating animation
      gsap.to(coinRef.current, {
        y: -20,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-slate-900 py-28 overflow-hidden"
    >
      {/* Glow Background Effects */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[160px] opacity-20" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[160px] opacity-20" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* LEFT – Coin */}
        <div className="flex justify-center lg:justify-start">
          <img
            ref={coinRef}
            src="/assets/home/icocoin.png"
            alt="Natcoin"
            className="w-[280px] md:w-[480px] drop-shadow-[0_20px_50px_rgba(99,102,241,0.4)]"
          />
        </div>

        {/* RIGHT – Content */}
        <div className="space-y-8 text-center lg:text-left">

          <span className="content-item inline-block text-sm font-semibold tracking-widest text-indigo-400 uppercase">
            Public Sale Live
          </span>

          <h2 className="content-item text-4xl md:text-5xl font-bold text-white leading-tight">
            Invest in the Future of
            <span className="text-indigo-500"> Sustainable Crypto</span>
          </h2>

          <p className="content-item text-slate-400 text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Natcoin allows you to contribute to the fight against climate
            change while generating financial returns through blockchain
            innovation and sustainability-focused development.
          </p>

          <div className="content-item">
            <button className="relative px-8 py-4 rounded-xl font-semibold text-white
              bg-gradient-to-r from-indigo-600 to-indigo-500
              transition-all duration-300
              hover:scale-105 hover:shadow-xl hover:shadow-indigo-500/30">
              BUY TOKENS NOW
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}

export default BuyToken;
