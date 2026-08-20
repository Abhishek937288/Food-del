import { createAuthClient } from "better-auth/react";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

const TOKEN_KEY = "auth_token";

export const getAuthToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

const authFetch: typeof fetch = (input, init) => {
  const token = getAuthToken();
  if (token) {
    init = init || {};
    init.headers = {
      ...init.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return fetch(input, init);
};

export const authClient = createAuthClient({
  baseURL: backendUrl,
  fetchOptions: {
    customFetchImpl: authFetch,
  },
});

export const { signIn, signUp, useSession, signOut } = authClient;
