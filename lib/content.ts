// Everything written on the Home page. Edit the text here.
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
