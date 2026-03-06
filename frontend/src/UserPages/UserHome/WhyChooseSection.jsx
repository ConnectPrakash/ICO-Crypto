import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function WhyChooseSection({ features = [] }) {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const itemsRef = useRef([]);
  itemsRef.current = [];

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true, // animate only once
        },
      });

      tl.from(titleRef.current, {
        autoAlpha: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out",
      });

      tl.from(
        itemsRef.current,
        {
          autoAlpha: 0,
          y: 30,
          stagger: 0.2,
          duration: 0.8,
          ease: "power3.out",
        },
        "-=0.5"
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const FeatureItem = ({ item }) => (
    <div className="flex items-start gap-6 group">
      {/* Icon */}
      <div className="w-14 h-14 flex items-center justify-center rounded-xl 
                      bg-indigo-600/20 text-indigo-500 shrink-0
                      group-hover:bg-indigo-500 group-hover:text-white
                      transition-all duration-300">
        <img src={item.icon} alt={item.title} className="w-10 h-10" />
      </div>

      {/* Content */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-1">{item.title}</h3>
        <p className="text-slate-300 leading-relaxed max-w-md">{item.desc}</p>
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-slate-900 overflow-hidden py-28 md:py-36"
    >
      {/* Background Glows */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[160px] opacity-20" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[160px] opacity-20" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* LEFT – Text + Features */}
        <div className="order-1 lg:order-1">
          <span className="inline-block mb-4 text-sm font-semibold text-indigo-400 tracking-wide uppercase">
            WHY CHOOSE US
          </span>

          <h2
            ref={titleRef}
            className="text-4xl md:text-5xl font-extrabold text-white mb-12 leading-tight"
          >
            Built for the Future <br />
            of Digital Finance
          </h2>

          <div className="space-y-8">
            {features.length === 0 ? (
              <p className="text-slate-400">No features available.</p>
            ) : (
              features.map((item, index) => (
                <div key={index} ref={(el) => (itemsRef.current[index] = el)}>
                  <FeatureItem item={item} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT – Laptop Mockup with Video */}
        <div className="order-2 lg:order-2 flex justify-center lg:justify-end">
          <div className="relative w-[320px] md:w-[600px] lg:w-[640px]">
            {/* Laptop Glow */}
            <div className="absolute inset-0 bg-indigo-500/20 rounded-2xl blur-3xl z-0" />
            
            <img
              src="/assets/home/laptop.png"
              alt="Laptop Mockup"
              className="relative w-full z-10 rounded-2xl shadow-2xl"
            />

            <video
              src="/assets/home/icovideo.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="absolute top-[5%] left-[10%] w-[80%] h-[75%] object-cover rounded-md z-20 shadow-lg"
            />
          </div>
        </div>

      </div>
    </section>
  );
}

export default WhyChooseSection;
