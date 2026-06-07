import React, { useState } from "react";
import { 
  HelpCircle, Send, Sparkles, RefreshCw, CheckCircle2, ChevronRight, 
  Volume2, VolumeX, Mic, BookOpen, AlertCircle, PlayCircle 
} from "lucide-react";
import { DoubtSolution, UserProgress } from "../types";

interface DoubtSolverProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
}

export default function DoubtSolver({ progress, onUpdateProgress }: DoubtSolverProps) {
  const [question, setQuestion] = useState("");
  const [contextText, setContextText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeSolution, setActiveSolution] = useState<DoubtSolution | null>(null);
  
  // Voice Synthesis State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechUtterance, setSpeechUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  // Simulated Mic state
  const [isRecording, setIsRecording] = useState(false);

  const triggerAskDoubt = async () => {
    if (!question.trim()) return;
    setIsLoading(true);
    setActiveSolution(null);
    stopSpeaking();

    try {
      const response = await fetch("/api/gemini/doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, contextText }),
      });
      if (!response.ok) {
        throw new Error("Failed to process study doubt");
      }
      const data = await response.json();
      const solution: DoubtSolution = {
        ...data,
        question,
        resolvedAt: new Date().toISOString(),
      };
      
      setActiveSolution(solution);
      // Give 80 XP for solving doubts and tracking progress
      const updatedDoubts = [...progress.bookmarks.doubts];
      updatedDoubts.push(solution);
      
      onUpdateProgress({
        ...progress,
        bookmarks: {
          ...progress.bookmarks,
          doubts: updatedDoubts
        },
        xp: progress.xp + 80
      });
    } catch (err) {
      console.error(err);
      alert("Error asking doubt solver. Please check server setup and retry.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulatedMic = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
      // Automatically prefill sample question after 2.5 seconds
      setTimeout(() => {
        setQuestion("Why is a semaphore used instead of standard locks in Operating Systems?");
        setIsRecording(false);
      }, 2500);
    }
  };

  // Browser speech voice reading
  const startSpeaking = () => {
    if (!activeSolution) return;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // cancel current speech
      
      const cleanText = activeSolution.explanation.replace(/[`*#_]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      setSpeechUtterance(utterance);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Speech synthesis is not supported in this browser viewport.");
    }
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="doubt-solver-viewport">
      
      {/* Ask Doubt input panel */}
      <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div>
          <h3 className="text-xl font-display font-semibold text-slate-900 mb-1 flex items-center gap-2">
            <HelpCircle className="w-5.5 h-5.5 text-emerald-600" />
            AI Doubt Solver & Step-by-Step Explainer
          </h3>
          <p className="text-xs text-slate-500 font-sans">Type any study confusion, formula breakdown, or physics conceptual question. AI solves step-by-step.</p>
        </div>

        <div className="space-y-3 font-sans">
          
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-655 uppercase font-mono">Core Doubt / Question</label>
            <div className="relative">
              <textarea
                rows={3}
                placeholder="e.g. Derive the difference between TCP congestion control and flow control simply."
                className="w-full pl-3 pr-12 py-2.5 bg-slate-50 border border-slate-250 focus:border-emerald-500 rounded-lg text-xs leading-relaxed text-slate-850 outline-none focus:bg-white transition-all font-medium"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button
                onClick={handleSimulatedMic}
                className={`absolute right-3 bottom-4 p-2 rounded-full transition-all ${
                  isRecording 
                    ? "bg-rose-100 text-rose-600 animate-pulse" 
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
                title="Voice Input (Click to speak)"
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
            {isRecording && (
              <p className="text-[10.5px] text-rose-600 animate-pulse font-mono flex items-center gap-1">
                🎤 Dictating question in real time... (Listening for keywords)
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-655 uppercase font-mono">Extra Context (Paste topic terms or code, optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. Pasting textbook clips to narrow down the AI's answering focus..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-emerald-500 rounded-lg text-xs leading-relaxed text-slate-850 outline-none focus:bg-white transition-all font-medium"
              value={contextText}
              onChange={(e) => setContextText(e.target.value)}
            />
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={triggerAskDoubt}
            disabled={isLoading || !question.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 text-white disabled:text-slate-400 font-semibold text-xs px-6 py-2.5 rounded-lg transition-all flex items-center gap-2"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              "Ask EXAM prep Tutor"
            )}
          </button>
        </div>
      </div>

      {/* Loading state bar */}
      {isLoading && (
        <div className="bg-slate-900 border border-emerald-950 text-white p-8 text-center rounded-2xl space-y-4">
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h4 className="text-base font-bold font-display">Tutor Analysing Doubt</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Please wait. EXAM preparation is investigating step-by-step logic, summarizing equations, formulating structural analogies, and packing custom exam precautions...
          </p>
        </div>
      )}

      {/* Active solved doubt */}
      {activeSolution && (
        <div className="space-y-6 animate-fade-in" id="solved-doubt">
          
          {/* Header Solved Title Bar */}
          <div className="bg-gradient-to-r from-emerald-900 to-slate-900 border border-emerald-950 text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400">Step-by-step tutor guide</span>
              <h3 className="text-base font-bold font-display mt-1">{activeSolution.question}</h3>
            </div>

            {/* Speaking toggle */}
            <div>
              {isSpeaking ? (
                <button
                  onClick={stopSpeaking}
                  className="bg-rose-500 hover:bg-rose-600 text-white text-xs px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <VolumeX className="w-4 h-4" />
                  Stop Voice Tutor
                </button>
              ) : (
                <button
                  onClick={startSpeaking}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  Read Answering Voice
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Steps & logical descriptions */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Concept General Explainer */}
              <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-sm space-y-3">
                <h4 className="text-base font-display font-semibold text-slate-905 border-b pb-1.5">Conceptual Explanation</h4>
                <p className="text-xs text-slate-700 leading-relaxed font-sans">{activeSolution.explanation}</p>
              </div>

              {/* Incremental roadmap steps card */}
              <div className="space-y-4">
                <h4 className="text-base font-display font-semibold text-slate-905 pl-1.5">Step-by-Step Derivation & Logic</h4>
                
                <div className="space-y-4 font-sans">
                  {activeSolution.steps.map((step, sIdx) => (
                    <div key={sIdx} className="bg-white p-5 rounded-xl border border-slate-150 shadow-sm flex items-start gap-4">
                      <span className="w-7 h-7 flex items-center justify-center bg-emerald-50 text-emerald-700 border border-emerald-150 rounded-full font-bold font-mono text-[12px] shrink-0">
                        {sIdx + 1}
                      </span>
                      <div className="space-y-1.5">
                        <h5 className="font-semibold text-xs text-slate-900 font-display">{step.title}</h5>
                        <p className="text-[11px] text-slate-655 leading-relaxed bg-slate-50 p-3 rounded">{step.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Exam Warnings & doubts logs */}
            <div className="space-y-8">
              
              {/* Exam Tip block */}
              <div className="bg-amber-50/50 border border-amber-200/55 p-5 rounded-2xl space-y-3 font-sans">
                <div className="flex items-center gap-2 text-amber-700 font-bold text-xs">
                  <AlertCircle className="w-4.5 h-4.5" />
                  CRITICAL EXAM CAUITION / TIP
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">{activeSolution.examTip}</p>
              </div>

              {/* Progress counter */}
              <div className="bg-white p-5 rounded-xl border border-slate-150 shadow-sm font-sans space-y-3 text-center">
                <span className="text-[10px] tracking-wider font-mono text-slate-400 block uppercase">Student Doubt Tracker</span>
                <span className="block text-3xl font-extrabold font-display text-emerald-600">
                  {progress.bookmarks.doubts.length}
                </span>
                <span className="block text-[11px] text-slate-500">Doubts resolved this semester</span>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* Bookmarked Solved Doubts listing */}
      {progress.bookmarks.doubts.length > 0 && !activeSolution && (
        <div className="space-y-4" id="doubts-history">
          <h3 className="text-lg font-display font-semibold text-slate-900">Your Solved Doubt Database</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {progress.bookmarks.doubts.map((sol, idx) => (
              <div 
                key={idx} 
                onClick={() => setActiveSolution(sol)}
                className="bg-white p-4 rounded-xl border border-slate-150 hover:border-emerald-400 group cursor-pointer transition-all shadow-sm"
              >
                <span className="text-[9px] bg-emerald-50 text-emerald-700 font-mono px-2 py-0.5 rounded uppercase font-bold">Solved Query</span>
                <h4 className="text-xs font-bold text-slate-850 group-hover:text-emerald-600 mt-2 font-display line-clamp-2 leading-relaxed">{sol.question}</h4>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed font-sans">{sol.explanation}</p>
                <div className="flex items-center justify-between text-[10.5px] font-medium text-emerald-600 mt-4 leading-none font-mono">
                  <span>Re-open Guide</span>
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
