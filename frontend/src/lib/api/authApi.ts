// import axios from "axios";
import { authClient } from "../../lib/authClient";
import { SignupForm, SignIn } from "../../types/authTypes";

// const backendUrl=  import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

export const signUp = async (authForm: SignupForm) => {
  const res = await authClient.signUp.email({
    email: authForm.email,
    password: authForm.password,
    name: authForm.name,
  });
  if (res.error) {
    throw new Error(res.error.message);
  }
  if (res.data?.token) {
    localStorage.setItem("authToken", res.data.token);
    localStorage.setItem("token", res.data.token);
  }
  return res.data;
};

export const signIn = async (authForm: SignIn) => {
  const res = await authClient.signIn.email({
    email: authForm.email,
    password: authForm.password,
  });
  if (res.error) {
    throw new Error(res.error.message);
  }
  if (res.data?.token) {
    localStorage.setItem("authToken", res.data.token);
    localStorage.setItem("token", res.data.token);
  }

  return res.data;
};
