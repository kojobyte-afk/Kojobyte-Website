export const mission =
  "To develop practical, innovative and accessible technology solutions that empower individuals, businesses and communities.";

export const vision =
  "To become a leading technology-driven organisation delivering transformative solutions across industries in Africa and beyond.";

export const coreValues: { title: string; description: string }[] = [
  { title: "Innovation", description: "We look for better ways to solve real problems." },
  { title: "Integrity", description: "We are honest about what we build and what it does." },
  { title: "Excellence", description: "We hold our products to a high standard of quality." },
  { title: "Practicality", description: "We build solutions people can use in their everyday work and learning." },
  { title: "Collaboration", description: "We work closely with schools, partners and customers." },
  { title: "Impact", description: "We measure our work by the difference it makes." },
];

export const focusAreas: { title: string; description: string; href: string; linkLabel: string }[] = [
  {
    title: "Software development",
    description: "We design and build the software behind every KOJOBYTE platform.",
    href: "/products/school-management-system",
    linkLabel: "School Management System",
  },
  {
    title: "Artificial intelligence",
    description: "We are applying AI to business operations in KOJOBYTE Nexus, currently under development.",
    href: "/products/kojobyte-nexus",
    linkLabel: "KOJOBYTE Nexus",
  },
  {
    title: "Digital platforms",
    description: "We operate online platforms that deliver content and services to their users.",
    href: "/products/kojobyte-books",
    linkLabel: "KOJOBYTE Books",
  },
  {
    title: "Education technology",
    description: "We combine publishing and technology to support learners and teachers.",
    href: "/products/kojobyte-play",
    linkLabel: "KOJOBYTE Play",
  },
  {
    title: "Business automation",
    description: "We are building tools that reduce repetitive work for businesses.",
    href: "/products/kojobyte-nexus",
    linkLabel: "KOJOBYTE Nexus",
  },
  {
    title: "Technology-enabled services",
    description: "We use technology to improve everyday services such as student transportation.",
    href: "/products/kojobyte-ride",
    linkLabel: "KOJOBYTE Ride",
  },
];

export const enquiryCategories = [
  "General enquiry",
  "Business partnership",
  "Education",
  "Mobility & Transportation",
  "Business Technology",
  "Other",
] as const;

export type EnquiryCategory = (typeof enquiryCategories)[number];
