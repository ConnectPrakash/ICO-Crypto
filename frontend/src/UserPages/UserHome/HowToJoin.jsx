import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function HowToJoin() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef([]);

  // Important: reset on each render safely
  cardsRef.current = [];

  const addToRefs = (el) => {
    if (el && !cardsRef.current.includes(el)) {
      cardsRef.current.push(el);
    }
  };

  const steps = [
    {
      title: "Create an Account",
      desc: "Sign up using your email and create a secure password to access your dashboard.",
    },
    {
      title: "Verify Your Identity",
      desc: "Complete KYC verification and enable two-factor authentication for maximum security.",
    },
    {
      title: "Deposit & Buy Tokens",
      desc: "Fund your wallet using crypto or fiat and purchase tokens securely in minutes.",
    },
  ];

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      
      // Ensure elements are visible by default
      gsap.set([headerRef.current, cardsRef.current], {
        opacity: 1,
        y: 0,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      tl.from(headerRef.current, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out",
      })
      .from(cardsRef.current, {
        opacity: 0,
        y: 60,
        stagger: 0.25,
        duration: 0.8,
        ease: "power3.out",
      }, "-=0.3");

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-slate-900 py-28 md:py-36 overflow-hidden"
    >
      {/* Background Glow Effects */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[160px] opacity-20" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[160px] opacity-20" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-12">
        
        {/* HEADER */}
        <div ref={headerRef} className="text-center mb-20">
          <span className="inline-block text-sm font-semibold tracking-widest text-indigo-400 uppercase mb-4">
            Get Started
          </span>

          <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
            Join the ICO in{" "}
            <span className="text-indigo-500">3 Simple Steps</span>
          </h2>

          <p className="mt-6 text-slate-400 max-w-2xl mx-auto text-lg">
            Secure, fast and beginner-friendly. Start investing in just a few minutes.
          </p>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {steps.map((step, index) => (
            <div
              key={index}
              ref={addToRefs}
              className="relative bg-slate-800/70 backdrop-blur-xl border border-slate-700
              rounded-3xl p-10 text-center shadow-xl
              transition-all duration-500 hover:-translate-y-4
              hover:border-indigo-500 hover:shadow-indigo-500/20"
            >
              <div
                className="absolute -top-6 left-1/2 -translate-x-1/2
                w-14 h-14 rounded-full bg-indigo-600 text-white
                flex items-center justify-center text-lg font-bold shadow-lg"
              >
                {index + 1}
              </div>

              <h3 className="mt-8 text-2xl font-semibold text-white mb-4">
                {step.title}
              </h3>

              <p className="text-slate-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowToJoin;
