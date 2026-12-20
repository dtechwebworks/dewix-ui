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
      radius: ["dewix-none", "dewix-sm", "dewix-md", "dewix-lg", "dewix-xl", "dewix-full"],
      shadow: ["dewix-none", "dewix-sm", "dewix-md", "dewix-lg", "dewix-xl"]
    }
  }
});

/**
 * Merges class names cleanly with Tailwind utility deduplication.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
