import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsing configurations
  app.use(express.json({ limit: "25mb" }));

  // Initialize server-side Gemini client with recommended User-Agent header
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. Gemini actions will fail.");
  }

  const ai = new GoogleGenAI({
    apiKey: apiKey || "placeholder_key",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // REST API Endpoints

  // Health and status
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Topic Hub: Generate Notes, MCQ, MindMap, Flashcards, FAQs, Interview questions
  app.post("/api/gemini/search", async (req, res) => {
    try {
      const { topic } = req.body;
      if (!topic || typeof topic !== 'string' || topic.trim() === '') {
        res.status(400).json({ error: "Topic is required" });
        return;
      }

      const prompt = `
You are an elite academic assistant and tutor. Generate exceptionally complete study and preparation assets for the topic: "${topic.trim()}".

Structure your response STRICTLY as a JSON object with these keys:
- "summary": A simple, clear, engaging, human-friendly summary in 2-3 paragraphs.
- "detailedNotes": In-depth revision notes formatted in crisp academic Markdown. Include details, formulas (formatted clearly), examples, and structural lists.
- "keyConcepts": An array of 4-6 crucial concept points, each containing:
  - "title": Name of the sub-concept
  - "description": Simple definition
- "faqs": An array of 4-5 high-probability Frequently Asked Questions, each with:
  - "question": FAQ query
  - "answer": Explanatory answer
- "flashcards": An array of 6-8 smart flashcards, each containing:
  - "front": Question, card front
  - "back": Answer, card back
  - "difficulty": "easy" or "medium" or "hard"
- "mcqQuiz": An array of 5 revision Multiple Choice Questions, each containing:
  - "question": MCQ text
  - "options": An array of exactly 4 strings
  - "correctOptionIndex": Integer from 0 to 3
  - "explanation": Crisp reason why this option is correct
- "mindMap": A structured text-based hierarchical representation (like computer network architecture node representation, using indented lines, symbols, or bullet strings, e.g. ConceptName -> Branch -> Items) representing a revision conceptual tree.
- "interviewQuestions": An array of 4 standard viva/interview questions, each containing:
  - "question": Interview question text
  - "idealAnswer": Suggested high-scoring response

Compile highly authoritative content. Do not output anything other than JSON matching the schema.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              detailedNotes: { type: Type.STRING },
              keyConcepts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ["title", "description"],
                },
              },
              faqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING },
                  },
                  required: ["question", "answer"],
                },
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                  },
                  required: ["front", "back", "difficulty"],
                },
              },
              mcqQuiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctOptionIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ["question", "options", "correctOptionIndex", "explanation"],
                },
              },
              mindMap: { type: Type.STRING },
              interviewQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    idealAnswer: { type: Type.STRING },
                  },
                  required: ["question", "idealAnswer"],
                },
              },
            },
            required: ["summary", "detailedNotes", "keyConcepts", "faqs", "flashcards", "mcqQuiz", "mindMap", "interviewQuestions"],
          },
        },
      });

      const parsedData = JSON.parse(response.text || "{}");
      res.json(parsedData);
    } catch (error: any) {
      console.error("Express /api/gemini/search error:", error);
      res.status(500).json({ error: error.message || "Something went wrong in the content generation" });
    }
  });

  // PYQ papers, trend analyzer & predictive pattern model generators
  app.post("/api/gemini/pyq", async (req, res) => {
    try {
      const { subject, topic, examName } = req.body;
      if (!subject || typeof subject !== 'string' || subject.trim() === '') {
        res.status(400).json({ error: "Subject is required" });
        return;
      }

      const prompt = `
Perform a high-fidelity exam trend analysis for the academic criteria matching:
Subject: "${subject.trim()}"
Topic: "${topic ? topic.trim() : 'All'}"
Exam Name: "${examName ? examName.trim() : 'General Exam Prep'}"

Analyze past repeated pattern layouts, weight distribution statistics, and predict expected exam criteria.
Structure your response STRICTLY as a JSON object with these keys:
- "trendAnalysis": Descriptive Markdown text explaining the last 5 years' style shifts, typical patterns, grading areas, and focus metrics.
- "repeatedQuestions": An array of 3-5 frequent topics/questions, each containing:
  - "question": The exact typical question text
  - "frequency": Integer represent estimated appearances (e.g. 3, 5 times)
  - "priority": "High" or "Medium" or "Low"
  - "modelAnswer": Detailed sample bulleted model answer block (Markdown)
- "expectedQuestions": An array of 4 expected high-probability predictions, each containing:
  - "question": Expected prediction question
  - "marks": Expected weight index (e.g. 5, 10, 15 marks)
  - "probabilityPercentage": Estimated probability (e.g. 85)
  - "tip": Core strategic advice/hint for answering
- "modelPaper": Full practice Question Paper segment formatted beautifully in school Markdown script, containing Sections (e.g. Section A: Objective, Section B: Short Explainers, Section C: Case Analysis).

Compile deeply helpful details. Do not output anything besides this schema.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trendAnalysis: { type: Type.STRING },
              repeatedQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    frequency: { type: Type.INTEGER },
                    priority: { type: Type.STRING },
                    modelAnswer: { type: Type.STRING },
                  },
                  required: ["question", "frequency", "priority", "modelAnswer"],
                },
              },
              expectedQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    marks: { type: Type.INTEGER },
                    probabilityPercentage: { type: Type.INTEGER },
                    tip: { type: Type.STRING },
                  },
                  required: ["question", "marks", "probabilityPercentage", "tip"],
                },
              },
              modelPaper: { type: Type.STRING },
            },
            required: ["trendAnalysis", "repeatedQuestions", "expectedQuestions", "modelPaper"],
          },
        },
      });

      const parsedData = JSON.parse(response.text || "{}");
      res.json(parsedData);
    } catch (error: any) {
      console.error("Express /api/gemini/pyq error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze trends" });
    }
  });

  // AI Doubt Solver step-by-step assistant
  app.post("/api/gemini/doubt", async (req, res) => {
    try {
      const { question, contextText } = req.body;
      if (!question || typeof question !== 'string' || question.trim() === '') {
        res.status(400).json({ error: "Question query is required" });
        return;
      }

      const prompt = `
Solve and explain the following study doubt for a student. Keep the explanation supportive, highly clear, interactive, and exam-focused.
${contextText ? `Relevant Subject/Topic context: "${contextText}"` : ""}
Student Doubt: "${question.trim()}"

Structure your response STRICTLY as a JSON object with these keys:
- "explanation": High-level description of the core concept.
- "steps": An array of chronological, incremental breakdown steps, each containing:
  - "title": Step heading
  - "body": Detailed explanation in Markdown
- "examTip": Specific, strategic exam checklist tip to keep in mind regarding this concept.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    body: { type: Type.STRING },
                  },
                  required: ["title", "body"],
                },
              },
              examTip: { type: Type.STRING },
            },
            required: ["explanation", "steps", "examTip"],
          },
        },
      });

      const parsedData = JSON.parse(response.text || "{}");
      res.json(parsedData);
    } catch (error: any) {
      console.error("Express /api/gemini/doubt error:", error);
      res.status(500).json({ error: error.message || "Failed to solve doubt" });
    }
  });

  // AI countdown countdown milestone study planer generator
  app.post("/api/gemini/plan", async (req, res) => {
    try {
      const { subject, daysLeft, dailyHours, extraDetails } = req.body;
      if (!subject || !daysLeft) {
        res.status(400).json({ error: "Subject and days limit are required" });
        return;
      }

      const prompt = `
Generate a balanced, structured step-by-step revision countdown roadmap for:
Subject: "${subject}"
Time Left: ${daysLeft} days
Daily committed study: ${dailyHours || 3} hours per day
Extra requirements/Weak chapters: "${extraDetails || 'None'}"

Structure the study plan STRICTLY as a JSON object with these keys:
- "countdownDays": ${daysLeft}
- "schedule": An array of schedule items, outlining daily phases of preparation:
  - "dayOrPhase": Phase reference (e.g. "Days 1-2" or "Phase 1")
  - "topic": Topic focus target
  - "durationHours": Suggested target duration hours
  - "focusPoints": Important bullet points of active study (Markdown)
  - "revisionTask": Quick testing task to check coverage (e.g. "Do 5 MCQs in Topic Hub")
- "plannerTips": An array of 3 tactical studying reminders for managing heavy load.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              countdownDays: { type: Type.INTEGER },
              schedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayOrPhase: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    durationHours: { type: Type.NUMBER },
                    focusPoints: { type: Type.STRING },
                    revisionTask: { type: Type.STRING },
                  },
                  required: ["dayOrPhase", "topic", "durationHours", "focusPoints", "revisionTask"],
                },
              },
              plannerTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["countdownDays", "schedule", "plannerTips"],
          },
        },
      });

      const parsedData = JSON.parse(response.text || "{}");
      res.json(parsedData);
    } catch (error: any) {
      console.error("Express /api/gemini/plan error:", error);
      res.status(500).json({ error: error.message || "Failed to create revision plan" });
    }
  });

  // "Study From PDF / Book Extracts": Extract summaries, MCQs, Flashcards, Expected questions
  app.post("/api/gemini/pdf-analyze", async (req, res) => {
    try {
      const { textContent, fileName } = req.body;
      if (!textContent || typeof textContent !== 'string') {
        res.status(400).json({ error: "Document text snippet is required" });
        return;
      }

      // Safeguard prompt length
      const cleanSnippet = textContent.slice(0, 15000);

      const prompt = `
Analyze the provided document textbook extract or notes:
Extract File Name: "${fileName || 'Document text'}"
---
${cleanSnippet}
---

Generate an active EXAM preparation revision outline strictly sourced from this content context.
Structure your response STRICTLY as a JSON object with these keys:
- "summary": A premium, structured 2-paragraph general conceptual explainer.
- "keyTakeaways": Multi-line Markdown explaining core lists, definitions, rules or formulas found.
- "flashcards": An array of 5 revision flashcards with:
  - "front": Card front question
  - "back": Card back answer
  - "difficulty": "easy" or "medium" or "hard"
- "mcqQuiz": An array of 5 practice MCQs based on the context, each containing:
  - "question": MCQ text
  - "options": An array of exactly 4 strings
  - "correctOptionIndex": Integer 0 to 3
  - "explanation": Crisp reasoning
- "importantQuestions": An array of 3 core subjective examination questions, each containing:
  - "question": Theoretical question
  - "suggestedAnswer": Model high-scoring checklist answer in Markdown.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              keyTakeaways: { type: Type.STRING },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                  },
                  required: ["front", "back", "difficulty"],
                },
              },
              mcqQuiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctOptionIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ["question", "options", "correctOptionIndex", "explanation"],
                },
              },
              importantQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    suggestedAnswer: { type: Type.STRING },
                  },
                  required: ["question", "suggestedAnswer"],
                },
              },
            },
            required: ["summary", "keyTakeaways", "flashcards", "mcqQuiz", "importantQuestions"],
          },
        },
      });

      const parsedData = JSON.parse(response.text || "{}");
      res.json(parsedData);
    } catch (error: any) {
      console.error("Express /api/gemini/pdf-analyze error:", error);
      res.status(500).json({ error: error.message || "Failed to process text extract" });
    }
  });

  // Client SPA Routing & Asset Serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EXAM preparation Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
