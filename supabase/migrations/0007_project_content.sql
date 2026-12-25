-- The nine projects that were written in the code, now editable in the admin.
insert into public.projects (category, title, subtitle, summary, tags, image, url, demo_url, published, position)
select * from (values
  ('research', 'Beyond Popularity', 'Bias-controlled re-evaluation of HMA-GCA for circRNA–miRNA interaction prediction.', 'Reassessed HMA-GCA, analyzed degree bias and negative sampling, and proposed a more reliable evaluation protocol.', 'Python, PyTorch, GNN, Bioinformatics', '/projects/rna.svg', 'https://github.com/Shimu-I/circrna-mirna-bias-audit', 'https://github.com/Shimu-I/circrna-mirna-bias-audit#readme', true, -9),
  ('research', 'Deepfake Localization', 'Beyond Binary: Explainable AI (XAI) for deepfake detection.', 'Built an interpretable model to localize manipulated regions with visual explanations.', 'Python, OpenCV, XAI', '/projects/deepfake.svg', 'https://github.com/Shimu-I/Beyond-Binary-Deepfake-Detection', 'https://youtu.be/nOJmI-gsr8Y', true, -8),
  ('thesis', 'Beyond the Needle', 'Undergraduate thesis: anemia screening', 'Attention-based multimodal deep learning on fingertip and palm videos, fingernail images and patient data.', 'Deep Learning, Attention, Multimodal', '/projects/anemia.svg', 'https://github.com/Shimu-I/anemia-research', null, true, -7),
  ('software', 'Personal Study Room', 'Offline RAG study assistant', 'Answers questions from your own PDFs with page citations, plus OCR, flashcards and 52 automated tests.', 'Ollama, ChromaDB, Streamlit', '/projects/study.svg', 'https://github.com/Shimu-I/personal-study-room', null, true, -6),
  ('software', 'DocOcto', 'AI-assisted academic writing reviewer', 'Local-first checks for writing and APA citations. 82% precision and 51% recall on 41 paragraphs.', 'Flask, LanguageTool, Ollama', '/projects/dococto.svg', 'https://github.com/Shimu-I/DocOcto', null, true, -5),
  ('software', 'AI Document Analyst', 'Any document to clean Markdown', 'Converts PDF, Office and scanned files with OCR, summaries and token estimates, through web, CLI and API.', 'FastAPI, Tesseract OCR, Docker', '/projects/analyst.svg', 'https://github.com/Shimu-I/ai-document-analyst', null, true, -4),
  ('software', 'Sentiment Analysis', 'RoBERTa web app', 'Classifies text as positive, neutral or negative and shows the softmax scores.', 'PyTorch, Hugging Face, Streamlit', '/projects/sentiment.svg', 'https://github.com/Shimu-I/sentiment_analysis_project', null, true, -3),
  ('software', 'Scribble', 'Story sharing and writing platform', 'JavaFX and MySQL desktop platform with co-authoring, real-time group chat and writing contests.', 'Java, JavaFX, MySQL', '/projects/scribble.svg', 'https://github.com/Shimu-I/scribble_1.0', 'https://www.youtube.com/watch?v=PdtZroIYYjE', true, -2),
  ('software', 'Smart Battery Alert', 'Background battery monitor', 'Sends desktop notifications to keep the charge between 40% and 80%.', 'Python, psutil, plyer', '/projects/battery.svg', 'https://github.com/Shimu-I/smart-battery-alert', null, true, -1)
) as seed (category, title, subtitle, summary, tags, image, url, demo_url, published, position)
where not exists (select 1 from public.projects p where p.title = seed.title);

-- It was only a connection check, and the site never showed it.
update public.projects set published = false where title = 'Test project';
