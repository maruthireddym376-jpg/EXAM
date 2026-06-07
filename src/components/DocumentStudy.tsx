import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { 
  FileText, UploadCloud, BookOpen, Layers, Award, Sparkles, RefreshCw, 
  ChevronRight, AlertCircle, CheckCircle, Save, CheckCircle2, XCircle 
} from "lucide-react";
import { DocumentStudyAssets, Flashcard, MCQQuestion, UserProgress } from "../types";

interface DocumentStudyProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
}

export default function DocumentStudy({ progress, onUpdateProgress }: DocumentStudyProps) {
  const [fileName, setFileName] = useState("Manual Textbook Paste");
  const [textContent, setTextContent] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeAssets, setActiveAssets] = useState<DocumentStudyAssets | null>(null);

  // Tab State
  const [activeTab, setActiveTab] = useState<"summary" | "quiz" | "flashcards" | "viva">("summary");

  // MCQ state
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(new Array(5).fill(-1));
  const [showQuizResults, setShowQuizResults] = useState(false);

  // Flashcards Index
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Standard File Dropzone Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setFileName(file.name);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setTextContent(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileName(file.name);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setTextContent(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const triggerAnalyzeText = async () => {
    if (!textContent.trim()) return;
    setIsLoading(true);
    setActiveAssets(null);
    setShowQuizResults(false);
    setSelectedAnswers(new Array(5).fill(-1));
    setFlashcardIdx(0);
    setIsFlipped(false);

    try {
      const response = await fetch("/api/gemini/pdf-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textContent, fileName }),
      });
      if (!response.ok) {
        throw new Error("Failed to analyze text");
      }
      const data = await response.json();
      const assets: DocumentStudyAssets = {
        ...data,
        fileName,
        analyzedAt: new Date().toISOString(),
      };
      setActiveAssets(assets);
      // Give 200 XP for uploading and studying textbooks
      onUpdateProgress({
        ...progress,
        xp: progress.xp + 200,
      });
    } catch (err) {
      console.error(err);
      alert("Error analyzing file extracts. Make sure your text content is valid and server is online.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadSampleText = () => {
    setFileName("Computer_Architecture_Notes.txt");
    setTextContent(`
RISC vs CISC Architecture Core Parameters:
Reduced Instruction Set Computer (RISC) emphasizes streamlined instructions requiring less CPU cycles. Commonly found in ARM architectures. Features: uniform single-cycle instruction execution, heavily pipe-lined hardware layout, load-store architecture (only specific instructions load memory).
Complex Instruction Set Computer (CISC) houses intricate instructions that compile multiple micro-tasks in single instructions. Common in Intel x86 devices. CISC minimizes lines per code but demands substantial instruction decoder transistor density. High latency per instruction but requires minor compiling effort.
Execution: Pipe-lining works highly efficiently in RISC due to uniform instruction lengths, optimizing overall speed.
`);
  };

  const selectOption = (qIdx: number, oIdx: number) => {
    if (showQuizResults) return;
    const answers = [...selectedAnswers];
    answers[qIdx] = oIdx;
    setSelectedAnswers(answers);
  };

  const handleFlashcardRating = (card: Flashcard, rating: string) => {
    const flashcardsList = [...progress.bookmarks.flashcards];
    if (!flashcardsList.some(item => item.front === card.front)) {
      flashcardsList.push({ ...card, difficulty: rating });
    }
    
    onUpdateProgress({
      ...progress,
      bookmarks: {
        ...progress.bookmarks,
        flashcards: flashcardsList
      },
      xp: progress.xp + 15
    });

    setIsFlipped(false);
    if (activeAssets && flashcardIdx < activeAssets.flashcards.length - 1) {
      setFlashcardIdx(flashcardIdx + 1);
    } else {
      alert("🎉 Finished Document Flashcard review! Cards bookmarked to Spaced Repetition deck!");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="doc-upload-hub">
      
      {/* Upload Drag zone card */}
      <div className="bg-white rounded-xl p-6 border border-slate-150 shadow-sm space-y-4">
        <div>
          <h3 className="text-xl font-display font-semibold text-slate-900 mb-1 flex items-center gap-2">
            <UploadCloud className="w-5.5 h-5.5 text-indigo-600" />
            Study From PDF / Book extracts
          </h3>
          <p className="text-xs text-slate-500">Upload technical textbook notes, formulas extracts, or paste scripts study clippings. AI generates fully customized revision assets.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
          
          {/* Left panel: File dropzone */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
              dragActive 
                ? "border-indigo-500 bg-indigo-50/20" 
                : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
            }`}
          >
            <div className="space-y-3">
              <UploadCloud className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="text-xs text-slate-600">
                <label className="text-indigo-650 font-bold hover:underline cursor-pointer">
                  Click to select file text
                  <input type="file" className="hidden" accept=".txt,.json,.md" onChange={handleFileChange} />
                </label>
                <span> or drag and drop textbooks notes (.txt, .md)</span>
              </div>
              <p className="text-[10px] text-slate-450">Maximum file extract: 15,000 characters active buffer</p>
              
              {textContent.trim() ? (
                <div className="p-2.5 bg-emerald-50 text-emerald-800 text-[11px] font-medium rounded border border-emerald-150 flex items-center justify-between">
                  <span className="truncate max-w-xs font-mono">📁 Attached: {fileName}</span>
                  <span className="text-[9px] font-mono whitespace-nowrap">Loaded</span>
                </div>
              ) : null}
            </div>
          </div>

          {/* Right panel: textarea pasting */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[11px]">
              <label className="font-bold text-slate-650 uppercase font-mono">Or Paste Syllabus / Revision Texts</label>
              <button 
                onClick={loadSampleText}
                className="text-indigo-600 hover:underline font-bold"
              >
                Load Hardware Sample Text
              </button>
            </div>
            <textarea
              rows={6}
              placeholder="e.g. Paste computer network OSI slides or physics formulas pages here..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-500 rounded-lg text-xs leading-relaxed text-slate-850 outline-none focus:bg-white font-medium transition-all"
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
            />
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={triggerAnalyzeText}
            disabled={isLoading || !textContent.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 text-white disabled:text-slate-400 font-semibold text-xs px-6 py-2.5 rounded-lg active:scale-95 transition-all flex items-center gap-2"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              "Extract active prep items & quiz"
            )}
          </button>
        </div>
      </div>

      {/* Loading state indicator */}
      {isLoading && (
        <div className="bg-slate-900 border border-indigo-950 text-white p-8 text-center rounded-2xl space-y-4">
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h4 className="text-base font-bold font-display">Crunching textbook extracts</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            AI is analyzing textbook chapters, isolating key formulas, compiling flashcards, packing expected MCQs, and creating summarized takeaways checklists...
          </p>
        </div>
      )}

      {/* Actively generated custom assets */}
      {activeAssets && (
        <div className="space-y-6 animate-fade-in" id="doc-active-analysis">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border border-indigo-900 text-white p-5 rounded-2xl">
            <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400">Extracted textbook Study course</span>
            <h3 className="text-lg font-bold font-display mt-0.5">{activeAssets.fileName}</h3>
            <p className="text-xs text-slate-300 mt-1 font-sans">Extracted: Summaries • MCQs Quiz • Spaced Repetition Decks • Expected subjective prep questions</p>
          </div>

          {/* Sub Navigation */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-250 overflow-x-auto">
            {[
              { id: "summary", label: "Executive Summary", icon: BookOpen },
              { id: "quiz", label: "Custom MCQ Quiz", icon: Award },
              { id: "flashcards", label: "Extracted Flashcards", icon: Layers },
              { id: "viva", label: "Subjective Questions", icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-xl border border-slate-150 p-6 min-h-[350px]">
            
            {/* Summary tab */}
            {activeTab === "summary" && (
              <div className="space-y-6">
                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-1">
                  <h4 className="text-xs font-bold text-indigo-900 font-display uppercase font-mono">General Summary</h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">{activeAssets.summary}</p>
                </div>

                <div className="space-y-3 font-sans">
                  <h4 className="text-base font-display font-semibold text-slate-900 border-b pb-1.5">Key Document Takeaways</h4>
                  <div className="prose prose-sm text-slate-750 leading-relaxed max-w-none">
                    <ReactMarkdown>{activeAssets.keyTakeaways}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}

            {/* MCQ Quiz tab */}
            {activeTab === "quiz" && (
              <div className="space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 text-xs text-slate-600 font-sans">
                  <strong>Extracted MCQs:</strong> Answer the generated 5 questions based on your text content. Complete parameters to assess comprehension metrics.
                </div>

                <div className="space-y-6 font-sans">
                  {activeAssets.mcqQuiz.map((q, idx) => (
                    <div key={idx} className="bg-slate-50/50 p-5 rounded-xl border border-slate-150 space-y-3">
                      <div className="flex gap-2.5 items-start">
                        <span className="w-5 h-5 bg-indigo-100 text-indigo-800 text-[10.5px] font-bold rounded-full font-mono flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs font-bold text-slate-850 font-display leading-tight">{q.question}</h4>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-7 font-sans">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = selectedAnswers[idx] === oIdx;
                          const isCorrect = q.correctOptionIndex === oIdx;

                          let choiceStyle = "bg-white border-slate-200 hover:bg-slate-50";
                          if (showQuizResults) {
                            if (isCorrect) choiceStyle = "bg-emerald-50 border-emerald-350 text-emerald-900";
                            else if (isSelected) choiceStyle = "bg-rose-50 border-rose-350 text-rose-900";
                            else choiceStyle = "bg-slate-100 border-slate-200 text-slate-400 pointer-events-none";
                          } else if (isSelected) {
                            choiceStyle = "bg-indigo-50 border-indigo-500 text-indigo-800";
                          }

                          return (
                            <div
                              key={oIdx}
                              onClick={() => selectOption(idx, oIdx)}
                              className={`p-3 border rounded-xl text-xs flex items-center justify-between cursor-pointer transition-all ${choiceStyle}`}
                            >
                              <span>{opt}</span>
                              {showQuizResults && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                              {showQuizResults && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                            </div>
                          );
                        })}
                      </div>

                      {showQuizResults && (
                        <p className="pl-7 text-[10.5px] text-slate-500 leading-relaxed italic pt-1 border-t border-slate-200/30">
                          Explanation: {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {!showQuizResults ? (
                  <div className="flex justify-end pt-4">
                    <button
                      onClick={() => {
                        setShowQuizResults(true);
                        // Award 150 study XP points
                        onUpdateProgress({
                          ...progress,
                          xp: progress.xp + 150
                        });
                      }}
                      disabled={selectedAnswers.includes(-1)}
                      className="bg-indigo-600 hover:bg-slate-900 text-white disabled:bg-slate-200 disabled:text-slate-400 font-semibold px-6 py-2 rounded-lg text-xs tracking-wider transition-colors"
                    >
                      Verify Document Answers
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-900 text-white p-4 rounded-xl text-center text-xs font-semibold font-mono flex items-center justify-center gap-3">
                    <span>Quiz Complete! +150 XP awarded.</span>
                    <span>Assess textbook takeaways to strengthen weak points.</span>
                  </div>
                )}
              </div>
            )}

            {/* Extracted Flashcards Tab */}
            {activeTab === "flashcards" && (
              <div className="max-w-md mx-auto space-y-4">
                <div className="text-center font-sans">
                  <h4 className="text-xs font-bold text-slate-805">Extracted Document Flashcards</h4>
                  <p className="text-[10px] text-slate-500">Card {flashcardIdx + 1} of {activeAssets.flashcards.length}</p>
                </div>

                {/* Flip Card Layout */}
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="w-full h-56 cursor-pointer perspective-1000"
                >
                  <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}>
                    
                    {/* Front */}
                    <div className="absolute w-full h-full backface-hidden bg-slate-50 p-6 border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-[9px] text-indigo-700 tracking-wider uppercase font-mono font-bold">Query Concept</span>
                      <p className="text-center text-xs md:text-sm font-semibold text-slate-900 px-4 leading-relaxed font-display">
                        {activeAssets.flashcards[flashcardIdx].front}
                      </p>
                      <span className="text-center text-[10px] text-slate-400 font-mono">Flip card</span>
                    </div>

                    {/* Back */}
                    <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-slate-900 text-white p-6 rounded-2xl border border-slate-950 flex flex-col justify-between shadow-md">
                      <span className="text-[9px] text-emerald-400 tracking-wider uppercase font-mono font-bold">Definition / Explanatory Answer</span>
                      <p className="text-center text-xs text-slate-200 leading-normal overflow-y-auto px-4 font-sans">
                        {activeAssets.flashcards[flashcardIdx].back}
                      </p>
                      <span className="text-center text-[9px] text-slate-400 font-mono">Spaced repetition rating below</span>
                    </div>

                  </div>
                </div>

                {isFlipped && (
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {["easy", "medium", "hard"].map((level) => (
                      <button
                        key={level}
                        onClick={() => handleFlashcardRating(activeAssets.flashcards[flashcardIdx], level)}
                        className="bg-slate-50 hover:bg-indigo-50 text-slate-700 text-xs font-semibold py-1.5 rounded-lg border border-slate-200 cursor-pointer"
                      >
                        {level.toUpperCase()} (Save)
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Subjective expected questions */}
            {activeTab === "viva" && (
              <div className="space-y-6">
                <h3 className="text-base font-display font-semibold text-slate-900">Extracted Critical Examination Questions</h3>
                
                <div className="space-y-4 font-sans">
                  {activeAssets.importantQuestions.map((q, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 border border-slate-150 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-slate-900 font-display flex items-baseline gap-2 leading-relaxed">
                        <span className="text-indigo-600 font-bold font-mono">Q{idx + 1}.</span>
                        {q.question}
                      </h4>
                      <div className="bg-white p-3 border border-slate-200/55 rounded-lg text-[11px] leading-relaxed text-slate-655 space-y-1">
                        <strong className="text-indigo-850 font-display text-[10px] block uppercase font-mono">Model Answer Checklist:</strong>
                        <ReactMarkdown>{q.suggestedAnswer}</ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
