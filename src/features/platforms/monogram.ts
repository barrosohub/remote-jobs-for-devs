/** Stands in for a logo: "Hubstaff Talent" is HT, "Himalayas" is HI. */
export function monogram(name: string): string {
  const [first = "", second] = name.split(/\s+/);
  return (
    second ? first.slice(0, 1) + second.slice(0, 1) : first.slice(0, 2)
  ).toUpperCase();
}
