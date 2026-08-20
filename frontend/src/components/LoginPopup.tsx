import React, { ChangeEvent, FormEvent, useContext, useState } from "react";
import { assets } from "../assets/assets";
import { StoreContext } from "../context/StoreContext";
import useSignin from "../hooks/useSignin";
import useSignup from "../hooks/useSignup";
import { authClient } from "../lib/authClient";

type AuthMode = "Login" | "Signup";

const LoginPopup = ({
  setShowlogin,
  onSuccess,
  onClose,
}: {
  setShowlogin: React.Dispatch<React.SetStateAction<boolean>>;
  onSuccess?: () => void;
  onClose?: () => void;
}) => {
  const { setToken } = useContext(StoreContext);
  const [currentstate, setCurrentstate] = useState<AuthMode>("Login");
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const { signinMutationAsync, isPending: isSigninPending } = useSignin();
  const { signupMutationAsync, isPending: isSignupPending } = useSignup();
  const isPending = isSigninPending || isSignupPending;
  const [isGooglePending, setIsGooglePending] = useState(false);

  const onGoogleSignIn = async () => {
    setIsGooglePending(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.href,
      });
    } catch {
      setIsGooglePending(false);
    }
  };

  const onChangeHandler = (event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  const syncToken = () => {
    // Better-auth handles session via cookies, no need for localStorage
  };

  const onLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      if (currentstate === "Login") {
        await signinMutationAsync({
          email: data.email,
          password: data.password,
        });
      } else {
        await signupMutationAsync(data);
      }

      syncToken();
      setShowlogin(false);
      onSuccess?.();
    } catch {
      // The hooks show the toast error; keep the popup open for correction.
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center animate-fadeIn">
      <form
        onSubmit={onLogin}
        className="bg-white w-[90%] max-w-[400px] flex flex-col gap-6 p-8 rounded-2xl shadow-2xl text-gray-600 text-sm animate-[fadeIn_0.3s_ease-out]"
      >
        <div className="flex justify-between items-center text-gray-900 border-b border-gray-100 pb-4">
          <h2 className="text-2xl font-bold tracking-tight">
            {currentstate === "Signup" ? "Create Account" : "Welcome Back"}
          </h2>
          <button
            type="button"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            onClick={() => (onClose ? onClose() : setShowlogin(false))}
          >
            <img
              className="w-3.5 opacity-60 hover:opacity-100"
              src={assets.cross_icon}
              alt="Close"
            />
          </button>
        </div>

        <div className="flex flex-col gap-4 mt-2">
          {currentstate === "Signup" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Full Name
              </label>
              <input
                name="name"
                onChange={onChangeHandler}
                value={data.name}
                className="outline-none border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 p-3 rounded-lg transition-all duration-200 w-full bg-gray-50/50"
                type="text"
                placeholder="John Doe"
                required
              />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Email Address
            </label>
            <input
              name="email"
              onChange={onChangeHandler}
              value={data.email}
              className="outline-none border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 p-3 rounded-lg transition-all duration-200 w-full bg-gray-50/50"
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Password
            </label>
            <input
              name="password"
              onChange={onChangeHandler}
              value={data.password}
              className="outline-none border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 p-3 rounded-lg transition-all duration-200 w-full bg-gray-50/50"
              type="password"
              placeholder="••••••••"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="border-none p-3.5 mt-2 rounded-lg text-white font-semibold tracking-wide bg-gradient-to-r from-primary to-primary-dark hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 w-full cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {isPending
            ? "Please wait..."
            : currentstate === "Signup"
              ? "Create Account"
              : "Log In"}
        </button>

        <div className="flex items-center gap-3 text-xs text-gray-400">
          <div className="h-px flex-1 bg-gray-200" />
          OR
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <button
          type="button"
          onClick={onGoogleSignIn}
          disabled={isGooglePending}
          className="flex items-center justify-center gap-3 border border-gray-200 p-3 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-all duration-200 w-full disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <svg className="w-4.5 h-4.5" viewBox="0 0 48 48" aria-hidden="true">
            <path
              fill="#FFC107"
              d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"
            />
            <path
              fill="#FF3D00"
              d="M6.3 14.7l6.6 4.8C14.6 15.6 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
            />
            <path
              fill="#4CAF50"
              d="M24 44c5.5 0 10.5-2.1 14.3-5.5l-6.6-5.6c-2 1.5-4.7 2.6-7.7 2.6-5.3 0-9.7-3.4-11.3-8.1l-6.6 5.1C9.6 39.6 16.2 44 24 44z"
            />
            <path
              fill="#1976D2"
              d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.5l6.6 5.6C41.5 36 44 30.5 44 24c0-1.3-.1-2.7-.4-3.5z"
            />
          </svg>
          {isGooglePending ? "Redirecting..." : "Continue with Google"}
        </button>

        <div className="flex items-start gap-3 mt-2 text-xs text-gray-500 leading-relaxed">
          <input
            className="mt-1 w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
            type="checkbox"
            required
          />
          <p>
            By continuing, you agree to our{" "}
            <a href="#" className="text-primary hover:underline font-medium">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-primary hover:underline font-medium">
              Privacy Policy
            </a>
            .
          </p>
        </div>

        <div className="text-center mt-2 text-sm">
          {currentstate === "Login" ? (
            <p>
              Don't have an account?{" "}
              <span
                className="text-primary font-semibold cursor-pointer hover:underline"
                onClick={() => setCurrentstate("Signup")}
              >
                Sign up
              </span>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <span
                className="text-primary font-semibold cursor-pointer hover:underline"
                onClick={() => setCurrentstate("Login")}
              >
                Log in
              </span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
};

export default LoginPopup;
