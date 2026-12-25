import type { Project } from "./projects";

// Everything written on the Home page. Edit the text here.
export const hero = {
  badge: "Aspiring AI & ML Engineer · AI Research",
  first: "Jasmin Sultana",
  last: "Shimu",
  // Words between ** are highlighted.
  intro:
    "I explore and build intelligent systems through **Machine Learning**, **Deep Learning**, and **Artificial Intelligence**. Driven by curiosity, I experiment with data, models, and emerging technologies to turn ideas into practical solutions.",
  focus: [
    "Machine Learning",
    "Deep Learning",
    "NLP & LLMs",
    "Computer Vision",
    "RAG & AI Systems",
  ],
  stats: [
    { value: 11, label: "Software Projects" },
    { value: 3, label: "Research Projects" },
  ],
};

export const education = [
  {
    school: "United International University",
    degree: "B.Sc. in Computer Science and Engineering",
    when: "Oct 2022 – Present",
    result: "CGPA 3.66 / 4.00",
    notes: [
      "Major: Data Science",
      "Thesis: attention-based multimodal deep learning for anemia screening",
    ],
    courses: [
      "Machine Learning",
      "Digital Image Processing",
      "Data Mining",
      "Introduction to Bioinformatics",
    ],
  },
  {
    school: "Dhaka Commerce College",
    degree: "Higher Secondary Certificate",
    when: "2019 – 2021",
  },
  {
    school: "Bashir Uddin Adarsha Higher School",
    degree: "Secondary School Certificate",
    when: "2018 – 2019",
  },
];

export const experience = [
  {
    role: "Machine Learning & Data Science Intern",
    place: "Datheon – AI Systems & Automation Studio",
    when: "Nov 2026 – Dec 2026",
    detail:
      "A four-week virtual, project-based internship: Scikit-learn classification and regression pipelines, a Random Forest and XGBoost churn classifier, and a TF-IDF sentiment classifier.",
  },
  {
    role: "Machine Learning Intern",
    place: "FlyRank AI",
    when: "July 2026 – Present",
    detail:
      "Started with an Anthropic course on Claude and large language models. Now applying embeddings, clustering and classification in assignments and a capstone project.",
  },
  {
    role: "Private Tutor",
    place: "SSC student tutoring",
    when: "Feb 2026 – Present",
    detail:
      "Teaching SSC-level subjects to a student through regular tutoring sessions.",
  },
];

// Each tool shows the picture public/logos/<name in lowercase>.svg
export const tools: [string, string[]][] = [
  [
    "Programming Languages",
    ["Python", "SQL", "C", "C++", "Java", "JavaScript"],
  ],
  [
    "Machine Learning & Data Science",
    [
      "scikit-learn",
      "XGBoost",
      "NumPy",
      "Pandas",
      "SciPy",
      "Matplotlib",
      "Seaborn",
      "Plotly",
      "TF-IDF",
      "UMAP",
    ],
  ],
  [
    "Deep Learning & Computer Vision",
    [
      "TensorFlow",
      "PyTorch",
      "Keras",
      "OpenCV",
      "Hugging Face",
      "RoBERTa",
      "ResNet-18",
      "Xception",
      "EfficientNet",
      "BiLSTM",
      "Self-Attention",
      "Grad-CAM",
    ],
  ],
  [
    "LLM & NLP",
    [
      "RAG",
      "Ollama",
      "ChromaDB",
      "BGE Embeddings",
      "LanguageTool",
      "Tesseract OCR",
      "PyMuPDF",
      "pdfplumber",
      "pypdf",
      "python-docx",
      "LLM Applications",
    ],
  ],
  [
    "Backend & Databases",
    [
      "Flask",
      "FastAPI",
      "Streamlit",
      "JavaFX",
      "TCP Sockets",
      "MySQL",
      "SQLite",
    ],
  ],
  [
    "Tools & Platforms",
    [
      "Git",
      "GitHub",
      "Docker",
      "pytest",
      "Playwright",
      "psutil",
      "plyer",
      "Jupyter",
      "Google Colab",
      "Kaggle",
    ],
  ],
  ["Web Technologies", ["HTML5", "CSS3", "Tailwind CSS"]],
  ["Design Tools", ["Figma", "Photoshop"]],
  ["Operating Systems", ["Linux", "Ubuntu", "Windows"]],
  ["AI Productivity Tools", ["ChatGPT", "Claude", "Gemini", "NotebookLM"]],
];

export const achievements = [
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
];

export const reference = {
  name: "Dr. Jannatun Noor Mukta",
  role: "Associate Professor & Director, Data Science Program",
  place:
    "Department of Computer Science and Engineering, United International University, Dhaka",
};

// Pictures are saved as public/youtube/<handle>.jpg
export const channels = [
  { handle: "IBMTechnology", name: "IBM Technology" },
  { handle: "Green-Code", name: "Green Code" },
  { handle: "TinaHuang1", name: "Tina Huang" },
  { handle: "aishwaryasrinivasan", name: "Aishwarya Srinivasan" },
  { handle: "MarinaWyssAI", name: "Marina Wyss" },
  { handle: "DataWithBaraa", name: "Data with Baraa" },
  { handle: "stanfordonline", name: "Stanford Online" },
  { handle: "HauntingTube", name: "Haunting Tube" },
];

// Projects from the CV. Entries added in Supabase are shown after these.
export const projects: Project[] = [
  {
    title: "Beyond Popularity",
    subtitle:
      "Bias-controlled re-evaluation of HMA-GCA for circRNA–miRNA interaction prediction.",
    summary:
      "Reassessed HMA-GCA, analyzed degree bias and negative sampling, and proposed a more reliable evaluation protocol.",
    tags: ["Python", "PyTorch", "GNN", "Bioinformatics"],
    groups: ["Research", "ML / AI"],
    image: "/projects/rna.svg",
    links: [
      {
        label: "View Code",
        url: "https://github.com/Shimu-I/circrna-mirna-bias-audit",
      },
      {
        label: "Learn More",
        url: "https://github.com/Shimu-I/circrna-mirna-bias-audit#readme",
      },
    ],
  },
  {
    title: "Deepfake Localization",
    subtitle: "Beyond Binary: Explainable AI (XAI) for deepfake detection.",
    summary:
      "Built an interpretable model to localize manipulated regions with visual explanations.",
    tags: ["Python", "OpenCV", "XAI"],
    groups: ["Research", "ML / AI", "Computer Vision"],
    image: "/projects/deepfake.svg",
    links: [
      {
        label: "View Code",
        url: "https://github.com/Shimu-I/Beyond-Binary-Deepfake-Detection",
      },
      { label: "Learn More", url: "https://youtu.be/nOJmI-gsr8Y" },
    ],
  },
  {
    title: "Beyond the Needle",
    subtitle: "Undergraduate thesis: anemia screening",
    summary:
      "Attention-based multimodal deep learning on fingertip and palm videos, fingernail images and patient data.",
    tags: ["Deep Learning", "Attention", "Multimodal"],
    groups: ["Research", "ML / AI", "Computer Vision"],
    image: "/projects/anemia.svg",
    links: [
      { label: "View Code", url: "https://github.com/Shimu-I/anemia-research" },
    ],
  },
  {
    title: "Personal Study Room",
    subtitle: "Offline RAG study assistant",
    summary:
      "Answers questions from your own PDFs with page citations, plus OCR, flashcards and 52 automated tests.",
    tags: ["Ollama", "ChromaDB", "Streamlit"],
    groups: ["Software", "ML / AI"],
    image: "/projects/study.svg",
    links: [
      {
        label: "View Code",
        url: "https://github.com/Shimu-I/personal-study-room",
      },
    ],
  },
  {
    title: "DocOcto",
    subtitle: "AI-assisted academic writing reviewer",
    summary:
      "Local-first checks for writing and APA citations. 82% precision and 51% recall on 41 paragraphs.",
    tags: ["Flask", "LanguageTool", "Ollama"],
    groups: ["Software", "ML / AI"],
    image: "/projects/dococto.svg",
    links: [{ label: "View Code", url: "https://github.com/Shimu-I/DocOcto" }],
  },
  {
    title: "AI Document Analyst",
    subtitle: "Any document to clean Markdown",
    summary:
      "Converts PDF, Office and scanned files with OCR, summaries and token estimates, through web, CLI and API.",
    tags: ["FastAPI", "Tesseract OCR", "Docker"],
    groups: ["Software", "ML / AI"],
    image: "/projects/analyst.svg",
    links: [
      {
        label: "View Code",
        url: "https://github.com/Shimu-I/ai-document-analyst",
      },
    ],
  },
  {
    title: "Sentiment Analysis",
    subtitle: "RoBERTa web app",
    summary:
      "Classifies text as positive, neutral or negative and shows the softmax scores.",
    tags: ["PyTorch", "Hugging Face", "Streamlit"],
    groups: ["Software", "ML / AI"],
    image: "/projects/sentiment.svg",
    links: [
      {
        label: "View Code",
        url: "https://github.com/Shimu-I/sentiment_analysis_project",
      },
    ],
  },
  {
    title: "Scribble",
    subtitle: "Story sharing and writing platform",
    summary:
      "JavaFX and MySQL desktop platform with co-authoring, real-time group chat and writing contests.",
    tags: ["Java", "JavaFX", "MySQL"],
    groups: ["Software"],
    image: "/projects/scribble.svg",
    links: [
      { label: "View Code", url: "https://github.com/Shimu-I/scribble_1.0" },
      {
        label: "Learn More",
        url: "https://www.youtube.com/watch?v=PdtZroIYYjE",
      },
    ],
  },
  {
    title: "Smart Battery Alert",
    subtitle: "Background battery monitor",
    summary:
      "Sends desktop notifications to keep the charge between 40% and 80%.",
    tags: ["Python", "psutil", "plyer"],
    groups: ["Software", "Others"],
    image: "/projects/battery.svg",
    links: [
      {
        label: "View Code",
        url: "https://github.com/Shimu-I/smart-battery-alert",
      },
    ],
  },
];
