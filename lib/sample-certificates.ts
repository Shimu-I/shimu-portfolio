import type { Certificate } from "@/components/CertificateGallery";

// Made-up entries, with the text and certificate art of the supplied design,
// so the page is not empty. Each one is labelled "Sample" and has no link. The
// first certificate added in the admin replaces them all.
const domains = ["Machine Learning", "Data Science", "Python", "AI & LLMs"];
// title, issuer, date, filter, icon, subtitle when it differs from the filter
const rows = [
  ["Machine Learning Specialization", "Coursera", "Mar 2025", 0, "∞"],
  [
    "Deep Learning Fundamentals",
    "Google Cloud",
    "Feb 2025",
    0,
    "G",
    "Deep Learning",
  ],
  [
    "Introduction to Computer Vision",
    "Udemy",
    "Jan 2025",
    0,
    "U",
    "Computer Vision",
  ],
  ["Probabilistic Machine Learning", "Pearson", "Dec 2024", 0, "P"],
  ["Data Science with Python", "DataCamp", "Nov 2024", 1, "D"],
  ["Data Analysis and Visualization", "Coursera", "Oct 2024", 1, "C"],
  ["Statistics for Data Science", "Kaggle Learn", "Sep 2024", 1, "K"],
  ["Python for Everybody", "Coursera", "Aug 2024", 2, "C"],
  ["Advanced Python Programming", "Udemy", "Jul 2024", 2, "P"],
  ["Clean Code in Python", "Codecademy", "Jun 2024", 2, "</>"],
  ["Introduction to LLMs", "OpenAI", "May 2024", 3, "✺"],
  ["Building with Hugging Face", "Hugging Face", "Apr 2024", 3, "🤗"],
] as const;

export const sampleCertificates: Certificate[] = rows.map(
  ([title, issuer, issued, domain, icon, label], i) => ({
    id: "sample-" + i,
    title,
    issuer,
    issued,
    category: domains[domain],
    label,
    icon,
    summary: "",
    url: null,
    // the design shows art for its first six
    image: i < 6 ? `/samples/certificate-${i + 1}.jpg` : null,
    sample: true,
  }),
);

// The three counts exactly as the design shows them.
export const sampleCounts = [12, 5, 8] as const;
