import React from "react";
import { ArrowRight } from "lucide-react";

const Header = () => {
  const heroImage =
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=1400&h=700&fit=crop&q=80";

  return (
    <section className="relative overflow-hidden rounded-[30px] bg-slate-950/80 shadow-2xl shadow-slate-900/30">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_45%),linear-gradient(to_bottom_right,_rgba(15,23,42,0.75),_rgba(15,23,42,0.35))]" />
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />

      <div className="relative mx-auto flex min-h-[420px] max-w-[1180px] flex-col justify-center gap-10 px-6 py-12 text-white sm:px-10 lg:px-16">
        <div className="max-w-2xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.24em] text-white/90 shadow-lg shadow-slate-950/40">
            Fresh food, fast delivery
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Delicious meals delivered straight to your door.
          </h1>
          <p className="text-base text-slate-100/85 sm:text-lg leading-relaxed max-w-xl">
            Discover curated dishes from top kitchens, delivered hot and ready.
            Choose from a premium menu designed to satisfy every craving.
          </p>
          <a
            href="#explore-menu"
            className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 shadow-lg shadow-slate-950/20"
          >
            View menu <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Fast Delivery",
              subtitle: "Hot meals in under 30 minutes",
            },
            {
              title: "Chef curated",
              subtitle: "Signature dishes from top chefs",
            },
            {
              title: "Secure payment",
              subtitle: "Safe & easy checkout experience",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-[24px] border border-white/10 bg-slate-950/70 p-6 shadow-xl shadow-slate-950/25 backdrop-blur-xl"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-200/80">
                {item.title}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-100/80">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Header;
