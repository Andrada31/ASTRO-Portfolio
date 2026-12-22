/*
 * Facts about me that appear in more than one place on the site.
 * Edit them here and every section picks up the change.
 */

/** Shown as a badge in the hero and repeated in the Contact section. */
export const openTo = {
  /** Reads after "Open to …" in the hero. */
  roles: "frontend & AI roles",
  where: "Timișoara or remote",
};

/** The PDF in public/cv/. Replace that file to update the CV. */
export const cvHref = "/ASTRO-Portfolio/cv/Andrada-Paraczki-CV.pdf";

export type TimelineKind = "work" | "education" | "volunteer";

/** Marker icons. Each kind has its own by default. */
export type TimelineIcon = TimelineKind | "telescope";

export interface TimelineEntry {
  kind: TimelineKind;
  /** Overrides the kind's default marker icon. */
  icon?: TimelineIcon;
  /** Shown above the title, e.g. "07/2025 – present". */
  dates: string;
  title: string;
  place: string;
  description: string;
}

/** Oldest first, so the timeline ends at the present. */
export const timeline: TimelineEntry[] = [
  {
    kind: "education",
    dates: "10/2022 – 07/2025",
    title: "BSc, Computer Science",
    place: "West University of Timișoara",
    description:
      "Taught in English. My thesis applied transfer learning to detect and classify deep-space objects, and I presented it at the Timișoara Students Research Hub.",
  },
  {
    kind: "work",
    dates: "03/2023 – 10/2023",
    title: "Frontend Developer Intern",
    place: "West University of Timișoara · Digital Transformation and Data Analysis",
    description:
      "Maintained and updated content across several academic websites, and helped design small project pages and components.",
  },
  {
    kind: "work",
    dates: "11/2023 – present",
    title: "Frontend Developer",
    place: "West University of Timișoara · Digital Transformation and Data Analysis",
    description:
      "I design and build the university's academic platforms, such as NEXUS and Intranet UVT, from the UI/UX prototype to the React and Next.js frontend. I also build institutional websites in WordPress, including FSGC, Pădurea UVT, Career Days and CISR.",
  },
  {
    kind: "volunteer",
    icon: "telescope",
    dates: "06/2025 – present",
    title: "Planetarium Guide",
    place: "West University of Timișoara · Faculty of Physics",
    description:
      "Completed a year-long astrophysics course to become a guide. I lead and manage planetarium visits and maintain the planetarium's website.",
  },
  {
    kind: "education",
    dates: "09/2025 – 09/2026",
    title: "MSc, AI & Distributed Computing (Year 1)",
    place: "West University of Timișoara",
    description:
      "Completed the first year of coursework in AI and distributed computing, then moved to Digital Media and Web Development at Politehnica University Timișoara to focus my studies on the web and UI work I do professionally.",
  },
  {
    kind: "education",
    dates: "09/2026 – present",
    title: "MSc, Digital Media & Web Development",
    place: "Politehnica University Timișoara",
    description:
      "Master's studies in digital media and web development.",
  },
];
