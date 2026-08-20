import React from "react";
import { ArrowRight, Clock, Star, Truck } from "lucide-react";

const Header = () => {
  const heroImage =
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&h=800&fit=crop&q=85";

  return (
    <section className="relative overflow-hidden rounded-[32px] shadow-2xl shadow-slate-900/20 my-6">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

      <div className="relative mx-auto flex min-h-[380px] max-w-[1180px] flex-col justify-between gap-6 px-5 py-10 sm:px-10 sm:min-h-[460px] lg:px-14 lg:min-h-[540px]">
        {/* Top badge */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur-sm">
            🍽️ &nbsp; Fresh &nbsp;·&nbsp; Fast &nbsp;·&nbsp; Delicious
          </span>
        </div>

        {/* Main content */}
        <div className="max-w-2xl space-y-5">
          <h1 className="text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Your favourite food,{" "}
            <span className="text-primary">delivered hot</span> to your door.
          </h1>
          <p className="text-base leading-relaxed text-slate-200/80 sm:text-lg max-w-xl">
            Explore hundreds of dishes from top local kitchens. Order in seconds,
            track in real time, and enjoy every bite.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#explore-menu"
              className="inline-flex items-center gap-2.5 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/40 transition hover:bg-primary-dark hover:-translate-y-0.5"
            >
              Explore menu <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#app-download"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Download the app
            </a>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-4">
          {[
            { icon: <Clock className="h-4 w-4" />, value: "< 30 min", label: "Avg delivery" },
            { icon: <Star className="h-4 w-4" />, value: "4.9 ★", label: "Customer rating" },
            { icon: <Truck className="h-4 w-4" />, value: "Free", label: "On first order" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:gap-3"
            >
              <span className="text-primary">{stat.icon}</span>
              <div>
                <p className="text-sm font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-400">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Header;
