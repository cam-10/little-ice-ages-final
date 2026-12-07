import type { Contributor } from "../types/site";

/**
 * STUDENT CONTRIBUTORS — shown on the About page.
 * Replace each placeholder with a real name and role, and set placeholder: false.
 * Delete the whole list (export []) to hide the section.
 */
const contributors: Contributor[] = Array.from({ length: 11 }, (_, i) => ({
  id: `student-${i + 1}`,
  name: `Student ${i + 1}`,
  role: "Role / contribution (e.g. maps, dataset, overview, regional blurbs, class video)",
  placeholder: true,
}));

export default contributors;
