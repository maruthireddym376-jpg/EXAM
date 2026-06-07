import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { 
  Search, BookOpen, Star, HelpCircle, ArrowRight, CheckCircle2, XCircle, 
  RefreshCw, Layers, Award, Save, Bookmark, ChevronRight, CheckCircle, BrainCircuit, Mic 
} from "lucide-react";
import { TopicStudyAssets, Flashcard, MCQQuestion, UserProgress } from "../types";

interface TopicSearchProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
  onSavedAssets: (assets: TopicStudyAssets) => void;
  savedTopicsList: TopicStudyAssets[];
}

export default function TopicSearch({ progress, onUpdateProgress, onSavedAssets, savedTopicsList }: TopicSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentAssets, setCurrentAssets] = useState<TopicStudyAssets | null>(null);
  
  // Tab states for search assets
  const [activeTab, setActiveTab] = useState<"notes" | "quiz" | "flashcards" | "mindmap" | "faqs" | "viva">("notes");
  
  // MCQ state
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(new Array(5).fill(-1));
  const [showQuizResults, setShowQuizResults] = useState(false);

  // Flashcards states
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Prepopulate with a helpful default topic layout if lists are empty
  const handleFeaturedTopic = async (topicName: string) => {
    setSearchQuery(topicName);
    triggerSearch(topicName);
  };

  const triggerSearch = async (query: string) => {
    if (!query.trim()) return;
    setIsLoading(true);
    setCurrentAssets(null);
    setShowQuizResults(false);
    setSelectedAnswers(new Array(5).fill(-1));
    setCurrentCardIndex(0);
    setIsFlipped(false);

    try {
      const response = await fetch("/api/gemini/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: query }),
      });
      if (!response.ok) {
        throw new Error("Failed to generate study materials");
      }
      const data = await response.json();
      const assets: TopicStudyAssets = {
        ...data,
        topic: query,
        generatedAt: new Date().toISOString(),
      };
      setCurrentAssets(assets);
      // Award XP for generating a new topic
      onUpdateProgress({
        ...progress,
        xp: progress.xp + 100,
      });
    } catch (err) {
      console.error(err);
      alert("Error generating content. Please make sure your server is online and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleBookmarkTopic = () => {
    if (!currentAssets) return;
    const isSaved = progress.bookmarks.topics.includes(currentAssets.topic);
    let updatedTopics = [...progress.bookmarks.topics];

    if (isSaved) {
      updatedTopics = updatedTopics.filter(t => t !== currentAssets.topic);
    } else {
      updatedTopics.push(currentAssets.topic);
      onSavedAssets(currentAssets);
    }

    onUpdateProgress({
      ...progress,
      bookmarks: {
        ...progress.bookmarks,
        topics: updatedTopics
      },
      xp: progress.xp + (isSaved ? 0 : 50) // Give 50 XP on first bookmark
    });
  };

  const handleFlashcardRating = (card: Flashcard, rating: string) => {
    // Add 15 XP for reviewing flashcards
    const updatedFlashcards = [...progress.bookmarks.flashcards];
    // Check if already bookmarked
    const exists = updatedFlashcards.some(f => f.front === card.front);
    if (!exists) {
      updatedFlashcards.push({ ...card, difficulty: rating });
    }

    onUpdateProgress({
      ...progress,
      bookmarks: {
        ...progress.bookmarks,
        flashcards: updatedFlashcards
      },
      xp: progress.xp + 25
    });

    setIsFlipped(false);
    setTimeout(() => {
      if (currentAssets && currentCardIndex < currentAssets.flashcards.length - 1) {
        setCurrentCardIndex(currentCardIndex + 1);
      } else {
        alert("🎉 Flashcard Set Completed! 25 XP awarded and card saved to spaced repetition bookmarks!");
      }
    }, 200);
  };

  const selectMCQOption = (questionIndex: number, optionIndex: number) => {
    if (showQuizResults) return;
    const newAnswers = [...selectedAnswers];
    newAnswers[questionIndex] = optionIndex;
    setSelectedAnswers(newAnswers);
  };

  const submitQuiz = () => {
    setShowQuizResults(true);
    // Calculate score
    let score = 0;
    if (currentAssets) {
      currentAssets.mcqQuiz.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctOptionIndex) {
          score++;
        }
      });
    }
    // Award XP based on correct answers
    const bonusXP = score * 40;
    onUpdateProgress({
      ...progress,
      xp: progress.xp + bonusXP,
    });
  };

  const getRankPrediction = (score: number) => {
    if (score === 5) return "Top 1% (Outstanding Practice Prep)";
    if (score === 4) return "Top 5% (Strong Conceptual Competence)";
    if (score === 3) return "Top 15% (Solid Average Revision Level)";
    return "Top 40% (Requires incremental chapter search)";
  };

  return (
    <div className="space-y-8 animate-fade-in" id="topic-search-hub">
      {/* Search Header Console */}
      <div className="bg-gradient-to-br from-indigo-900/10 via-white to-pink-50/15 rounded-2xl p-6 border border-indigo-150 shadow-md">
        <h3 className="text-xl font-display font-bold text-indigo-950 mb-1 flex items-center gap-2">
          <span className="p-1 bg-indigo-100 text-indigo-600 rounded-md"><Search className="w-4 h-4" /></span>
          AI Smart Search Console
        </h3>
        <p className="text-xs text-slate-500 mb-4 font-medium">Type any academic topic, book chapter, mathematical formula, or concept</p>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
            <input
              type="text"
              placeholder="e.g. Operating System Deadlocks, TCP vs UDP, Cellular Respiration"
              className="w-full pl-11 pr-4 py-3 bg-white/80 hover:bg-white border border-indigo-150 focus:border-indigo-600 focus:bg-white rounded-xl text-sm text-slate-900 placeholder:text-slate-400 font-sans outline-none focus:ring-2 focus:ring-indigo-100 font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && triggerSearch(searchQuery)}
            />
          </div>
          <button
            onClick={() => triggerSearch(searchQuery)}
            disabled={isLoading || !searchQuery.trim()}
            className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-extrabold text-sm px-6 py-3 rounded-xl shadow-lg hover:shadow-indigo-550/20 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              "Generate"
            )}
          </button>
        </div>

        {/* Featured Suggestions with vivid buttons */}
        <div className="flex flex-wrap items-center gap-2 mt-4 text-xs">
          <span className="text-slate-500 font-mono font-bold">Suggested Topics:</span>
          {["Computer Network OSI Layers", "Operating System Semaphores", "Quadratic Formulas Strategy"].map((rec) => (
            <button
              key={rec}
              onClick={() => handleFeaturedTopic(rec)}
              className="px-3 py-1.5 bg-white hover:bg-gradient-to-r hover:from-indigo-500 hover:to-pink-500 hover:text-white border border-indigo-100 text-indigo-700 font-bold rounded-lg shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer font-sans"
            >
              {rec}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Placeholder screen with beautiful matching animations */}
      {isLoading && (
        <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white rounded-2xl p-8 text-center border border-indigo-500/30 space-y-4 shadow-xl vibrant-glow">
          <div className="flex justify-center">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-pink-500 rounded-full animate-spin"></div>
          </div>
          <h4 className="text-xl font-display font-bold bg-gradient-to-r from-pink-300 via-rose-300 to-amber-200 bg-clip-text text-transparent">Assembling Study Mate Assets</h4>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed font-mono">
            Please wait. Gemini is scanning parameters, summarizing chapters, writing multiple-choice questions, preparing spaced-repetition cards, organizing hierarchical trees, and building viva questions...
          </p>
        </div>
      )}

      {/* Main Study Assets Terminal */}
      {currentAssets && (
        <div className="space-y-6 animate-fade-in" id="study-assets-terminal">
          
          {/* Asset Title Bar */}
          <div className="bg-gradient-to-r from-indigo-950 via-purple-900 to-rose-950 text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-indigo-900/30 vibrant-glow">
            <div>
              <span className="text-[10px] tracking-widest font-mono text-indigo-300 uppercase">Interactive Revision pack</span>
              <h2 className="text-2xl font-bold font-display mt-1">{currentAssets.topic}</h2>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={toggleBookmarkTopic}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all outline-none ${
                  progress.bookmarks.topics.includes(currentAssets.topic)
                    ? "bg-amber-500 text-white hover:bg-amber-600"
                    : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {progress.bookmarks.topics.includes(currentAssets.topic) ? "Saved Topic" : "Bookmark Topic"}
              </button>
            </div>
          </div>

          {/* Tab Navigation selectors */}
          <div className="flex items-center gap-1 overflow-x-auto bg-slate-100 p-1 rounded-xl border border-slate-200">
            {[
              { id: "notes", label: "Study Notes", icon: BookOpen },
              { id: "quiz", label: "MCQ Practice Quiz", icon: Award },
              { id: "flashcards", label: "Flashcard Decks", icon: Layers },
              { id: "mindmap", label: "Concept Hierarchy", icon: BrainCircuit },
              { id: "faqs", label: "High-Prob FAQs", icon: HelpCircle },
              { id: "viva", label: "Viva Questions", icon: Star },
            ].map((tab) => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-650 hover:bg-slate-200"
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Viewport display panel */}
          <div className="bg-white rounded-xl border border-slate-150 p-6 min-h-[400px]">
            
            {/* 1. STUDY NOTES TAB */}
            {activeTab === "notes" && (
              <div className="space-y-8">
                {/* Brief Simple Summary */}
                <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100/50 space-y-2">
                  <h3 className="text-base font-display font-semibold text-indigo-900 flex items-center gap-2">
                    Simple Interactive Summary
                  </h3>
                  <p className="text-xs text-slate-750 font-sans leading-relaxed">{currentAssets.summary}</p>
                </div>

                {/* Rich Textbook detailed notes */}
                <div className="space-y-4">
                  <h3 className="text-lg font-display font-semibold text-slate-900 border-b pb-2">Academic Study Notes</h3>
                  <div className="prose prose-sm font-sans text-slate-750 max-w-none space-y-4">
                    <ReactMarkdown>{currentAssets.detailedNotes}</ReactMarkdown>
                  </div>
                </div>

                {/* High contrast core concept cards */}
                <div className="space-y-4">
                  <h3 className="text-lg font-display font-semibold text-slate-900">Key Sub-Concepts</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentAssets.keyConcepts.map((item, idx) => (
                      <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-150 hover:bg-slate-100/40 transition-colors">
                        <h4 className="text-xs font-bold font-display text-indigo-950 mb-1 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-slate-600 leading-relaxed font-sans">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. CHRONO MCQ QUIZ TAB */}
            {activeTab === "quiz" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                  <div>
                    <h3 className="text-sm font-bold text-indigo-950 font-display">Active Topic MCQ Practice Quiz</h3>
                    <p className="text-[11.5px] text-indigo-700 font-sans mt-0.5">5 Questions • 40 XP per correct response • Dynamic predictive rank feedback</p>
                  </div>
                  {showQuizResults ? (
                    <button 
                      onClick={() => {
                        setShowQuizResults(false);
                        setSelectedAnswers(new Array(5).fill(-1));
                      }} 
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap"
                    >
                      Retry Quiz
                    </button>
                  ) : null}
                </div>

                <div className="space-y-6">
                  {currentAssets.mcqQuiz.map((q, qIdx) => (
                    <div key={qIdx} className="bg-slate-50/50 p-5 rounded-xl border border-slate-150 space-y-4">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 flex items-center justify-center bg-indigo-100 text-indigo-800 rounded-full font-mono text-[11px] font-bold shrink-0 mt-0.5">
                          {qIdx + 1}
                        </span>
                        <h4 className="text-xs font-bold text-slate-850 tracking-tight font-display">{q.question}</h4>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pl-7">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = selectedAnswers[qIdx] === oIdx;
                          const isCorrect = q.correctOptionIndex === oIdx;
                          
                          let cardStyle = "bg-white border-slate-200 hover:bg-indigo-50/10 cursor-pointer text-slate-700";
                          if (showQuizResults) {
                            if (isCorrect) {
                              cardStyle = "bg-emerald-50 border-emerald-350 text-emerald-900";
                            } else if (isSelected) {
                              cardStyle = "bg-rose-50 border-rose-350 text-rose-900";
                            } else {
                              cardStyle = "bg-slate-100 border-slate-200 text-slate-450 pointer-events-none";
                            }
                          } else if (isSelected) {
                            cardStyle = "bg-indigo-50 border-indigo-500 text-indigo-800 font-medium";
                          }

                          return (
                            <div
                              key={oIdx}
                              onClick={() => selectMCQOption(qIdx, oIdx)}
                              className={`flex items-center justify-between p-3 border rounded-xl text-xs transition-all ${cardStyle}`}
                            >
                              <span>{opt}</span>
                              {showQuizResults && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                              {showQuizResults && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                            </div>
                          );
                        })}
                      </div>

                      {showQuizResults && (
                        <div className="pl-7 pt-2.5 border-t border-slate-200/40 text-[11px] text-slate-600 leading-relaxed font-sans">
                          <strong className="text-slate-800 font-display">Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {!showQuizResults ? (
                  <div className="flex justify-end mt-4">
                    <button
                      onClick={submitQuiz}
                      disabled={selectedAnswers.includes(-1)}
                      className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 text-white disabled:text-slate-400 font-semibold px-6 py-2.5 rounded-lg text-xs tracking-wide transition-colors"
                    >
                      Submit Exam Prep Answers & Evaluate
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-900 text-white rounded-xl p-5 border border-indigo-950 mt-6 space-y-4">
                    <h4 className="text-sm font-bold font-display text-indigo-300">Exam Diagnostic Evaluation</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div className="bg-slate-950 p-2 border border-indigo-900/45 rounded">
                        <span className="block text-2xl font-bold font-display text-emerald-400">
                          {currentAssets.mcqQuiz.reduce((acc, q, idx) => acc + (selectedAnswers[idx] === q.correctOptionIndex ? 1 : 0), 0)} / 5
                        </span>
                        <span className="text-[10px] text-slate-400">Total Quiz Points</span>
                      </div>
                      <div className="bg-slate-950 p-2 border border-indigo-900/45 rounded">
                        <span className="block text-2xl font-bold font-display text-indigo-400">
                          +{currentAssets.mcqQuiz.reduce((acc, q, idx) => acc + (selectedAnswers[idx] === q.correctOptionIndex ? 1 : 0), 0) * 40} XP
                        </span>
                        <span className="text-[10px] text-slate-400">Study Points Gained</span>
                      </div>
                      <div className="bg-slate-950 p-2 border border-indigo-900/45 rounded col-span-2">
                        <span className="block text-sm font-bold font-display text-indigo-200 text-center truncate">
                          {getRankPrediction(currentAssets.mcqQuiz.reduce((acc, q, idx) => acc + (selectedAnswers[idx] === q.correctOptionIndex ? 1 : 0), 0))}
                        </span>
                        <span className="text-[10px] text-slate-400">Simulated Predictive Rank (Class Sync)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. FLASHCARDS STACK TAB */}
            {activeTab === "flashcards" && (
              <div className="space-y-6 max-w-lg mx-auto">
                <div className="text-center font-sans space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 font-display">Spaced Repetition Interactive Deck</h3>
                  <p className="text-xs text-slate-500">Flashcard {currentCardIndex + 1} of {currentAssets.flashcards.length}</p>
                </div>

                {/* 3D Flip Card Container */}
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="w-full h-64 cursor-pointer perspective-1000 my-4"
                >
                  <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}>
                    
                    {/* Front Side */}
                    <div className="absolute w-full h-full backface-hidden bg-gradient-to-tr from-indigo-50/50 to-indigo-100/10 p-6 border border-indigo-200/50 rounded-2xl flex flex-col justify-between shadow-sm">
                      <div className="text-indigo-600 font-mono text-[10px] tracking-widest uppercase">Question Side</div>
                      <div className="text-center text-sm md:text-base font-semibold text-slate-900 px-4 leading-relaxed font-display">
                        {currentAssets.flashcards[currentCardIndex].front}
                      </div>
                      <div className="text-center text-xs text-slate-400 font-mono">Click anywhere to flip and review</div>
                    </div>

                    {/* Back Side */}
                    <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-slate-900 border border-slate-950 text-white p-6 rounded-2xl flex flex-col justify-between shadow-md">
                      <div className="text-emerald-400 font-mono text-[10px] tracking-widest uppercase">Solution / Explanation Side</div>
                      <div className="text-center text-sm text-slate-100 px-4 leading-relaxed font-sans overflow-y-auto">
                        {currentAssets.flashcards[currentCardIndex].back}
                      </div>
                      <div className="text-center text-[10px] text-indigo-300 bg-indigo-500/10 py-1 rounded border border-indigo-500/20 font-mono">
                        Difficulty level: {currentAssets.flashcards[currentCardIndex].difficulty}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Card Rating Buttons shown only when flipped */}
                {isFlipped && (
                  <div className="space-y-2 animate-fade-in">
                    <p className="text-center text-[11px] text-slate-500 font-sans">Self-Assess difficulty key for Spaced Repetition bookmarking:</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleFlashcardRating(currentAssets.flashcards[currentCardIndex], "easy")}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold py-2 rounded-lg border border-emerald-250 transition-colors cursor-pointer"
                      >
                        Easy (Save)
                      </button>
                      <button
                        onClick={() => handleFlashcardRating(currentAssets.flashcards[currentCardIndex], "medium")}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold py-2 rounded-lg border border-amber-250 transition-colors cursor-pointer"
                      >
                        Medium (Save)
                      </button>
                      <button
                        onClick={() => handleFlashcardRating(currentAssets.flashcards[currentCardIndex], "hard")}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold py-2 rounded-lg border border-rose-250 transition-colors cursor-pointer"
                      >
                        Hard (Save)
                      </button>
                    </div>
                  </div>
                )}

                {/* Cards stack controls pointer */}
                <div className="flex justify-between items-center text-xs pt-4 border-t border-slate-100 font-sans">
                  <button
                    onClick={() => {
                      setCurrentCardIndex(Math.max(0, currentCardIndex - 1));
                      setIsFlipped(false);
                    }}
                    disabled={currentCardIndex === 0}
                    className="text-slate-500 hover:text-indigo-600 disabled:text-slate-350"
                  >
                    Previous Cards
                  </button>
                  <button
                    onClick={() => {
                      setCurrentCardIndex(Math.min(currentAssets.flashcards.length - 1, currentCardIndex + 1));
                      setIsFlipped(false);
                    }}
                    disabled={currentCardIndex === currentAssets.flashcards.length - 1}
                    className="text-slate-500 hover:text-indigo-600 disabled:text-slate-350"
                  >
                    Next Flip Cards
                  </button>
                </div>
              </div>
            )}

            {/* 4. CONCEPT HIERARCHY TREE (MINDMAP) */}
            {activeTab === "mindmap" && (
              <div className="space-y-4">
                <h3 className="text-lg font-display font-semibold text-slate-900 border-b pb-2">Topic Hierarchy Structure</h3>
                <p className="text-xs text-slate-500">Visual indentation structure representation of components relationship tree:</p>
                <div className="bg-slate-950 text-emerald-400 p-6 rounded-xl border border-slate-900 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre">
                  {currentAssets.mindMap || `Computer Networks\n├── OSI Model\n├── TCP/IP\n├── Routing\n├── Switching\n└── Protocols`}
                </div>
              </div>
            )}

            {/* 5. FAQs TAB */}
            {activeTab === "faqs" && (
              <div className="space-y-6">
                <h3 className="text-lg font-display font-semibold text-slate-900">Important Chapter FAQ Guides</h3>
                <div className="space-y-4 font-sans">
                  {currentAssets.faqs.map((faq, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 border border-slate-150 rounded-xl space-y-1.5">
                      <h4 className="text-xs font-semibold text-slate-800 font-display flex items-baseline gap-2">
                        <span className="text-indigo-600 font-bold font-mono">Q{idx + 1}.</span>
                        {faq.question}
                      </h4>
                      <p className="text-[11px] text-slate-600 pl-6 leading-relaxed bg-white p-3.5 rounded border border-slate-200">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. VIVA INTERVIEW QUESTIONS */}
            {activeTab === "viva" && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 justify-between">
                  <h3 className="text-lg font-display font-semibold text-slate-900">Viva / Oral Interview Checklist</h3>
                  <div className="flex gap-1.5 items-center bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full text-xs font-medium">
                    <Mic className="w-3.5 h-3.5" />
                    Viva Preparation Mode Active
                  </div>
                </div>
                
                <div className="space-y-4 font-sans">
                  {currentAssets.interviewQuestions.map((v, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 border border-slate-150 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-indigo-950 font-display flex items-baseline gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                        {v.question}
                      </h4>
                      <div className="text-[11px] text-slate-700 leading-relaxed pl-4 bg-white p-3.5 border border-slate-200/50 rounded">
                        <strong className="text-indigo-800 text-[10px] uppercase font-mono block mb-1">Expected Answer Checklist:</strong>
                        {v.idealAnswer}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* Bookmarked lists summary block */}
      {savedTopicsList.length > 0 && !currentAssets && (
        <div className="space-y-4" id="saved-topics-list">
          <h3 className="text-lg font-display font-semibold text-slate-900">Your Recently Studied Bookmarked Topics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedTopicsList.map((asset, idx) => (
              <div 
                key={idx} 
                onClick={() => setCurrentAssets(asset)}
                className="bg-white p-4 rounded-xl border border-slate-150 hover:border-indigo-400 group cursor-pointer transition-all shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] bg-indigo-50 text-indigo-600 font-mono px-2 py-0.5 rounded-full font-bold uppercase">Study Pack</span>
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors font-display mt-2">{asset.topic}</h4>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed font-sans">{asset.summary}</p>
                <div className="flex items-center justify-between text-[11px] font-medium text-indigo-600 mt-4 pt-2 border-t border-slate-50 font-mono">
                  <span>View Prep Pack</span>
                  <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
