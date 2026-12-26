// Dummy text for the "Read More" window, marked "Sample" there. Whatever is
// typed for a project in the admin replaces it.
type Text = Record<string, string>;

const byTitle: Record<string, Text> = {
  "Beyond Popularity": {
    problem:
      "Many circRNA and miRNA interaction models report very high scores. Part of that can come from popular nodes, which appear in many known pairs and are easy to guess.\nThis makes it hard to tell what a model has really learned.",
    solution:
      "The model is tested again under fairer conditions.\nNegative pairs are chosen to match how often each node appears, and a simple popularity baseline is compared beside it.",
    features:
      "- Degree-matched negative sampling\n- A popularity-only baseline for comparison\n- Repeated runs with fixed random seeds\n- Clear tables and plots of the results",
    limitations:
      "- Uses only the interaction pairs that are publicly known\n- Unknown pairs may still be real interactions\n- Training many repeated runs takes time",
    future_work:
      "- Test on more datasets\n- Add sequence features of the RNAs\n- Share the protocol as a small package",
    outcome:
      "A clearer picture of how much of the score comes from real patterns.\nThe evaluation steps are written down so others can repeat them.",
    extra1:
      "Keeping the comparison fair was the hardest part, because a small change in sampling could move the results a lot.",
    extra2:
      "A high score is only the start of the question. A strong baseline and careful test design matter as much as the model.",
  },
  "Deepfake Localization": {
    problem:
      "Most detectors only say whether an image is real or fake.\nThey do not show which part was changed, so people find the answer hard to trust.",
    solution:
      "The model predicts the manipulated region as well as the label.\nA heat map is drawn over the face to show where it looked.",
    features:
      "- Real or fake prediction\n- Highlighted manipulated regions\n- Visual explanations for each result\n- Simple scripts to run on new images",
    limitations:
      "- Heavily compressed images are harder to judge\n- New editing methods may be missed\n- Works on still frames, not sound",
    future_work:
      "- Check whole videos across frames\n- Train on more kinds of manipulation\n- Build a small web demo",
    outcome:
      "An explainable prototype that shows its reasoning beside each answer, which makes mistakes easier to spot.",
    extra1:
      "Explanations can look convincing and still be wrong, so they had to be checked against known edited regions.",
    extra2: "Explaining a model needs as much testing as the model itself.",
  },
  "Beyond the Needle": {
    problem:
      "Checking for anemia usually needs a blood sample.\nThat takes a clinic visit and a needle, which many people put off.",
    solution:
      "The thesis studies screening from fingertip and palm videos, fingernail images and basic patient data, combined with attention.",
    features:
      "- Video, image and patient data together\n- Attention to weigh each input\n- Screening without a needle\n- Easy to read result for each person",
    limitations:
      "- A screening aid, not a medical diagnosis\n- Lighting and camera quality affect the input\n- Needs data from more people and places",
    future_work:
      "- Collect a wider dataset\n- Try lighter models for phones\n- Study results with health workers",
    outcome:
      "A working research pipeline that compares single inputs with the combined model.",
    extra1:
      "Bringing videos, images and patient records into one model, while keeping each person's data together, took careful work.",
    extra2: "Clean data and honest splits matter more than a bigger network.",
  },
  "Personal Study Room": {
    problem:
      "Students keep many PDFs and lose time looking for one answer.\nIt is also hard to check where an answer came from.",
    solution:
      "A study assistant that runs on your own computer, reads your PDFs and answers with the page it used.",
    features:
      "- Questions and answers with page citations\n- OCR for scanned pages\n- Flashcards made from your notes\n- Works without sending files online",
    limitations:
      "- Large files take longer to prepare\n- Answers depend on the quality of the scan\n- A small local model can miss details",
    future_work:
      "- Support for more file types\n- Progress tracking for flashcards\n- A simpler one-click setup",
    outcome:
      "One place to read, ask and revise, with every answer easy to check in the source.",
    extra1:
      "Making answers quick on an ordinary laptop while keeping the citations correct.",
    extra2:
      "Good retrieval matters more than a large model, and tests make changes much safer.",
  },
  DocOcto: {
    problem:
      "Checking grammar, style and APA citations by hand is slow.\nOnline checkers often need the whole paper to be uploaded.",
    solution:
      "A local-first reviewer that checks writing and citations and explains each suggestion beside the text.",
    features:
      "- Grammar and style suggestions\n- APA citation checks\n- A short reason for each issue\n- The paper stays on your computer",
    limitations:
      "- Focused on English writing\n- Some suggestions need a human decision\n- Unusual reference types may be missed",
    future_work:
      "- More citation styles\n- Support for longer documents\n- Export a review report",
    outcome:
      "A helpful first review that catches common mistakes before a person reads the paper.",
    extra1: "Reducing false alarms without hiding real problems.",
    extra2:
      "A suggestion is only useful when the writer understands why it was made.",
  },
  "AI Document Analyst": {
    problem:
      "Text locked inside PDFs, Office files and scans is hard to reuse.\nCopying it by hand breaks the headings and tables.",
    solution:
      "A converter that turns many kinds of files into clean Markdown, with OCR when a page is only a picture.",
    features:
      "- PDF, Office and scanned files\n- OCR for image pages\n- Summaries and token estimates\n- Web page, command line and API",
    limitations:
      "- Very complex tables may need fixing\n- Handwriting is not read well\n- Large files take more time",
    future_work:
      "- Better table detection\n- Batch conversion of folders\n- More languages for OCR",
    outcome:
      "One simple path from a messy file to text that is ready to read or reuse.",
    extra1:
      "Every file type behaved differently, so each needed its own handling.",
    extra2:
      "A shared core with thin web, command line and API layers keeps a project easy to maintain.",
  },
  "Sentiment Analysis": {
    problem:
      "Reading a large number of comments by hand to see how people feel takes too long.",
    solution:
      "A web app that classifies each text as positive, neutral or negative using a RoBERTa model.",
    features:
      "- Three clear classes\n- Softmax score for each class\n- Instant result in the browser\n- Simple one-box interface",
    limitations:
      "- Sarcasm is often misread\n- Mainly for short English text\n- Mixed feelings get one label only",
    future_work:
      "- Upload a file of many comments\n- Charts of the overall mood\n- Support for Bangla text",
    outcome:
      "A small working demo that shows both the label and how sure the model is.",
    extra1:
      "Neutral text was the hardest to separate from mildly positive or negative text.",
    extra2: "Showing the scores helps people judge when not to trust a label.",
  },
  Scribble: {
    problem:
      "Writers who want to create a story together often pass files back and forth and lose track of changes.",
    solution:
      "A desktop platform where people write, share and join contests in one place.",
    features:
      "- Co-authoring on a story\n- Real-time group chat\n- Writing contests\n- Reading and sharing stories",
    limitations:
      "- Desktop only\n- Needs a MySQL database to be set up\n- Designed for small groups",
    future_work:
      "- A web and mobile version\n- Version history for each chapter\n- Comments on single lines",
    outcome:
      "A complete desktop application that joins writing, chatting and contests.",
    extra1:
      "Keeping chat and shared writing in step for several people at once.",
    extra2: "Planning the database early saves a lot of rework later.",
  },
  "Smart Battery Alert": {
    problem:
      "Leaving a laptop plugged in all day, or letting it run flat, wears the battery faster.",
    solution:
      "A small background program that reminds you when to plug in and when to unplug.",
    features:
      "- Alert when the charge is low\n- Alert when it is high enough\n- Runs quietly in the background\n- Very light on the computer",
    limitations:
      "- It can only remind, not stop charging\n- Notifications depend on system settings",
    future_work:
      "- Let people choose their own limits\n- A tray icon with the current level\n- Start automatically with the computer",
    outcome:
      "A simple habit helper that does its job without needing attention.",
    extra1:
      "Sending a reminder at the right time without repeating it too often.",
    extra2:
      "Small tools still need care for the details people notice every day.",
  },
};

// a project added later
const other: Text = {
  problem:
    "The task takes a long time to do by hand, and mistakes are easy to miss.\nPeople need a quicker and clearer way.",
  solution:
    "A small tool that does the main steps and shows the result in a simple form.",
  features: "- Simple interface\n- Fast results\n- Clear output",
  limitations:
    "- Tested on a small set of examples\n- Needs more work for everyday use",
  future_work: "- More options\n- A mobile friendly version",
  outcome: "A working prototype that shows the idea is useful.",
  extra1: "Keeping it simple while still handling unusual input.",
  extra2: "Planning, testing and improving one step at a time.",
};

const role =
  "- Planned the approach\n- Built the main parts\n- Tested and documented the work";

// more dummy lines under each, so there is something to scroll
const more: Text = {
  problem:
    "It usually starts as a small annoyance and grows as the number of files, people or cases goes up.\n- The same steps are repeated again and again\n- Results differ from one person to another\n- It is hard to check the work later",
  solution:
    "The work is split into small steps, so each one can be tested on its own.\n- Read and clean the input\n- Run the main method\n- Show the result with a short explanation\nThe first version was kept simple and improved after trying it on real examples.",
  features:
    "- Clear messages when something goes wrong\n- Settings that are easy to change\n- Results that can be saved and shared\n- Runs on an ordinary laptop\n- Automated tests for the main steps",
  limitations:
    "- Not yet tried by a large number of users\n- Speed drops with very large inputs\n- Some unusual cases need checking by hand\nThese are written down so the next version can deal with them one by one.",
  future_work:
    "- Gather feedback from more users\n- Improve speed and memory use\n- Write a short guide with examples\n- Add more tests for unusual input",
  outcome:
    "The main goal was reached and the project can be run from start to end.\n- A working version with a clear interface\n- Notes on what worked and what did not\n- A base that is easy to build on",
  extra1:
    "Small details took more time than expected.\n- Handling messy input\n- Keeping the design simple while adding features\n- Finding the cause of errors that only appeared sometimes",
  extra2:
    "- Break a big task into small parts\n- Test early and often\n- Write things down while they are fresh\n- Ask what the user really needs before adding more",
};

// grouped from each project's own tags
const stacks: Text = {
  "Beyond Popularity":
    "AI and data: PyTorch, GNN, Bioinformatics\nBackend: Python",
  "Deepfake Localization": "AI and data: OpenCV, XAI\nBackend: Python",
  "Beyond the Needle":
    "AI and data: Deep Learning, Attention, Multimodal\nBackend: Python",
  "Personal Study Room":
    "Frontend: Streamlit\nBackend: Python\nAI and data: Ollama, ChromaDB",
  DocOcto: "Backend: Flask, Python\nAI and data: Ollama, LanguageTool",
  "AI Document Analyst":
    "Backend: FastAPI, Python\nAI and data: Tesseract OCR\nDeployment: Docker",
  "Sentiment Analysis":
    "Frontend: Streamlit\nBackend: Python\nAI and data: PyTorch, Hugging Face",
  Scribble: "Frontend: JavaFX\nBackend: Java\nDatabase: MySQL",
  "Smart Battery Alert": "Backend: Python\nLibraries: psutil, plyer",
};

export function sampleText(title: string, column: string) {
  if (column === "tech_stack") return stacks[title] ?? "";
  if (column === "role") return role;
  const text = (byTitle[title] ?? other)[column];
  return text ? `${text}\n${more[column]}` : "";
}

// highlight tiles, taken from each project's description
export const sampleTiles: Record<string, [string, string][]> = {
  "Beyond Popularity": [
    ["Bias", "controlled re-evaluation"],
    ["GNN", "circRNA and miRNA links"],
  ],
  "Deepfake Localization": [
    ["XAI", "explains each result"],
    ["Heat map", "shows the changed region"],
  ],
  "Beyond the Needle": [
    ["Thesis", "anemia screening"],
    ["Video", "and image inputs"],
  ],
  "Personal Study Room": [
    ["Cited", "answers with page numbers"],
    ["52", "automated tests"],
    ["OCR", "reads scanned pages"],
    ["Local", "files stay on your PC"],
  ],
  DocOcto: [
    ["82%", "precision"],
    ["51%", "recall"],
    ["41", "paragraphs tested"],
    ["Local", "first checks"],
  ],
  "AI Document Analyst": [
    ["OCR", "for scanned files"],
    ["3", "ways in: web, CLI and API"],
    ["Markdown", "clean output"],
  ],
  "Sentiment Analysis": [
    ["3", "sentiment classes"],
    ["RoBERTa", "language model"],
    ["Softmax", "scores shown"],
  ],
  Scribble: [
    ["Live", "group chat"],
    ["Team", "co-authoring"],
    ["Contests", "for writers"],
  ],
  "Smart Battery Alert": [
    ["40-80%", "healthy charge range"],
    ["Alerts", "on the desktop"],
  ],
};

export const sampleFacts: Record<string, string> = {
  status: "Completed",
  timeline: "2025",
};
