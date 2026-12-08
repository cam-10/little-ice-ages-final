import type { Contributor } from "../types/site";

/**
 * STUDENT CONTRIBUTORS — shown on the About page, in the order of the class roster.
 * A role (what each person worked on) can be added to any entry; it is shown under the name.
 * Delete the whole list (export []) to hide the section.
 */
const names = [
  "Sophie Frost",
  "Hector Hinojosa",
  "Gretta Hulbig",
  "Adele Jennings",
  "Ren Kauffunger",
  "Kyren Lam",
  "IQ Linpiyawan",
  "Ethan-Jeffrey Lomo-Tettey",
  "Lucy Pigg",
  "Siyaa Poddar",
  "Cam Puhl",
];

const contributors: Contributor[] = names.map((name) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
  name,
}));

export default contributors;
