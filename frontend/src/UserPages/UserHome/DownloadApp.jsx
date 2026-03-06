import React from "react";

function DownloadApp() {
  return (
    <section className="relative bg-slate-900 py-28 overflow-hidden">

      {/* Glow Background Effects */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[160px] opacity-20" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[160px] opacity-20" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* LEFT – Phone Mockup */}
        <div className="relative flex justify-center lg:justify-start">

          {/* Glow Behind Phone */}
          <div className="absolute w-[320px] h-[320px] bg-indigo-500/20 rounded-full blur-3xl" />

          <img
            src="/assets/home/icoPhoneDownload.png"
            alt="Natcoin Mobile App"
            className="relative w-[260px] md:w-[380px] drop-shadow-[0_20px_60px_rgba(99,102,241,0.4)]
            transition-transform duration-500 hover:scale-105"
          />
        </div>

        {/* RIGHT – Content */}
        <div className="text-center lg:text-left space-y-8">

          <span className="inline-block text-sm font-semibold tracking-widest text-indigo-400 uppercase">
            Mobile Application
          </span>

          <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            Take Your <span className="text-indigo-500">Natcoins</span> Anywhere
          </h2>

          <p className="text-slate-400 text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Download our secure mobile application for Android and iOS.
            Track, trade, and manage your crypto portfolio anytime,
            anywhere in the world with complete security.
          </p>

          {/* Store Buttons */}
          <div className="flex flex-col sm:flex-row gap-5 items-center lg:items-start">

            <a
              href="#"
              className="flex items-center gap-3 px-6 py-4 rounded-xl
              bg-slate-800 border border-slate-700
              hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20
              transition-all duration-300"
            >
              <img
                src="/assets/home/google-play.png"
                alt="Google Play"
                className="h-6"
              />
              <span className="text-white font-semibold text-sm">
                Google Play
              </span>
            </a>

            <a
              href="#"
              className="flex items-center gap-3 px-6 py-4 rounded-xl
              bg-slate-800 border border-slate-700
              hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20
              transition-all duration-300"
            >
              <img
                src="/assets/home/app-store.png"
                alt="App Store"
                className="h-6"
              />
              <span className="text-white font-semibold text-sm">
                App Store
              </span>
            </a>

          </div>

        </div>
      </div>
    </section>
  );
}

export default DownloadApp;
