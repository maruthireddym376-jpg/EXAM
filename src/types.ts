/**
 * Types & Interfaces for StudyMate - AI Exam Prep & Study Assistant
 */

export interface KeyConcept {
  title: string;
  description: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface Flashcard {
  front: string;
  back: string;
  difficulty: "easy" | "medium" | "hard" | string;
}

export interface MCQQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface InterviewQuestion {
  question: string;
  idealAnswer: string;
}

export interface TopicStudyAssets {
  topic: string;
  summary: string;
  detailedNotes: string;
  keyConcepts: KeyConcept[];
  faqs: FAQ[];
  flashcards: Flashcard[];
  mcqQuiz: MCQQuestion[];
  mindMap: string;
  interviewQuestions: InterviewQuestion[];
  generatedAt: string;
}

// Previous Year Questions (PYQs) Trend
export interface RepeatedQuestion {
  question: string;
  frequency: number;
  priority: "High" | "Medium" | "Low" | string;
  modelAnswer: string;
}

export interface ExpectedQuestion {
  question: string;
  marks: number;
  probabilityPercentage: number;
  tip: string;
}

export interface PYQAnalysis {
  subject: string;
  topic: string;
  examName: string;
  trendAnalysis: string; // Markdown
  repeatedQuestions: RepeatedQuestion[];
  expectedQuestions: ExpectedQuestion[];
  modelPaper: string; // School board style PDF/doc layout mockup Markdown
  generatedAt: string;
}

// AI Doubt Solver
export interface DoubtStep {
  title: string;
  body: string;
}

export interface DoubtSolution {
  question: string;
  explanation: string;
  steps: DoubtStep[];
  examTip: string;
  resolvedAt: string;
}

// Study Planner
export interface PlanMilestone {
  dayOrPhase: string;
  topic: string;
  durationHours: number;
  focusPoints: string;
  revisionTask: string;
}

export interface AIStudyPlan {
  subject: string;
  countdownDays: number;
  schedule: PlanMilestone[];
  plannerTips: string[];
  generatedAt: string;
}

// Document Extract Study (PDF)
export interface DocumentStudyAssets {
  fileName: string;
  summary: string;
  keyTakeaways: string;
  flashcards: Flashcard[];
  mcqQuiz: MCQQuestion[];
  importantQuestions: { question: string; suggestedAnswer: string }[];
  analyzedAt: string;
}

// Gamification & User Progress Structure
export interface UserProgress {
  userEmail: string;
  userName: string;
  xp: number;
  streak: number;
  level: number;
  lastActiveDate: string;
  badges: Badge[];
  bookmarks: {
    topics: string[];
    flashcards: Flashcard[];
    doubts: DoubtSolution[];
  };
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  unlockedAt: string;
  iconName: string;
}
