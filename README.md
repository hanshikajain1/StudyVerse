# 🪐 StudyVerse — Your Personal AI Learning Studio

<p align="center">
  <b>Learn Smarter. Revise Better. Achieve More.</b>
  <br>
  An AI-powered learning platform designed to transform study materials into personalized learning experiences.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-AI%20Powered-8B5CF6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-yellow?style=for-the-badge&logo=javascript" />
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=for-the-badge&logo=google" />
  <img src="https://img.shields.io/badge/Status-MVP-orange?style=for-the-badge" />
</p>

---

## ✨ What is StudyVerse?

Studying often involves switching between multiple tools for reading notes, creating flashcards, preparing for exams, tracking progress, and planning revisions.

**StudyVerse brings these learning activities together in one intelligent workspace.**

It is an AI-powered study platform that helps students convert their existing study materials into interactive learning resources.

Instead of manually creating revision notes and flashcards, students can upload their materials and use AI-powered tools to support their preparation.

The platform also includes an intelligent Study Agent that can understand learning goals and perform study-related actions using available tools.

---

## 🚀 Key Features

### 🤖 1. AI Study Agent
An intelligent assistant powered by Google's Gemini API.

- Understands natural-language study instructions.
- Reads uploaded study materials.
- Generates flashcards through available tools.
- Helps organize exam topics.
- Assists with study planning.
- Uses function calling to execute actions.

### 📚 2. Smart Material Management
Upload your study resources and access them in one place.

Supported formats:
- PDF
- PPTX
- DOCX
- TXT

### 🧠 3. AI Flashcard Generation
Turn study materials into question-and-answer flashcards.

- Generate flashcards from uploaded content.
- Organize cards by topic.
- Practice concepts through active recall.

### 🔄 4. Spaced Repetition
StudyVerse includes an implementation of the SM-2 spaced repetition algorithm.

The revision system helps organize flashcard reviews based on previous performance.

### 📅 5. Personalized Study Planner
Plan your preparation around your exam date.

- Add exam dates.
- Organize study topics.
- Track topic confidence.
- Prioritize weaker topics.
- Generate a seven-day study timetable.

### 📝 6. AI Examiner
Practice your knowledge through different question formats.

- Multiple-choice questions.
- Descriptive questions.
- Coding questions.
- Answer evaluation.

### 👨‍🏫 7. AI Professor
Get explanations of concepts according to your learning level.

Choose between:
- Beginner
- Intermediate
- Advanced

### 📊 8. Learning Dashboard
View important study information in one place.

- Uploaded materials.
- Total flashcards.
- Revision activity.
- Study progress.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | UI and styling |
| JavaScript | Application logic |
| Google Gemini API | AI-powered functionality |
| PDF.js | PDF text extraction |
| JSZip | Document processing |
| LocalStorage | Browser-based data persistence |
| SM-2 Algorithm | Spaced repetition |

---

## ⚙️ Getting Started

### Prerequisites

- A modern web browser.
- Python installed (for local development).
- A Google Gemini API key for AI functionality.

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Open the project

```bash
cd StudyVerse
```

### 3. Start a local server

```bash
python -m http.server 8000
```

### 4. Open in your browser

```text
http://localhost:8000
```

Do not open `index.html` directly. Use a local server.

---

## 🔑 Gemini API Setup

StudyVerse supports a Bring Your Own Key (BYOK) approach.

This means users can connect their own Gemini API key.

1. Visit Google AI Studio.
2. Generate a Gemini API key.
3. Open StudyVerse.
4. Navigate to Settings.
5. Paste your API key.
6. Save and test the connection.

AI-powered functionality requires a valid API key.

**Privacy note:** The API key is stored in the user's browser. Do not use a personal production API key in a public deployment.

---

## 📁 Project Structure

```text
StudyVerse/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   ├── gemini.js
│   └── parsers.js
│
└── README.md
```

### File Responsibilities

- `index.html` — Main application entry point.
- `style.css` — Application styling.
- `app.js` — Main application logic, modules and Study Agent tools.
- `gemini.js` — Gemini API integration and agent function-calling loop.
- `parsers.js` — Uploaded document text extraction.

---

## 🔐 Privacy & Data Storage

StudyVerse currently uses browser-based storage.

- Study data is stored locally in the browser.
- Gemini API keys are stored in browser LocalStorage.
- Study data is not automatically synchronized across devices.
- Clearing browser storage may remove saved application data.

---

## 🗺️ Future Improvements

StudyVerse is an evolving project. Planned improvements include:

- User authentication and individual accounts.
- Cloud synchronization across devices.
- OCR support for scanned documents.
- Improved API key security through a backend proxy.
- Advanced learning analytics.
- Automated testing and broader reliability checks.
- More personalized learning recommendations.

---

## 🎯 Project Vision

The goal of StudyVerse is to make learning more organized, interactive, and personalized.

Rather than simply providing AI-generated answers, the platform aims to help students build better study habits through active recall, spaced repetition, personalized planning, and intelligent assistance.

**The vision: An intelligent learning companion that grows with the student.**

---

## 👩‍💻 Author

**Hanshika Jain**

Engineering Student | AI & Technology Enthusiast

---

<p align="center">
  <b>🪐 StudyVerse — Your Learning Journey, Reimagined.</b>
  <br>
  Made with curiosity and a passion for building useful technology.
</p>
