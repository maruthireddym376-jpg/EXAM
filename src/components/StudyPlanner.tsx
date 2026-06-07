import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { 
  Calendar, Clock, Sparkles, RefreshCw, CheckSquare, ListTodo, AlertCircle, 
  ArrowRight, BookOpen, ChevronRight, Bookmark, Play, CheckCircle 
} from "lucide-react";
import { AIStudyPlan, UserProgress } from "../types";

interface StudyPlannerProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
}

export default function StudyPlanner({ progress, onUpdateProgress }: StudyPlannerProps) {
  const [subject, setSubject] = useState("");
  const [daysLeft, setDaysLeft] = useState("10");
  const [dailyHours, setDailyHours] = useState("3");
  const [extraDetails, setExtraDetails] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activePlan, setActivePlan] = useState<AIStudyPlan | null>(null);

  // Milestone completion checkbox toggler
  const [completedMilestones, setCompletedMilestones] = useState<string[]>([]);

  const triggerGeneratePlan = async () => {
    if (!subject.trim() || !daysLeft) return;
    setIsLoading(true);
    setActivePlan(null);
    setCompletedMilestones([]);

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          daysLeft: parseInt(daysLeft, 10),
          dailyHours: parseFloat(dailyHours),
          extraDetails,
        }),
      });
      
      // Wait, let's verify if the endpoint in server.ts is /api/gemini/plan or /api/plan. Let's check server.ts!
      // In server.ts, we defined: app.post("/api/gemini/plan", ...
      // Ah! Good catch! Let's use "/api/gemini/plan" to match the actual route in server.ts.
      const correctUrl = "/api/gemini/plan";
      const actualResponse = await fetch(correctUrl, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           subject,
           daysLeft: parseInt(daysLeft, 10),
           dailyHours: parseFloat(dailyHours),
           extraDetails,
         }),
      });

      if (!actualResponse.ok) {
        throw new Error("Failed to compile countdown plan");
      }
      const data = await actualResponse.json();
      const plan: AIStudyPlan = {
        ...data,
        subject,
        generatedAt: new Date().toISOString(),
      };
      setActivePlan(plan);
      // Give 120 XP for setting up a study countdown planner
      onUpdateProgress({
        ...progress,
        xp: progress.xp + 120,
      });
    } catch (err) {
       console.error(err);
       alert("Error formulating study program. Check server terminal logs.");
    } finally {
       setIsLoading(false);
    }
  };

  const toggleMilestone = (phaseTitle: string) => {
    let updated = [...completedMilestones];
    if (updated.includes(phaseTitle)) {
      updated = updated.filter(item => item !== phaseTitle);
    } else {
      updated.push(phaseTitle);
      // Award 30 XP on each completed milestone phase!
      onUpdateProgress({
        ...progress,
        xp: progress.xp + 30
      });
    }
    setCompletedMilestones(updated);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="planner-hub">
      
      {/* Parameters Setup Cards */}
      <div className="bg-white rounded-xl p-6 border border-slate-150 shadow-sm space-y-4">
        <div>
          <h3 className="text-xl font-display font-semibold text-slate-905 mb-1 flex items-center gap-2">
            <Calendar className="w-5.5 h-5.5 text-indigo-600" />
            AI Countdown Study Planner Generator
          </h3>
          <p className="text-xs text-slate-500 font-sans">Set study goals, target days, committed hours, and syllabus specifications. AI builds sequential micro-phases.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-sans">
          
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-655 uppercase font-mono">Subject Title *</label>
            <input
              type="text"
              placeholder="e.g. Operating Systems, Algebra"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-500 rounded-lg text-xs text-slate-850 outline-none focus:bg-white font-medium"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-655 uppercase font-mono">Days Remaining till Exam *</label>
            <input
              type="number"
              placeholder="e.g. 15"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-500 rounded-lg text-xs text-slate-850 outline-none focus:bg-white font-medium"
              value={daysLeft}
              onChange={(e) => setDaysLeft(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-655 uppercase font-mono">Daily Prep Allotted (Hours) *</label>
            <input
              type="number"
              placeholder="e.g. 3"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-500 rounded-lg text-xs text-slate-850 outline-none focus:bg-white font-medium"
              value={dailyHours}
              onChange={(e) => setDailyHours(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-655 uppercase font-mono">Weak chapters / focal items (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Turing Machine, Graph Theory"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-500 rounded-lg text-xs text-slate-850 outline-none focus:bg-white font-medium"
              value={extraDetails}
              onChange={(e) => setExtraDetails(e.target.value)}
            />
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={triggerGeneratePlan}
            disabled={isLoading || !subject.trim() || !daysLeft}
            className="bg-indigo-600 hover:bg-slate-850 border border-transparent hover:border-indigo-505 disabled:bg-slate-200 text-white disabled:text-slate-400 font-semibold text-xs px-6 py-2.5 rounded-lg active:scale-95 transition-all flex items-center gap-2"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              "Generate Chrono Roadmap Study Plan"
            )}
          </button>
        </div>
      </div>

      {/* Loading Bar display */}
      {isLoading && (
        <div className="bg-slate-900 border border-indigo-950 text-white p-8 text-center rounded-2xl space-y-4">
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h4 className="text-base font-bold font-display">Simulating countdown program curves</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Please wait. EXAM preparation is balancing daily capacities, estimating syllabus priorities, structuring chronological phases, and mapping revision milestones checklist items...
          </p>
        </div>
      )}

      {/* Renders active Study Planner calendar/roadmaps */}
      {activePlan && (
        <div className="space-y-8 animate-fade-in" id="active-roadmap">
          
          {/* Header Dashboard Banner */}
          <div className="bg-gradient-to-tr from-indigo-950 to-slate-900 border border-indigo-900 p-6 rounded-2xl text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">AI study schedule activated</span>
              <h2 className="text-xl font-bold font-display mt-2">{activePlan.subject} Study Program</h2>
              <p className="text-xs text-indigo-200 font-sans mt-1">Timeline span: {activePlan.countdownDays} Days Countdown • Effort commitment: {dailyHours} Hours/Day</p>
            </div>
            
            <div className="bg-slate-950/60 p-4 border border-indigo-950/50 rounded-xl text-center min-w-[140px]">
              <span className="text-3xl font-extrabold font-display text-indigo-200 block">
                {completedMilestones.length} / {activePlan.schedule.length}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Phases Completed</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Countdown milestones steps details items */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-lg font-display font-semibold text-slate-905 pl-1">Chronological Milestone Phases</h3>

              <div className="space-y-4 font-sans">
                {activePlan.schedule.map((milestone, idx) => {
                  const isChecked = completedMilestones.includes(milestone.dayOrPhase);
                  return (
                    <div 
                      key={idx} 
                      className={`p-5 rounded-xl border transition-all ${
                        isChecked 
                          ? "bg-slate-100/50 border-slate-200 opacity-80" 
                          : "bg-white border-slate-150 shadow-sm"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                          {/* Checkbox trigger button */}
                          <button
                            onClick={() => toggleMilestone(milestone.dayOrPhase)}
                            className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                              isChecked 
                                ? "bg-indigo-600 border-indigo-650 text-white" 
                                : "border-slate-350 bg-white hover:bg-slate-50"
                            }`}
                          >
                            {isChecked && <CheckCircle className="w-4 h-4" />}
                          </button>

                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold font-display text-slate-900">{milestone.dayOrPhase}</span>
                              <span className="text-[10px] bg-indigo-5 text-indigo-700 border border-indigo-150 px-2 py-0.5 rounded-full font-mono">{milestone.durationHours} hrs study</span>
                            </div>
                            <h4 className="font-bold text-xs text-indigo-950 leading-snug">{milestone.topic}</h4>
                            
                            <div className="text-[11px] text-slate-655 p-3.5 bg-slate-50/50 border border-slate-150 rounded-lg max-w-xl">
                              <ReactMarkdown>{milestone.focusPoints}</ReactMarkdown>
                            </div>

                            {/* Revision Task indicator */}
                            <div className="text-[10.5px] font-medium text-indigo-600 bg-indigo-50/20 border border-indigo-150/40 p-2.5 rounded-lg flex items-center gap-1.5 font-mono">
                              <span className="font-bold text-indigo-850 uppercase text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded">Action task</span>
                              {milestone.revisionTask}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right side suggestions and general hacks */}
            <div className="space-y-8">
              
              {/* Revision tips checklist card */}
              <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-sm space-y-4">
                <h3 className="text-base font-display font-semibold text-slate-900 border-b pb-2 flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-amber-500" />
                  Tactical Study Reminders
                </h3>

                <ul className="space-y-3 font-sans text-[11px] text-slate-655 leading-relaxed">
                  {activePlan.plannerTips.map((tip, idx) => (
                    <li key={idx} className="flex gap-2 bg-slate-50 p-2.5 border border-slate-100 rounded-lg">
                      <span className="w-5 h-5 flex items-center justify-center bg-indigo-50 text-indigo-700 rounded-full font-mono font-bold text-[10px] shrink-0">
                        {idx + 1}
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Progress Level bar indicator */}
              <div className="bg-indigo-900 text-white rounded-xl p-5 border border-indigo-950 text-center font-sans space-y-2">
                <span className="text-[10px] tracking-wider font-mono text-indigo-300 uppercase block">XP Booster Surge</span>
                <p className="text-[11px] text-slate-300 leading-normal">
                  Completing plan milestoned phases awards +30 XP bonus each. Maintain study streaks!
                </p>
                <div className="text-[10px] font-mono text-emerald-400 font-bold">
                  Total available XP bonus: +{activePlan.schedule.length * 30} XP
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
