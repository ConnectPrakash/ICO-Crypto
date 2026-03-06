import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function Roadmap() {
  const sectionRef = useRef(null);
  const itemsRef = useRef([]);
  itemsRef.current = [];

  const roadmap = [
    {
      date: "FEBRUARY 3RD, 2021",
      title: "Project Definition",
      desc: "White paper, strategic plan and team definition",
      side: "left",
    },
    {
      date: "MARCH 17TH, 2021",
      title: "Token Development",
      desc: "Token development starts",
      side: "right",
    },
    {
      date: "APRIL 21ST, 2021",
      title: "Marketing Assets",
      desc: "Marketing assets creation starts",
      side: "left",
    },
    {
      date: "JUNE 25TH, 2021",
      title: "Website Release",
      desc: "Official website launch",
      side: "right",
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(itemsRef.current, {
        opacity: 0,
        y: 40,
        stagger: 0.2,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-slate-900 py-28 overflow-hidden"
    >
      {/* Soft Background Glow */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[160px] opacity-20" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[160px] opacity-20" />

      <div className="relative max-w-5xl mx-auto px-6">
        {/* Section Header */}
        <h2 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-20">
          Road Map
        </h2>

        {/* Timeline Vertical Line */}
        <div className="absolute left-1/2 top-0 h-full w-1 bg-indigo-600 -translate-x-1/2 z-0" />

        {/* Roadmap Items */}
        <div className="relative space-y-16">
          {roadmap.map((item, index) => (
            <div
              key={index}
              ref={(el) => el && itemsRef.current.push(el)}
              className={`relative flex items-center md:mb-0 ${
                item.side === "left" ? "justify-start" : "justify-end"
              }`}
            >
              {/* Content Box */}
              <div
                className={`w-5/12 md:w-5/12 ${
                  item.side === "left"
                    ? "text-right md:pr-10"
                    : "text-left md:pl-10"
                } bg-slate-800/70 backdrop-blur-xl border border-slate-700 rounded-2xl p-6 shadow-lg hover:shadow-indigo-500/20 transition-all duration-300`}
              >
                <p className="text-indigo-400 font-semibold italic text-sm">
                  {item.date}
                </p>
                <h3 className="text-white font-bold text-xl mt-2">
                  {item.title}
                </h3>
                <p className="text-slate-300 text-sm mt-1">{item.desc}</p>
              </div>

              {/* Timeline Dot */}
              <div className="absolute left-1/2 w-5 h-5 bg-indigo-500 rounded-full -translate-x-1/2 z-10 shadow-lg" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Roadmap;
