import React from "react";
import { assets } from "../../assets/assets";
import { Smartphone, Bell, MapPin, Tag } from "lucide-react";

const AppDownload: React.FC = () => {
  const features = [
    { icon: <Bell className="h-4 w-4" />, text: "Real-time order tracking" },
    { icon: <Tag className="h-4 w-4" />, text: "Exclusive app-only deals" },
    { icon: <MapPin className="h-4 w-4" />, text: "Save favourite addresses" },
    { icon: <Smartphone className="h-4 w-4" />, text: "One-tap reorder" },
  ];

  return (
    <section
      id="app-download"
      className="my-20 overflow-hidden rounded-[32px] bg-slate-950 shadow-2xl shadow-slate-900/30 scroll-mt-20"
    >
      <div className="grid md:grid-cols-2 items-center">
        {/* Left content */}
        <div className="px-6 py-10 sm:px-10 lg:px-16 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary mb-3">
              Available on iOS & Android
            </p>
            <h2 className="text-3xl font-bold text-white sm:text-4xl leading-tight">
              Order faster with the{" "}
              <span className="text-primary">Tomato app</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 max-w-sm">
              Get a smoother ordering experience, live delivery tracking, and
              app-exclusive discounts — all in your pocket.
            </p>
          </div>

          {/* Feature list */}
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {features.map((f) => (
              <li
                key={f.text}
                className="flex items-center gap-2.5 text-sm text-slate-300"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary shrink-0">
                  {f.icon}
                </span>
                {f.text}
              </li>
            ))}
          </ul>

          {/* Download buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#"
              className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5 transition hover:bg-white/10"
            >
              <img src={assets.app_store} alt="App Store" className="h-7 w-7 object-contain" />
              <div>
                <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                  Download on the
                </p>
                <p className="text-sm font-bold text-white">App Store</p>
              </div>
            </a>
            <a
              href="#"
              className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5 transition hover:bg-white/10"
            >
              <img src={assets.play_store} alt="Google Play" className="h-7 w-7 object-contain" />
              <div>
                <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                  Get it on
                </p>
                <p className="text-sm font-bold text-white">Google Play</p>
              </div>
            </a>
          </div>
        </div>

        {/* Right illustration */}
        <div className="relative hidden md:flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-12 min-h-[400px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,107,107,0.12),_transparent_70%)]" />
          <div className="relative z-10 flex flex-col items-center gap-4 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10 ring-1 ring-primary/20">
              <Smartphone className="h-12 w-12 text-primary" />
            </div>
            <p className="text-lg font-bold text-white">Tomato</p>
            <p className="text-sm text-slate-400 max-w-xs">
              Join 50,000+ happy customers ordering with the app every day.
            </p>
            <div className="flex gap-1 mt-1">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-yellow-400 text-lg">★</span>
              ))}
            </div>
            <p className="text-xs text-slate-500">4.9 · 12k reviews</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppDownload;
