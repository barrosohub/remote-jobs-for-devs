import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Font sizes from DESIGN.md, so they are not mistaken for text colours. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ["title-lg", "title-md", "body-md", "body-sm", "code-sm"] },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
