import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function fetchCsrfToken(): Promise<string> {
  const response = await api.get<{ csrfToken: string }>("/auth/csrf/")
  return response.data.csrfToken;
}

export function setCsrfToken(token: string): void {
  api.defaults.headers.common["X-CSRFToken"] = token;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | Record<string, unknown>
      | undefined;

    if (typeof data?.detail === "string") return data.detail;
    if (typeof data?.message === "string") return data.message;

    if (data) {
      const messages = Object.values(data)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter((value): value is string => typeof value === "string");

      if (messages.length) return messages.join(" ");
    }
  }

  return error instanceof Error ? error.message : fallback;
}