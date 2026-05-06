import React from "react";
import { assets } from "../../assets/assets";
import { ArrowRight } from "lucide-react";

const AppDownload: React.FC = () => {
  return (
    <section
      className="my-20 rounded-[32px] bg-slate-950 px-6 py-12 text-center text-white shadow-2xl shadow-slate-950/20 md:px-12"
      id="app-download"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
          Download the app
        </p>
        <h2 className="text-3xl font-semibold sm:text-4xl">
          Get the Tomato app for the fastest ordering experience.
        </h2>
        <p className="mx-auto max-w-2xl text-base leading-7 text-slate-300">
          Order your favorite meals, track deliveries in real time, and get
          exclusive offers — all from your phone.
        </p>
        <div className="mx-auto flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href="#"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5"
          >
            Download on the App Store <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Get it on Google Play <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default AppDownload;
