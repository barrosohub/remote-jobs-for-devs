import { clsx, type ClassValue } from "clsx";

/**
 * Joins class names. It does not settle conflicts: two classes for the same
 * property must not meet, because resolving that in the browser is too slow.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
