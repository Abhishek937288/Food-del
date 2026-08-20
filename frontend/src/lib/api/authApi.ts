import { authClient, setAuthToken } from "../../lib/authClient";
import { SignupForm, SignIn } from "../../types/authTypes";

export const signUp = async (authForm: SignupForm) => {
  const res = await authClient.signUp.email({
    email: authForm.email,
    password: authForm.password,
    name: authForm.name,
  });
  if (res.error) {
    throw new Error(res.error.message);
  }
  const data = res.data as any;
  if (data?.session?.token) {
    setAuthToken(data.session.token);
  }
  return data;
};

export const signIn = async (authForm: SignIn) => {
  const res = await authClient.signIn.email({
    email: authForm.email,
    password: authForm.password,
  });
  if (res.error) {
    throw new Error(res.error.message);
  }
  const data = res.data as any;
  if (data?.session?.token) {
    setAuthToken(data.session.token);
  }
  return data;
};
