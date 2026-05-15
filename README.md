# AI Interview Coach & ATS Resume Analyzer

## Overview

AI Interview Coach & ATS Resume Analyzer is an AI-powered web application designed to help students and job seekers improve their resumes and prepare for interviews effectively. The system analyzes resumes for ATS compatibility, compares resumes against job descriptions, identifies missing keywords, and generates personalized interview questions using Generative AI.

The platform combines resume parsing, ATS scoring, keyword analysis, and AI-driven interview preparation into a single interactive dashboard.

---

# Features

* ATS Resume Analysis
* Resume vs Job Description Matching
* Keyword Extraction & Missing Keyword Detection
* AI-Generated Technical Interview Questions
* HR & Behavioral Interview Questions
* Project-Based Question Generation
* Resume Strength & Improvement Suggestions
* Section-wise Resume Evaluation
* PDF & DOCX Resume Upload Support
* Interactive Dashboard UI

---

# Technology Stack

| Layer            | Technology                         |
| ---------------- | ---------------------------------- |
| Frontend         | React.js (CRA)                     |
| Backend          | Node.js + Express.js               |
| AI Integration   | Groq API (Llama 3.3 70B Versatile) |
| Resume Parsing   | react-pdftotext, Mammoth.js        |
| State Management | React Hooks                        |
| Deployment       | Vercel / Render                    |

---

# Project Architecture

The system follows a modular architecture consisting of:

1. Frontend Layer

   * Handles user interaction, file uploads, dashboard rendering, and result visualization.

2. Backend Layer

   * Processes API requests and manages communication with the AI model.

3. AI Processing Layer

   * Performs ATS analysis, keyword matching, and interview question generation.

---

# Installation

## Clone the Repository

```bash
git clone <repository-url>
cd ai-interview-coach
```

---

# Install Dependencies

## Frontend

```bash
npm install
```

## Backend

```bash
cd backend
npm install
```

---

# Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_GROQ_API_KEY=your_groq_api_key
```

---

# Run the Project

## Frontend

```bash
npm start
```

## Backend

```bash
node server.js
```

---

# Working Flow

1. User uploads a resume.
2. Resume text is extracted from PDF/DOCX files.
3. User optionally adds a job description.
4. Resume and JD are sent to the AI model.
5. AI generates ATS scores and interview questions.
6. Results are displayed on the dashboard.

---

# Modules

## Resume Parsing Module

Extracts text content from uploaded resumes using PDF and DOCX parsing libraries.

## ATS Analysis Module

Evaluates resume quality, formatting, keyword relevance, and job suitability.

## Interview Question Generator

Generates personalized technical, HR, behavioral, and project-based questions.

## Dashboard Module

Displays ATS scores, keyword analysis, strengths, weaknesses, and generated questions.

---

# Future Enhancements

* Voice-Based Mock Interviews
* AI Answer Evaluation
* Real-Time Speech Transcription
* Webcam-Based Confidence Analysis
* Resume Recommendation System
* User Authentication & History Tracking

---

# Advantages

* Improves ATS compatibility
* Helps candidates prepare for interviews
* Provides personalized AI guidance
* Saves manual resume review time
* Enhances job readiness

---

# Conclusion

The AI Interview Coach & ATS Resume Analyzer provides an intelligent and efficient solution for resume optimization and interview preparation. By integrating Generative AI with resume analysis techniques, the system helps students and job seekers improve hiring readiness through data-driven insights and personalized interview preparation.
