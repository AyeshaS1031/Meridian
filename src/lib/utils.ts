import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function errorText(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (!message || message === "Unauthorized") {
    return message === "Unauthorized"
      ? "Your session expired. Sign in again."
      : "Something went wrong. Try again.";
  }
  return message;
}
