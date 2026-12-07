/**
 * Up to two initials from a contributor's name; a number in the name is kept
 * whole, so "Student 10" gives "S10" rather than "S1".
 */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words
    .filter((w) => !/^\d+$/.test(w))
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join("");
  const number = words.find((w) => /^\d+$/.test(w)) ?? "";
  return letters + number;
}
