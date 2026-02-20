import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | null): string {
  if (!dateString) return "Not set";
  
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getErrorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  
  if (error && typeof error === "object" && "detail" in error) {
    const detail = (error as { detail: unknown }).detail;
    
    if (typeof detail === "string") {
      return detail;
    }
    
    if (Array.isArray(detail)) {
      return detail.map((err) => err.msg).join(", ");
    }
  }
  
  return "An unexpected error occurred";
}
