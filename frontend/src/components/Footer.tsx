import React from "react";
import { assets } from "../assets/assets";
import { Mail, Phone, MapPin, Send } from "lucide-react";

const Footer = () => {
  return (
    <footer id="footer" className="mt-20 bg-slate-950 text-slate-400 scroll-mt-20">
      <div className="mx-auto max-w-screen-xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1.5fr]">

          {/* Brand column */}
          <div className="space-y-5">
            <img src={assets.logo} alt="Tomato" className="w-[130px] brightness-200" />
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              Tomato brings the best local kitchens straight to your door. Fresh ingredients,
              honest prices, and lightning-fast delivery — every single time.
            </p>
            <div className="flex gap-3">
              {[
                { icon: assets.facebook_icon, label: "Facebook" },
                { icon: assets.twitter_icon, label: "Twitter" },
                { icon: assets.linkedin_icon, label: "LinkedIn" },
              ].map(({ icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-800 transition hover:border-slate-500 hover:bg-slate-700"
                >
                  <img src={icon} alt={label} className="h-4 w-4 object-contain" />
                </a>
              ))}
            </div>
          </div>

          {/* Company column */}
          <div className="space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white">
              Company
            </h3>
            <ul className="space-y-3 text-sm">
              {["Home", "About Us", "Careers", "Blog", "Privacy Policy", "Terms of Service"].map(
                (link) => (
                  <li key={link}>
                    <a href="#" className="transition hover:text-white">
                      {link}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Support column */}
          <div className="space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white">
              Support
            </h3>
            <ul className="space-y-3 text-sm">
              {["Help Center", "Track Order", "Refund Policy", "Partner with Us", "Become a Rider"].map(
                (link) => (
                  <li key={link}>
                    <a href="#" className="transition hover:text-white">
                      {link}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Contact column */}
          <div className="space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white">
              Get in touch
            </h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>42, Food Street, Bengaluru, Karnataka 560001, India</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <a href="tel:+919876543210" className="hover:text-white transition">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a href="mailto:support@tomato.com" className="hover:text-white transition">
                  support@tomato.com
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-300 mb-3">
                Newsletter
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="flex-1 min-w-0 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-primary transition"
                />
                <button
                  type="button"
                  className="flex items-center justify-center rounded-xl bg-primary px-3.5 py-2.5 text-white transition hover:bg-primary-dark"
                  aria-label="Subscribe"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Get deals and updates. No spam, ever.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center gap-3 border-t border-slate-800 pt-8 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Tomato. All rights reserved.
          </p>
          <div className="flex gap-5 text-xs text-slate-500">
            <a href="#" className="hover:text-slate-300 transition">Privacy</a>
            <a href="#" className="hover:text-slate-300 transition">Terms</a>
            <a href="#" className="hover:text-slate-300 transition">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
