import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

function Faq({ faqs = [], activeIndex, toggle }) {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);
  const faqItemsRef = useRef([]);

  // Clear refs on every render
  // faqItemsRef.current = [];

  // useEffect(() => {
  //   const ctx = gsap.context(() => {
  //     // Animate image and FAQ cards
  //     gsap.from(imageRef.current, {
  //       opacity: 0,
  //       x: -80,
  //       duration: 1,
  //       ease: "power3.out",
  //       scrollTrigger: {
  //         trigger: sectionRef.current,
  //         start: "top 85%",
  //         once: true,
  //       },
  //     });

  //     gsap.from(faqItemsRef.current, {
  //       opacity: 0,
  //       y: 40,
  //       stagger: 0.15,
  //       duration: 0.8,
  //       ease: "power3.out",
  //       scrollTrigger: {
  //         trigger: sectionRef.current,
  //         start: "top 85%",
  //         once: true,
  //       },
  //     });
  //   }, sectionRef);

  //   return () => ctx.revert();
  // }, []);

  const FAQItem = ({ faq, index }) => {
    const isOpen = activeIndex === index;

    return (
      <div
        ref={(el) => el && faqItemsRef.current.push(el)}
        className={`rounded-2xl border transition-all duration-300 backdrop-blur-xl
          ${
            isOpen
              ? "border-indigo-500 bg-slate-800 shadow-lg shadow-indigo-500/10"
              : "border-slate-700 bg-slate-800/60"
          }`}
      >
        {/* Question */}
        <button
          onClick={() => toggle(index)}
          className="w-full flex justify-between items-center px-6 py-5 text-left text-white font-medium"
        >
          <span>{faq?.question}</span>
          <ChevronDown
            className={`w-5 h-5 transition-transform duration-300 ${
              isOpen ? "rotate-180 text-indigo-400" : "text-slate-400"
            }`}
          />
        </button>

        {/* Answer */}
        <div
          className={`overflow-hidden transition-all duration-500 ease-in-out ${
            isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-6 pb-6 text-slate-400 text-sm leading-relaxed">
            {faq?.answer}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      className="relative bg-slate-900 py-24 md:py-32 overflow-hidden"
    >
      {/* Background Glow */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[160px] opacity-20" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[160px] opacity-20" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          {/* LEFT – Image */}
          <div
            ref={imageRef}
            className="flex justify-center lg:justify-start relative"
          >
            <div className="absolute w-[320px] h-[320px] bg-indigo-500/20 rounded-full blur-3xl" />
            <img
              src="/assets/home/faq.png"
              alt="Frequently Asked Questions"
              className="relative max-w-sm w-full drop-shadow-[0_20px_60px_rgba(99,102,241,0.4)]"
            />
          </div>

          {/* RIGHT – FAQ Content */}
          <div>
            <span className="inline-block text-sm font-semibold tracking-widest text-indigo-400 uppercase mb-4">
              Support
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-12 leading-tight">
              Got Questions?
              <br />
              We’ve Got Answers.
            </h2>

            <div className="space-y-5">
              {faqs.length === 0 ? (
                <p className="text-slate-400">No FAQs available.</p>
              ) : (
                faqs.map((faq, index) => (
                  <FAQItem key={index} faq={faq} index={index} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Faq;
