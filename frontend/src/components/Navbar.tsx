import React, { useState, useContext, useRef, useEffect } from "react";
import { assets } from "../assets/assets";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { useSession, signOut, removeAuthToken } from "../lib/authClient";
import { Search, X, ShoppingBag, Menu, ChevronDown, User, LogOut, Package, ChefHat } from "lucide-react";

const POPULAR_TAGS = ["Pizza", "Burger", "Biryani", "Pasta", "Rolls", "Salad"];

const Navbar = ({
  setShowlogin,
  searchQuery,
  setSearchQuery,
  setSearchTargetId,
}: {
  setShowlogin: React.Dispatch<React.SetStateAction<boolean>>;
  searchQuery?: string;
  setSearchQuery?: React.Dispatch<React.SetStateAction<string>>;
  setSearchTargetId?: React.Dispatch<React.SetStateAction<string | null>>;
}) => {
  const { getTotalCartAmount, food_list } = useContext(StoreContext);
  const { data: session } = useSession();
  const [menu, setMenu] = useState("home");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Local input — debounced before committing to searchQuery
  const [inputValue, setInputValue] = useState(searchQuery ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;

  // Sync input if external searchQuery is cleared
  useEffect(() => {
    if (!searchQuery) setInputValue("");
  }, [searchQuery]);

  // Focus input when overlay opens
  useEffect(() => {
    if (searchOpen) {
      setInputValue(searchQuery ?? "");
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Debounced live results — computed from inputValue after 300ms debounce
  const [debouncedInput, setDebouncedInput] = useState(inputValue);
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedInput(inputValue);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue]);

  // Compute live suggestions from food_list
  const suggestions: any[] = debouncedInput.trim()
    ? (food_list as any[]).filter(
        (item) =>
          item.name?.toLowerCase().includes(debouncedInput.toLowerCase()) ||
          item.description?.toLowerCase().includes(debouncedInput.toLowerCase()) ||
          item.category?.toLowerCase().includes(debouncedInput.toLowerCase()),
      ).slice(0, 6)
    : [];

  const commitSearch = (query: string, targetId?: string) => {
    setSearchQuery?.(query);
    if (targetId) setSearchTargetId?.(targetId);
    setSearchOpen(false);
    const onHome = window.location.pathname === "/";
    if (!onHome) {
      navigate("/");
    }
    setTimeout(() => {
      document.getElementById("food-display")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, onHome ? 100 : 400);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    // If cleared, also clear committed query
    if (!e.target.value) setSearchQuery?.("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      commitSearch(inputValue.trim());
    }
    if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  const clearSearch = () => {
    setInputValue("");
    setSearchQuery?.("");
    searchInputRef.current?.focus();
  };

  const logout = async () => {
    removeAuthToken();
    await signOut();
    navigate("/");
  };

  const location = useLocation();

  const scrollToSection = (sectionId: string) => {
    const doScroll = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        const navbarHeight = 64;
        const top = el.getBoundingClientRect().top + window.scrollY - navbarHeight;
        window.scrollTo({ top, behavior: "smooth" });
      }
    };
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(doScroll, 350);
    } else {
      doScroll();
    }
  };

  const navLinks = [
    { label: "Home",       section: "home",       onClick: () => { setMenu("home");       navigate("/"); } },
    { label: "Menu",       section: "menu",       onClick: () => { setMenu("menu");       scrollToSection("explore-menu"); } },
    { label: "Mobile App", section: "mobile-app", onClick: () => { setMenu("mobile-app"); scrollToSection("app-download"); } },
    { label: "Contact",    section: "contact-us", onClick: () => { setMenu("contact-us"); scrollToSection("footer"); } },
  ];

  const activeClass = "text-primary font-semibold border-b-2 border-primary pb-0.5";
  const defaultClass = "text-slate-600 hover:text-slate-900 transition-colors font-medium";

  return (
    <>
      {/* ── Search overlay ── */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-sm pt-16 px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden">
            {/* Input row */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
              <Search className="h-5 w-5 text-slate-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search dishes, cuisines, categories..."
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                className="flex-1 text-base text-slate-900 outline-none placeholder:text-slate-400 bg-transparent"
              />
              {inputValue && (
                <button
                  onClick={clearSearch}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label="Clear"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={() => setSearchOpen(false)}
                className="ml-1 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 transition-colors"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="px-4 py-3 max-h-[60vh] overflow-y-auto">
              {/* No input yet — show popular tags */}
              {!debouncedInput.trim() && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Popular searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          setInputValue(tag);
                          setDebouncedInput(tag);
                        }}
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:border-primary hover:text-primary transition-colors"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Has input — show live results */}
              {debouncedInput.trim() && suggestions.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                    Results ({suggestions.length})
                  </p>
                  {suggestions.map((item) => (
                    <button
                      key={item.id || item._id}
                      onClick={() => commitSearch(item.name, item.id || item._id)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50 transition-colors group"
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-100">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-primary transition-colors">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">{item.category}</p>
                      </div>
                      <span className="text-sm font-bold text-slate-700 shrink-0">₹{item.price}</span>
                    </button>
                  ))}

                  {/* See all results */}
                  <button
                    onClick={() => commitSearch(debouncedInput.trim())}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/5 transition-colors mt-2"
                  >
                    <Search className="h-4 w-4" />
                    See all results for "{debouncedInput}"
                  </button>
                </div>
              )}

              {/* Has input but no results */}
              {debouncedInput.trim() && suggestions.length === 0 && (
                <div className="flex flex-col items-center gap-2 py-10 text-center">
                  <ChefHat className="h-10 w-10 text-slate-200" />
                  <p className="text-sm font-semibold text-slate-600">
                    No dishes found for "{debouncedInput}"
                  </p>
                  <p className="text-xs text-slate-400">
                    Try a different name or browse by category.
                  </p>
                  <button
                    onClick={clearSearch}
                    className="mt-2 text-xs font-medium text-primary hover:underline"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile menu backdrop ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Navbar bar ── */}
      <nav className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="mx-auto flex max-w-screen-xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Logo */}
          <Link to="/" onClick={() => setMenu("home")}>
            <img src={assets.logo} alt="Tomato" className="w-[110px] sm:w-[130px]" />
          </Link>

          {/* Desktop nav links */}
          <ul className="hidden md:flex items-center gap-6 lg:gap-8 text-[15px]">
            {navLinks.map(({ label, section, onClick }) => (
              <button
                key={section}
                type="button"
                onClick={() => { onClick(); setMobileOpen(false); }}
                className={menu === section ? activeClass : defaultClass}
              >
                {label}
              </button>
            ))}
          </ul>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Search button — shows active query if any */}
            <button
              onClick={() => setSearchOpen(true)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm transition-colors ${
                searchQuery
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline max-w-[100px] truncate text-sm">
                {searchQuery || "Search"}
              </span>
              {searchQuery && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery?.("");
                    setInputValue("");
                  }}
                  className="ml-0.5 text-primary/60 hover:text-primary"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </button>

            {/* Cart */}
            <div className="relative">
              <Link
                to="/cart"
                className="flex items-center justify-center rounded-full border border-slate-200 p-2 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
              >
                <ShoppingBag className="h-5 w-5" />
              </Link>
              {getTotalCartAmount() > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                  !
                </span>
              )}
            </div>

            {/* Auth */}
            {!session ? (
              <button
                onClick={() => navigate("/login")}
                className="hidden sm:flex items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Sign in
              </button>
            ) : (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 hover:border-slate-300 transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="hidden sm:block max-w-[100px] truncate text-sm font-medium text-slate-700">
                    {user?.name?.split(" ")[0] ?? "Account"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${profileOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-900/10 z-50">
                    <div className="px-3 py-2.5 mb-1">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
                      {user?.role === "admin" && (
                        <span className="mt-1.5 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          Admin
                        </span>
                      )}
                    </div>
                    <hr className="border-slate-100 my-1" />
                    <button
                      onClick={() => { navigate("/myorders"); setProfileOpen(false); }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Package className="h-4 w-4 text-slate-500" />
                      My Orders
                    </button>
                    <hr className="border-slate-100 my-1" />
                    <button
                      onClick={logout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="flex items-center justify-center rounded-full border border-slate-200 p-2 text-slate-600 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${mobileOpen ? "max-h-96 border-t border-slate-100" : "max-h-0"}`}
        >
          <div className="flex flex-col gap-1 px-4 py-3 bg-white">
            {navLinks.map(({ label, section, onClick }) => (
              <button
                key={section}
                type="button"
                onClick={() => { onClick(); setMobileOpen(false); }}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium text-left transition-colors ${menu === section ? "bg-primary/10 text-primary" : "text-slate-700 hover:bg-slate-50"}`}
              >
                {label}
              </button>
            ))}
            {!session && (
              <button
                onClick={() => { navigate("/login"); setMobileOpen(false); }}
                className="mt-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
