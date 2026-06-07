import React, { useState } from "react";
import { 
  Award, Flame, Trophy, Sparkles, Clock, Calendar, CheckCircle, 
  TrendingUp, ArrowRight, BookOpen, Star, HelpCircle, FileText, User, ChevronRight, HelpCircle as HelpIcon, Edit2, Play, Mail
} from "lucide-react";
import { UserProgress, Badge } from "../types";

interface DashboardProps {
  progress: UserProgress;
  onNavigate: (tab: string) => void;
  onUpdateProgress: (newProgress: UserProgress) => void;
}

export default function Dashboard({ progress, onNavigate, onUpdateProgress }: DashboardProps) {
  const [editingName, setEditingName] = useState(false);
  const [userNameInput, setUserNameInput] = useState(progress.userName);
  const [editingEmail, setEditingEmail] = useState(false);
  const [userEmailInput, setUserEmailInput] = useState(progress.userEmail);
  const [editingTargetDate, setEditingTargetDate] = useState(false);
  const [examNameInput, setExamNameInput] = useState("University Semester Finals");
  const [examDateInput, setExamDateInput] = useState("2026-06-25");

  // Synchronize state inputs if parent progress switches or updates
  React.useEffect(() => {
    setUserNameInput(progress.userName);
    setUserEmailInput(progress.userEmail);
  }, [progress.userName, progress.userEmail]);

  // Calculate day difference for Countdown
  const calculateDaysLeft = () => {
    const today = new Date();
    const examDate = new Date(examDateInput);
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const saveUserName = () => {
    if (userNameInput.trim()) {
      onUpdateProgress({
        ...progress,
        userName: userNameInput,
      });
      setEditingName(false);
    }
  };

  const saveUserEmail = () => {
    if (userEmailInput.trim()) {
      onUpdateProgress({
        ...progress,
        userEmail: userEmailInput.trim(),
      });
      setEditingEmail(false);
    }
  };

  const handleClaimReward = (xpBonus: number, activityMsg: string) => {
    onUpdateProgress({
      ...progress,
      xp: progress.xp + xpBonus,
    });
    alert(`🎉 Successfully claimed ${xpBonus} XP Bonus for "${activityMsg}"! Keep studying!`);
  };

  const daysLeft = calculateDaysLeft();

  // Peer Mock leaderboard
  const peers = [
    { name: "Anish Roy", xp: 1850, level: 6, avatarColor: "bg-amber-100 text-amber-700" },
    { name: progress.userName + " (You)", xp: progress.xp, level: progress.level, avatarColor: "bg-indigo-100 text-indigo-700 font-bold" },
    { name: "Saniya Mirza", xp: 1250, level: 4, avatarColor: "bg-rose-100 text-rose-700" },
    { name: "Rajesh K.", xp: 980, level: 3, avatarColor: "bg-emerald-100 text-emerald-700" },
    { name: "Divya Shah", xp: 720, level: 2, avatarColor: "bg-sky-100 text-sky-700" }
  ].sort((a, b) => b.xp - a.xp);

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-container">
      {/* Hero Welcome Banner */}
      <div className="relative bg-gradient-to-tr from-indigo-950 via-purple-900 to-rose-950 text-white rounded-2xl p-6 md:p-8 overflow-hidden shadow-2xl border-2 border-indigo-500/30 vibrant-glow">
        <div className="absolute right-0 top-0 w-80 h-80 bg-gradient-to-bl from-pink-500/15 to-indigo-500/15 rounded-full blur-3xl -z-10"></div>
        <div className="absolute left-1/3 bottom-0 w-60 h-60 bg-purple-500/15 rounded-full blur-2xl -z-10"></div>
        
        {/* Subtle decorative glowing orb */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-pink-500/10 rounded-full blur-xl"></div>

        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-indigo-500/20 border border-pink-400/30 text-pink-200 text-xs font-bold mb-4 uppercase tracking-wider animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            AI-Powered Personalized Study Environment Active
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight leading-tight">
                Welcome back,{" "}
                {editingName ? (
                  <span className="inline-flex items-center gap-2">
                    <input
                      type="text"
                      className="bg-slate-900/90 border-2 border-pink-500 text-white px-2 py-0.5 rounded-lg text-2xl font-sans font-medium outline-none focus:ring-2 focus:ring-pink-300"
                      value={userNameInput}
                      onChange={(e) => setUserNameInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveUserName()}
                    />
                    <button onClick={saveUserName} className="text-xs bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 px-3 py-1.5 rounded-lg font-bold shadow-md cursor-pointer">Save</button>
                  </span>
                ) : (
                  <span className="bg-gradient-to-r from-yellow-300 via-pink-400 to-indigo-300 bg-clip-text text-transparent font-extrabold relative group cursor-pointer inline-flex items-center gap-1.5" onClick={() => setEditingName(true)}>
                    {progress.userName}
                    <Edit2 className="w-4 h-4 text-pink-300 opacity-0 group-hover:opacity-100 transition-opacity inline" />
                  </span>
                )}
                ! 👋
              </h1>

              {/* Profile Email Indicator / Custom Email Editor */}
              <div className="mt-4 flex items-center">
                {editingEmail ? (
                  <div className="inline-flex items-center gap-2 bg-slate-900/95 border border-purple-500/40 p-2 rounded-xl text-xs shadow-xl" id="email-editor-panel">
                    <Mail className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
                    <input
                      type="email"
                      className="bg-transparent border-none text-white text-xs font-mono outline-none min-w-[220px] focus:ring-0 placeholder-slate-500"
                      value={userEmailInput}
                      onChange={(e) => setUserEmailInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveUserEmail()}
                      placeholder="Add or update your email address"
                      id="input-user-email"
                    />
                    <button onClick={saveUserEmail} className="text-[10px] bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white px-2.5 py-1 rounded-lg font-bold transition-all shadow cursor-pointer" id="btn-save-email">Save</button>
                    <button onClick={() => setEditingEmail(false)} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer" id="btn-cancel-email">Cancel</button>
                  </div>
                ) : (
                  <div 
                    className="inline-flex items-center gap-2 text-xs text-slate-200 hover:text-white cursor-pointer transition-all group px-3.5 py-2 bg-slate-950/70 hover:bg-slate-950/95 rounded-xl border border-purple-500/30 hover:border-pink-500/60 shadow-lg"
                    onClick={() => {
                      setUserEmailInput(progress.userEmail);
                      setEditingEmail(true);
                    }}
                    id="btn-trigger-email-flow"
                    title="Click to change or add your study email address"
                  >
                    <Mail className="w-3.5 h-3.5 text-pink-400 group-hover:text-pink-300 transition-colors" />
                    <span className="font-mono text-slate-100">{progress.userEmail || "Add your Email Address"}</span>
                    <Edit2 className="w-3 h-3 text-pink-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}
              </div>

              <p className="text-slate-200 mt-4 font-sans text-sm md:text-base leading-relaxed max-w-2xl font-medium">
                You are currently in revision mode. Search any topic to instantly generate flashcards, summaries, expected questions, and interactive mock tests tailored to your preparation.
              </p>
            </div>

            {/* Quick Status Pill */}
            <div className="flex items-center gap-4 bg-slate-950/75 backdrop-blur p-5 rounded-2xl border border-indigo-500/25 shadow-xl shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-tr from-rose-500 to-amber-500 rounded-xl text-white shadow-md shadow-rose-500/20">
                  <Flame className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold font-display bg-gradient-to-r from-amber-400 to-rose-400 bg-clip-text text-transparent">{progress.streak} Days</div>
                  <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Study Streak</div>
                </div>
              </div>
              <div className="w-[1px] h-12 bg-slate-800"></div>
              <div>
                <div className="text-sm font-bold bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">Level {progress.level} Scholar</div>
                <div className="text-xs font-mono text-slate-400 font-medium mt-0.5">{progress.xp} XP Earned</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Key Gamification & Interactive Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Progress Card & Milestone Checklist */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Level Progress Indicator */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white rounded-2xl p-6 border border-indigo-500/20 shadow-2xl space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
            <div className="flex justify-between items-center z-10 relative">
              <div>
                <h3 className="text-lg font-display font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">Your Study Progress</h3>
                <p className="text-xs text-slate-400">Level up to unlock advanced predictive model exams</p>
              </div>
              <span className="text-xs font-bold px-3.5 py-1 bg-gradient-to-r from-pink-500 to-indigo-500 text-white rounded-full uppercase tracking-wider shadow-md shadow-pink-500/20">
                Level {progress.level} Scholar
              </span>
            </div>

            {/* XP progress bar */}
            <div className="space-y-2 relative z-10">
              <div className="flex justify-between text-xs text-slate-300 font-mono">
                <span>{progress.xp % 1000} / 1000 XP</span>
                <span className="text-pink-300 font-semibold">{Math.round(((progress.xp % 1000) / 1000) * 100)}% to Level {progress.level + 1}</span>
              </div>
              <div className="w-full bg-slate-950/80 h-3.5 rounded-full overflow-hidden p-[2px] border border-slate-800">
                <div 
                  className="bg-gradient-to-r from-indigo-500 via-purple-550 to-pink-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${((progress.xp % 1000) / 1000) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-center relative z-10">
              <div className="bg-slate-950/40 p-3 rounded-xl border border-indigo-500/10 hover:border-indigo-500/30 transition-all">
                <span className="block text-2xl font-extrabold font-display bg-gradient-to-r from-indigo-300 to-pink-300 bg-clip-text text-transparent">
                  {progress.bookmarks.topics.length}
                </span>
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block mt-1">Saved Topics</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-xl border border-emerald-500/10 hover:border-emerald-500/30 transition-all">
                <span className="block text-2xl font-extrabold font-display bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">
                  {progress.bookmarks.flashcards.length}
                </span>
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block mt-1">Bookmarks</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-xl border border-amber-500/10 hover:border-amber-500/30 transition-all">
                <span className="block text-2xl font-extrabold font-display bg-gradient-to-r from-amber-300 to-rose-300 bg-clip-text text-transparent">
                  {progress.bookmarks.doubts.length}
                </span>
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block mt-1">Solved doubts</span>
              </div>
            </div>
          </div>

          {/* Quick Study Pathways */}
          <div>
            <h3 className="text-xl font-display font-extrabold text-slate-950 mb-4 bg-gradient-to-r from-indigo-950 to-slate-900 bg-clip-text text-transparent flex items-center gap-2">
              <span className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg"><Sparkles className="w-4 h-4" /></span>
              Study Assistant Pathways
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div 
                onClick={() => onNavigate("topic")}
                className="group bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/20 hover:from-indigo-100 hover:to-purple-100/50 p-5 rounded-2xl border border-indigo-150/60 hover:border-indigo-400 transition-all shadow-md hover:shadow-xl hover:shadow-indigo-150/10 cursor-pointer duration-300 transform hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gradient-to-tr from-indigo-550 to-purple-550 text-white rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-350 shadow-md shadow-indigo-200">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors">AI Notes & Interactive Quizzes</h4>
                    <p className="text-xs text-slate-650 leading-relaxed mt-1.5">Generate summary notes, MCQ quizzes, and mind maps on any topic instantly.</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={() => onNavigate("pyq")}
                className="group bg-gradient-to-br from-rose-50/80 via-white to-pink-50/20 hover:from-rose-100 hover:to-pink-100/50 p-5 rounded-2xl border border-rose-150/60 hover:border-rose-400 transition-all shadow-md hover:shadow-xl hover:shadow-rose-150/10 cursor-pointer duration-300 transform hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gradient-to-tr from-rose-550 to-pink-550 text-white rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-350 shadow-md shadow-rose-200">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 group-hover:text-rose-750 transition-colors">PYQ Trend & Model Papers</h4>
                    <p className="text-xs text-slate-655 leading-relaxed mt-1.5">Unlock typical repeated patterns and generated expected countdown question blueprints.</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={() => onNavigate("doubt")}
                className="group bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/20 hover:from-emerald-100 hover:to-teal-100/50 p-5 rounded-2xl border border-emerald-150/60 hover:border-emerald-400 transition-all shadow-md hover:shadow-xl hover:shadow-emerald-150/10 cursor-pointer duration-300 transform hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gradient-to-tr from-emerald-550 to-teal-555 text-white rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-350 shadow-md shadow-emerald-200">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 group-hover:text-emerald-750 transition-colors">AI Doubt Solver Hub</h4>
                    <p className="text-xs text-slate-655 leading-relaxed mt-1.5">Stuck on a tricky math or code issue? Ask and view step-by-step model guides.</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={() => onNavigate("pdf")}
                className="group bg-gradient-to-br from-amber-50/80 via-white to-orange-50/20 hover:from-amber-100 hover:to-orange-100/50 p-5 rounded-2xl border border-amber-150/60 hover:border-amber-400 transition-all shadow-md hover:shadow-xl hover:shadow-amber-150/10 cursor-pointer duration-300 transform hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gradient-to-tr from-amber-550 to-orange-550 text-white rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-350 shadow-md shadow-amber-200">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 group-hover:text-amber-750 transition-colors">Study From PDF / Book</h4>
                    <p className="text-xs text-slate-655 leading-relaxed mt-1.5">Upload files or textbooks to extract custom flashcards, takeaways, summaries, and revision MCQs.</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Active Rewards / Daily Boost Tasks */}
          <div className="bg-gradient-to-tr from-slate-900 via-purple-950 to-indigo-950 text-white rounded-2xl p-6 border-2 border-purple-500/20 shadow-2xl relative overflow-hidden">
            <div className="absolute bottom-[-40px] right-[-40px] w-48 h-48 bg-pink-500/10 rounded-full blur-2xl"></div>
            
            <h3 className="text-lg font-display font-extrabold bg-gradient-to-r from-yellow-300 to-indigo-200 bg-clip-text text-transparent mb-1">XP Surge Challenges</h3>
            <p className="text-xs text-slate-350 mb-4 font-medium">Complete these challenges to boost your study level</p>

            <div className="space-y-3 relative z-10">
              <div className="flex items-center justify-between p-3.5 bg-slate-950/65 rounded-xl border border-indigo-500/20 hover:border-indigo-500/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/15 text-emerald-400 rounded-lg">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white font-display">Daily Active Study Goal</div>
                    <div className="text-xs text-slate-400">Unlock notes generation for any chapter</div>
                  </div>
                </div>
                <button 
                  onClick={() => handleClaimReward(150, "Daily Active Study Goal")}
                  className="text-xs bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 border border-transparent shadow shadow-emerald-500/20 text-white font-extrabold px-4 py-2 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  +150 XP
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950/65 rounded-xl border border-indigo-500/20 hover:border-indigo-500/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/15 text-amber-400 rounded-lg">
                    <Star className="w-5 h-5 animate-spin-slow" style={{ animationDuration: "8s" }} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white font-display">Solved Doubt Mastery</div>
                    <div className="text-xs text-slate-400">Resolve a physics or code doubt step-by-step</div>
                  </div>
                </div>
                <button 
                  onClick={() => handleClaimReward(200, "Solved Doubt Mastery")}
                  className="text-xs bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-450 border border-transparent shadow shadow-amber-500/20 text-white font-extrabold px-4 py-2 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  +200 XP
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Countdown and Peer Leaderboard */}
        <div className="space-y-8">
          
          {/* Exam Countdown Card */}
          <div className="relative bg-gradient-to-b from-slate-950 via-indigo-950 to-purple-950 text-white rounded-2xl p-6 border-2 border-indigo-505/30 shadow-2xl overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl"></div>
            
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] tracking-wider uppercase font-extrabold font-mono text-pink-400">Core Countdown</span>
                <h3 className="text-base font-bold font-display mt-1 bg-gradient-to-r from-indigo-200 to-pink-200 bg-clip-text text-transparent">{examNameInput}</h3>
              </div>
              <button 
                onClick={() => setEditingTargetDate(!editingTargetDate)}
                className="text-xs bg-slate-900 hover:bg-slate-800 border border-indigo-500/30 text-indigo-300 hover:text-white px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                {editingTargetDate ? "Close" : "Change"}
              </button>
            </div>

            {editingTargetDate && (
              <div className="bg-slate-900/95 p-3.5 border border-indigo-500/30 rounded-xl text-slate-900 space-y-2 mb-4 relative z-10 shadow-inner">
                <input
                  type="text"
                  placeholder="Exam Name"
                  className="w-full text-xs font-sans px-2.5 py-1.5 bg-slate-950 text-white border border-slate-700 rounded-lg outline-none focus:ring-1 focus:ring-pink-400"
                  value={examNameInput}
                  onChange={(e) => setExamNameInput(e.target.value)}
                />
                <input
                  type="date"
                  className="w-full text-xs font-sans px-2.5 py-1.5 bg-slate-950 text-white border border-slate-700 rounded-lg outline-none focus:ring-1 focus:ring-pink-400"
                  value={examDateInput}
                  onChange={(e) => setExamDateInput(e.target.value)}
                />
              </div>
            )}

            <div className="flex items-baseline justify-center py-5 bg-slate-950/75 rounded-2xl border border-indigo-500/20 shadow-inner my-3 animate-pulse-slow">
              <span className="text-6xl font-extrabold font-display bg-gradient-to-r from-pink-450 via-rose-400 to-amber-400 bg-clip-text text-transparent tracking-tight">{daysLeft}</span>
              <span className="text-sm font-semibold text-slate-300 ml-1.5">days left</span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-indigo-300 mt-4 font-mono">
              <span>Target: {new Date(examDateInput).toLocaleDateString()}</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping"></span> Active</span>
            </div>

            <button 
              onClick={() => onNavigate("plans")} 
              className="mt-5 w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-xs py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-indigo-950/50 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              Generate Countdown Study Plan
            </button>
          </div>

          {/* Badges shelves */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white rounded-2xl p-6 border border-indigo-500/20 shadow-2xl">
            <h3 className="text-base font-display font-bold bg-gradient-to-r from-amber-400 to-yellow-250 bg-clip-text text-transparent mb-1">Your Trophy Shelf</h3>
            <p className="text-xs text-slate-400 mb-4 font-medium">Milestones unlocked during active studying</p>

            <div className="grid grid-cols-4 gap-2 text-center">
              {progress.badges.map((badge) => (
                <div key={badge.id} className="group relative flex flex-col items-center p-2 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-400/40 transition-colors cursor-help">
                  <div className="p-2 bg-gradient-to-tr from-amber-400 to-amber-600 text-white rounded-full mb-1 shadow-md shadow-amber-500/15">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 font-display truncate w-full">{badge.title}</span>
                  {/* Tooltip on Hover */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 hidden group-hover:block bg-slate-950 text-white text-[11px] p-2.5 rounded-xl border border-slate-800 shadow-2xl w-44 z-35 font-sans pointer-events-none">
                    <strong className="text-amber-450 block">{badge.title}</strong>
                    <p className="text-slate-350 text-[10px] mt-1 leading-normal font-medium">{badge.description}</p>
                  </div>
                </div>
              ))}
              {progress.badges.length === 0 && (
                <div className="col-span-4 py-6 text-center text-slate-500 text-xs font-medium">
                  No badges unlocked yet. Generate search content or answer quizzes to start!
                </div>
              )}
            </div>
          </div>

          {/* Peer Leaderboard */}
          <div className="bg-gradient-to-br from-white via-indigo-50/20 to-purple-50/10 rounded-2xl p-6 border border-indigo-100 shadow-xl">
            <h3 className="text-base font-display font-bold text-slate-950 bg-gradient-to-r from-indigo-950 to-purple-950 bg-clip-text text-transparent mb-1">Peer Leaderboard</h3>
            <p className="text-xs text-slate-500 mb-4 font-medium">Competitors in this exam cycle</p>

            <div className="space-y-3">
              {peers.map((peer, idx) => (
                <div 
                  key={idx} 
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    peer.name.includes("(You)") 
                      ? "bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border-indigo-300 shadow shadow-indigo-100 font-bold" 
                      : "bg-white border-slate-100 hover:border-slate-300 hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-450 font-mono font-bold w-4">{idx + 1}.</span>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${peer.avatarColor} shadow-inner`}>
                      {peer.name[0]}
                    </div>
                    <div>
                      <span className="text-xs text-slate-800 font-bold block">{peer.name}</span>
                      <span className="text-[10px] text-indigo-650 font-mono font-semibold">Level {peer.level} Scholar</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-extrabold text-slate-700">{peer.xp} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
