import { cleanShape } from "./shape";

// What the Home page shows below the top. Edited at /admin/home.
// Every value is text, so one kind of form row can edit any list.

export const journeyIcons = {
  teaching: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6",
  code: "M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",
  chart: "M3 20h18M6 20v-7M12 20V4M18 20V9",
  work: "M3 8h18v12H3zM9 8V5h6v3M3 13h18",
  research:
    "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3",
};

export const sectionNames = {
  education: "Education",
  experience: "Experience",
  tools: "Tools",
  achievements: "Achievements",
  reference: "Reference",
  interests: "YouTube channels",
};
export type SectionId = keyof typeof sectionNames;

// Each list, the parts of an entry, and how many entries it may hold.
export const lists = {
  education: {
    max: 8,
    keys: ["school", "degree", "when", "result", "notes", "courses", "logo"],
  },
  experience: { max: 6, keys: ["role", "place", "when", "detail", "icon"] },
  tools: { max: 16, keys: ["group", "tab", "about", "names"] },
  logos: { max: 60, keys: ["name", "picture"] },
  achievements: { max: 12, keys: ["icon", "title", "detail"] },
  references: {
    max: 6,
    keys: ["name", "role", "place", "initials", "email", "phone"],
  },
  channels: { max: 24, keys: ["name", "handle", "picture"] },
} as const;

// whose cards can be reshaped in the preview
export const shapeable = ["education", "achievements", "references"];

type Entry<K extends keyof typeof lists> = Record<
  (typeof lists)[K]["keys"][number],
  string
> & { shape?: string };
export type Section = {
  id: SectionId;
  show: string;
  tag: string;
  title: string;
  sub: string;
};
export type Home = { sections: Section[]; favourites: string } & {
  [K in keyof typeof lists]: Entry<K>[];
};

// Shown until something else is published.
export const defaultHome: Home = {
  sections: [
    {
      id: "education",
      show: "yes",
      tag: "Education",
      title: "My **Education**",
      sub: "Where I have studied and what I focused on.",
    },
    {
      id: "experience",
      show: "yes",
      tag: "Experience",
      title: "Work **Experience**",
      sub: "Professional experience and continuous learning.",
    },
    {
      id: "tools",
      show: "yes",
      tag: "Toolkit",
      title: "Tools I Have **Used**",
      sub: "Technologies, frameworks and tools I have explored through learning and building.",
    },
    {
      id: "achievements",
      show: "yes",
      tag: "Achievements",
      title: "My **Achievements**",
      sub: "Recognition from my time at university.",
    },
    {
      id: "reference",
      show: "yes",
      tag: "Reference",
      title: "Academic **Reference**",
      sub: "A teacher who knows my work.",
    },
    {
      id: "interests",
      show: "yes",
      tag: "YouTube",
      title: "My Favourite **YouTube** Channels",
      sub: "I watch them every single day.",
    },
  ],
  education: [
    {
      school: "United International University",
      degree: "B.Sc. in Computer Science and Engineering",
      when: "Oct 2022 – Feb 2027",
      result: "",
      notes:
        "Major: Data Science\nThesis: attention-based multimodal deep learning for anemia screening\nGraduation: February 2027",
      courses:
        "Machine Learning, Digital Image Processing, Data Mining, Introduction to Bioinformatics",
      logo: "",
    },
    {
      school: "Dhaka Commerce College",
      degree: "Higher Secondary Certificate",
      when: "2019 – 2021",
      result: "",
      notes: "",
      courses: "",
      logo: "",
    },
    {
      school: "Bashir Uddin Adarsha Higher School",
      degree: "Secondary School Certificate",
      when: "2018 – 2019",
      result: "",
      notes: "",
      courses: "",
      logo: "",
    },
  ],
  experience: [
    {
      role: "Machine Learning & Data Science Intern",
      place: "Datheon – AI Systems & Automation Studio",
      when: "Nov 2026 – Dec 2026",
      detail:
        "A four-week virtual, project-based internship: Scikit-learn classification and regression pipelines, a Random Forest and XGBoost churn classifier, and a TF-IDF sentiment classifier.",
      icon: "chart",
    },
    {
      role: "Machine Learning Intern",
      place: "FlyRank AI",
      when: "July 2026 – Present",
      detail:
        "Started with an Anthropic course on Claude and large language models. Now applying embeddings, clustering and classification in assignments and a capstone project.",
      icon: "code",
    },
    {
      role: "Private Tutor",
      place: "Self-Employed – SSC student tutoring",
      when: "Feb 2026 – Present",
      detail:
        "Teaching SSC-level subjects to a student through regular tutoring sessions.",
      icon: "teaching",
    },
  ],
  tools: [
    {
      group: "Programming Languages",
      tab: "Languages",
      about: "Core languages I write in.",
      names: "Python, SQL, C, C++, Java, JavaScript",
    },
    {
      group: "Machine Learning & Data Science",
      tab: "ML & Data Science",
      about: "Data analysis, modeling and insights.",
      names:
        "scikit-learn, XGBoost, NumPy, Pandas, SciPy, Matplotlib, Seaborn, Plotly, TF-IDF, UMAP",
    },
    {
      group: "Deep Learning & Computer Vision",
      tab: "DL & CV",
      about: "Deep learning and computer vision.",
      names:
        "TensorFlow, PyTorch, Keras, OpenCV, Hugging Face, RoBERTa, ResNet-18, Xception, EfficientNet, BiLSTM, Self-Attention, Grad-CAM",
    },
    {
      group: "LLM & NLP",
      tab: "LLM & NLP",
      about: "Language models, RAG and documents.",
      names:
        "RAG, Ollama, ChromaDB, BGE Embeddings, LanguageTool, Tesseract OCR, PyMuPDF, pdfplumber, pypdf, python-docx, LLM Applications",
    },
    {
      group: "Backend & Databases",
      tab: "Backend",
      about: "Backend frameworks and databases.",
      names: "Flask, FastAPI, Streamlit, JavaFX, TCP Sockets, MySQL, SQLite",
    },
    {
      group: "Tools & Platforms",
      tab: "Development",
      about: "Build, test and collaborate.",
      names:
        "Git, GitHub, Docker, pytest, Playwright, psutil, plyer, Jupyter, Google Colab, Kaggle",
    },
    {
      group: "Web Technologies",
      tab: "Web",
      about: "Technologies for the web.",
      names: "HTML5, CSS3, Tailwind CSS",
    },
    {
      group: "Design Tools",
      tab: "Design",
      about: "Design and prototyping.",
      names: "Figma, Photoshop",
    },
    {
      group: "Operating Systems",
      tab: "OS",
      about: "Systems I work on.",
      names: "Linux, Ubuntu, Windows",
    },
    {
      group: "AI Productivity Tools",
      tab: "Productivity",
      about: "AI tools that speed up my work.",
      names: "ChatGPT, Claude, Gemini, NotebookLM",
    },
  ],
  favourites: "Python, Claude, PyTorch, scikit-learn, GitHub",
  logos: [],
  achievements: [
    {
      icon: "🏆",
      title: "4th Runner-Up, UIU CSE Project Show",
      detail:
        "Advanced OOP Laboratory, Spring 2025. Team SpongeBob, for the story platform Scribble.",
    },
    {
      icon: "🎓",
      title: "50% Academic Scholarship",
      detail: "One trimester at UIU, for being in the top 6% of students.",
    },
    {
      icon: "⭐",
      title: "25% Academic Scholarship",
      detail: "Six trimesters at UIU, for being in the top 10% of students.",
    },
  ],
  references: [
    {
      initials: "JN",
      name: "Dr. Jannatun Noor Mukta",
      role: "Associate Professor & Director, Data Science Program",
      place:
        "Department of Computer Science and Engineering\nUnited International University, Dhaka, Bangladesh",
      email: "jannatun@cse.uiu.ac.bd",
      phone: "+880 1911058877",
    },
  ],
  channels: [
    {
      name: "IBM Technology",
      handle: "IBMTechnology",
      picture: "/youtube/IBMTechnology.jpg",
    },
    {
      name: "Green Code",
      handle: "Green-Code",
      picture: "/youtube/Green-Code.jpg",
    },
    {
      name: "Tina Huang",
      handle: "TinaHuang1",
      picture: "/youtube/TinaHuang1.jpg",
    },
    {
      name: "Aishwarya Srinivasan",
      handle: "aishwaryasrinivasan",
      picture: "/youtube/aishwaryasrinivasan.jpg",
    },
    {
      name: "Marina Wyss",
      handle: "MarinaWyssAI",
      picture: "/youtube/MarinaWyssAI.jpg",
    },
    {
      name: "Data with Baraa",
      handle: "DataWithBaraa",
      picture: "/youtube/DataWithBaraa.jpg",
    },
    {
      name: "Stanford Online",
      handle: "stanfordonline",
      picture: "/youtube/stanfordonline.jpg",
    },
    {
      name: "Haunting Tube",
      handle: "HauntingTube",
      picture: "/youtube/HauntingTube.jpg",
    },
  ],
};

// Used for a school that has no logo of its own chosen in the admin.
const schoolLogos: Record<string, string> = {
  "united international university": "/schools/uiu.webp",
  "dhaka commerce college": "/schools/dhaka-commerce-college.webp",
  "bashir uddin adarsha higher school": "/schools/bashir-uddin-adarsha.webp",
};
export const schoolLogo = (e: { school: string; logo: string }) =>
  e.logo || schoolLogos[e.school.toLowerCase()] || "";

// Items typed on one line, separated by commas.
export const commas = (text: string) =>
  text
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

const safePicture = /^(https?:\/\/|\/(?![/\\]))/i;

// Makes anything that was typed or stored safe to draw. Missing parts come
// from the default; a message says what is wrong.
export function cleanHome(input: unknown): { value: Home; error?: string } {
  const from = { ...defaultHome, ...(input as Partial<Home>) };
  let error: string | undefined;
  const text = (v: unknown, max = 1500) =>
    String(v ?? "")
      .trim()
      .slice(0, max);
  const rows = (v: unknown) =>
    (Array.isArray(v) ? v : []) as Record<string, unknown>[];

  const value = {} as Home;
  // Every section is always there, once, in the order chosen.
  const typed = [...rows(from.sections), ...defaultHome.sections];
  value.sections = [];
  for (const s of typed) {
    const id = String(s?.id) as SectionId;
    if (!Object.hasOwn(sectionNames, id)) continue;
    if (value.sections.some((x) => x.id === id)) continue;
    value.sections.push({
      id,
      show: s.show === "no" ? "no" : "yes",
      tag: text(s.tag, 40),
      title: text(s.title, 100),
      sub: text(s.sub, 250),
    });
  }
  value.favourites = text(from.favourites, 500);
  for (const [name, { max, keys }] of Object.entries(lists)) {
    const list = rows(from[name as keyof typeof lists])
      .slice(0, max)
      .map((row) => {
        const entry: Record<string, string> = Object.fromEntries(
          keys.map((k) => [k, text(row?.[k])]),
        );
        const shape = shapeable.includes(name) && cleanShape(row?.shape);
        if (shape) entry.shape = shape;
        return entry;
      })
      // an entry with nothing written in it is not shown
      .filter((row) =>
        Object.entries(row).some(
          ([k, v]) => k !== "icon" && k !== "shape" && v,
        ),
      );
    for (const row of list)
      if (row.picture && !safePicture.test(row.picture)) {
        error ??= `The picture of “${row.name}” must start with https:// or /.`;
        row.picture = "";
      }
    Object.assign(value, { [name]: list });
  }
  for (const e of value.education)
    if (e.logo && !safePicture.test(e.logo)) {
      error ??= `The logo of “${e.school}” must start with https:// or /.`;
      e.logo = "";
    }
  for (const e of value.experience)
    if (!Object.hasOwn(journeyIcons, e.icon)) e.icon = "work";
  return { value, error };
}
