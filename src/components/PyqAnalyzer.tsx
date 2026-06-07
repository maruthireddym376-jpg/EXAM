import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { 
  TrendingUp, Award, Clock, FileText, ChevronRight, HelpCircle, CheckCircle, 
  Sparkles, RefreshCw, Printer, AlertTriangle, ArrowRight, ShieldAlert 
} from "lucide-react";
import { PYQAnalysis, UserProgress } from "../types";

interface PyqAnalyzerProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
}

export default function PyqAnalyzer({ progress, onUpdateProgress }: PyqAnalyzerProps) {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [examName, setExamName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeAnalysis, setActiveAnalysis] = useState<PYQAnalysis | null>(null);
  
  // Accordion active index for repeated questions answers
  const [openAnswerIndex, setOpenAnswerIndex] = useState<number | null>(null);

  const triggerPYQAnalysis = async () => {
    if (!subject.trim()) return;
    setIsLoading(true);
    setActiveAnalysis(null);
    setOpenAnswerIndex(null);

    try {
      const response = await fetch("/api/gemini/pyq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, topic, examName }),
      });
      if (!response.ok) {
        throw new Error("Failed to compile trend analysis");
      }
      const data = await response.json();
      const analysisResult: PYQAnalysis = {
        ...data,
        subject,
        topic,
        examName: examName || "Board / Competitive Exams",
        generatedAt: new Date().toISOString(),
      };
      setActiveAnalysis(analysisResult);
      // Give 150 study XP for running a rigorous trend report
      onUpdateProgress({
        ...progress,
        xp: progress.xp + 150,
      });
    } catch (err) {
      console.error(err);
      alert("Error building PYQ trend database. Make sure your server is running.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintMock = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in" id="pyq-analyzer-hub">
      
      {/* Input controls form card */}
      <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div>
          <h3 className="text-xl font-display font-semibold text-slate-900 mb-1 flex items-center gap-2">
            <TrendingUp className="w-5.5 h-5.5 text-indigo-600" />
            Previous Year Question (PYQ) Trend Analyzer
          </h3>
          <p className="text-xs text-slate-500">Track repeating examination questions, weightage pattern trends, and extract prediction mock papers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-650 uppercase font-mono">Subject Name *</label>
            <input
              type="text"
              placeholder="e.g. Computer Science, Physics II"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-650 rounded-lg text-xs text-slate-850 outline-none focus:bg-white font-sans transition-all"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-650 uppercase font-mono">Focus Chapter / Topic (Optional)</label>
            <input
              type="text"
              placeholder="e.g. OSI Network Layer, Semiconductors"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-650 rounded-lg text-xs text-slate-850 outline-none focus:bg-white font-sans transition-all"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-650 uppercase font-mono">Exam Board Standard (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Gate 2026, AP Physics, CBSE Boards"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-650 rounded-lg text-xs text-slate-850 outline-none focus:bg-white font-sans transition-all"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={triggerPYQAnalysis}
            disabled={isLoading || !subject.trim()}
            className="bg-indigo-600 hover:bg-slate-850 border border-transparent hover:border-indigo-505 disabled:bg-slate-200 text-white disabled:text-slate-400 font-semibold text-xs px-6 py-2.5 rounded-lg active:scale-[0.98] transition-all flex items-center gap-2"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              "Generate Trend Database & prediction papers"
            )}
          </button>
        </div>
      </div>

      {/* Loading bar screen */}
      {isLoading && (
        <div className="bg-slate-900 border border-indigo-900/40 text-white p-8 text-center rounded-2xl space-y-4">
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h4 className="text-base font-bold font-display">Assembling Historical Exam Statistics</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Please wait. EXAM preparation is inspecting past year repeated structures, grading weight standards, compiling expected questions and writing expected school mock exam segments...
          </p>
        </div>
      )}

      {/* Active PYQ Analysis report display */}
      {activeAnalysis && (
        <div className="space-y-8 animate-fade-in" id="pyq-report">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 border border-indigo-900 text-white p-6 rounded-2xl flex justify-between items-center shadow-lg">
            <div>
              <span className="text-[10px] tracking-widest text-indigo-400 font-mono uppercase">AI Expected Trend analysis dashboard</span>
              <h2 className="text-xl font-bold font-display mt-0.5">{activeAnalysis.subject}</h2>
              <p className="text-xs text-slate-300 mt-1 font-sans">Chapter target: {activeAnalysis.topic || "Full Syllabus"} • Standard: {activeAnalysis.examName}</p>
            </div>
            <button
              onClick={handlePrintMock}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs px-3.5 py-1.5 rounded-lg font-medium shadow-sm active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              Download / Print Paper
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Shift Trends & Collapsible Model Answers table */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Historical Shift Trends display */}
              <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-sm space-y-4">
                <h3 className="text-base font-display font-semibold text-slate-900 flex items-center gap-2 border-b pb-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Historical Examination Shift trends (Last 5 Years)
                </h3>
                <div className="prose prose-sm text-slate-700 font-sans leading-relaxed space-y-4">
                  <ReactMarkdown>{activeAnalysis.trendAnalysis}</ReactMarkdown>
                </div>
              </div>

              {/* Collapsible Repeated Questions lists */}
              <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-sm space-y-4">
                <h3 className="text-base font-display font-semibold text-slate-900 flex items-center gap-2 border-b pb-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  Most Repeated Question Patterns
                </h3>
                
                <div className="space-y-3">
                  {activeAnalysis.repeatedQuestions.map((item, idx) => (
                    <div key={idx} className="border border-slate-200/60 rounded-xl overflow-hidden font-sans">
                      
                      {/* Trigger Header */}
                      <div 
                        onClick={() => setOpenAnswerIndex(openAnswerIndex === idx ? null : idx)}
                        className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 cursor-pointer text-xs"
                      >
                        <div className="space-y-1 pr-4">
                          <h4 className="font-semibold text-slate-800 leading-normal">{item.question}</h4>
                          <div className="flex items-center gap-2 text-[10px] font-medium font-mono text-slate-500">
                            <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full">
                              Appeared {item.frequency} times
                            </span>
                            <span className={`px-2 py-0.5 rounded-full ${
                              item.priority === "High" 
                                ? "bg-rose-50 border border-rose-100 text-rose-700" 
                                : item.priority === "Medium"
                                ? "bg-amber-50 border border-amber-100 text-amber-700"
                                : "bg-emerald-50 border border-emerald-100 text-emerald-700"
                            }`}>
                              {item.priority} Priority
                            </span>
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-slate-400 transform transition-transform shrink-0 ${openAnswerIndex === idx ? "rotate-90" : ""}`} />
                      </div>

                      {/* Model Answer collapse panel */}
                      {openAnswerIndex === idx && (
                        <div className="p-4 bg-white border-t border-slate-100 text-[11.5px] text-slate-700 leading-relaxed font-sans space-y-2">
                          <strong className="text-indigo-800 font-display text-xs block font-bold">Standard Model Scoring Answer:</strong>
                          <div className="bg-slate-50 p-3.5 border border-slate-200 rounded-lg">
                            <ReactMarkdown>{item.modelAnswer}</ReactMarkdown>
                          </div>
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Prediction gauges & Expected exam list */}
            <div className="space-y-8">
              
              {/* Expected Predictor High-Probability gauges */}
              <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-sm space-y-4">
                <h3 className="text-base font-display font-semibold text-slate-900 border-b pb-2">Topic Probability gauges</h3>
                
                <div className="space-y-4 font-sans">
                  {activeAnalysis.expectedQuestions.map((eq, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50/50 border border-slate-150 rounded-xl space-y-2">
                      <div className="flex justify-between items-start text-xs">
                        <h4 className="font-semibold text-slate-800 leading-tight w-2/3">{eq.question}</h4>
                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-mono font-bold text-rose-600 block">{eq.probabilityPercentage}% Prob</span>
                          <span className="text-[9px] font-mono text-slate-400 block">{eq.marks} Marks expected</span>
                        </div>
                      </div>

                      {/* progress gauge bar */}
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-rose-500 h-full rounded-full transition-all"
                          style={{ width: `${eq.probabilityPercentage}%` }}
                        ></div>
                      </div>

                      <div className="text-[10.5px] text-slate-500 italic flex items-baseline gap-1 mt-1 leading-normal">
                        <span className="font-bold text-slate-700">Writing Tip:</span> {eq.tip}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Smart Recommendations banner */}
              <div className="bg-indigo-900 text-white rounded-xl p-5 border border-indigo-950 space-y-3">
                <h4 className="text-sm font-bold font-display text-indigo-300">Exam Recommendation Engine</h4>
                <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                  Based on past trends, studying this topic with deep conceptual checkmarks provides the maximum score weight. Take notes revision MCQs to verify.
                </p>
                <div className="flex justify-between items-center text-[10.5px] font-mono text-indigo-200">
                  <span>Weak areas: None</span>
                  <span>XP surge challenge open</span>
                </div>
              </div>

            </div>

          </div>

          {/* Model printable exam paper segment */}
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-md space-y-6 print:border-none print:shadow-none">
            <div className="text-center border-b-2 border-slate-800 pb-4 font-sans space-y-1">
              <h3 className="text-sm tracking-wider font-mono text-slate-500 uppercase">Interactive Sample / Model examination Paper</h3>
              <h2 className="text-xl font-bold font-display text-slate-900 uppercase">BOARD EXPECTED MODEL PAPER</h2>
              <p className="text-xs text-slate-600">Standard Test Course: {activeAnalysis.subject} • Time allowed: 3 Hours • Max Score Index: 100 Marks</p>
            </div>

            <div className="prose prose-sm text-slate-800 font-sans max-w-none leading-relaxed space-y-4">
              <ReactMarkdown>{activeAnalysis.modelPaper}</ReactMarkdown>
            </div>

            <div className="text-center text-[10.5px] text-slate-400 font-mono pt-6 border-t border-slate-100">
              Generated by EXAM preparation Trend Compiler • Date: {new Date(activeAnalysis.generatedAt).toLocaleDateString()}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
