import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [
        "dewix-xs",
        "dewix-sm",
        "dewix-md",
        "dewix-lg",
        "dewix-xl",
        "dewix-2xl"
      ],
      text: ["dewix-xs", "dewix-sm", "dewix-md", "dewix-lg"],
      radius: ["dewix-sm", "dewix-md", "dewix-lg"],
      shadow: ["dewix-sm", "dewix-md"]
    }
  }
});

/**
 * Merges class names cleanly with Tailwind utility deduplication.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
