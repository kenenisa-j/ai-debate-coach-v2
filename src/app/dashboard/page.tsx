"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useDebateStore } from "@/store/useDebateStore";
import { PERSONAS } from "@/lib/personas";
import { 
  Award, 
  History, 
  Plus, 
  ArrowRight, 
  X, 
  Scale, 
  TrendingUp, 
  Calendar, 
  Target, 
  UserCheck 
} from "lucide-react";

// Mock history data for past debates
const PAST_DEBATES = [
  {
    id: "past-1",
    topic: "AI Regulation",
    side: "Pro" as const,
    score: 87,
    date: "2026-06-11",
    personaId: "AGGRESSIVE_LAWYER",
    result: "Victory",
  },
  {
    id: "past-2",
    topic: "Universal Basic Income",
    side: "Con" as const,
    score: 64,
    date: "2026-06-08",
    personaId: "PROFESSOR",
    result: "Defeat",
  },
  {
    id: "past-3",
    topic: "AI Regulation",
    side: "Con" as const,
    score: 79,
    date: "2026-06-03",
    personaId: "AGGRESSIVE_LAWYER",
    result: "Victory",
  },
  {
    id: "past-4",
    topic: "Genetic Engineering",
    side: "Pro" as const,
    score: 91,
    date: "2026-05-28",
    personaId: "PROFESSOR",
    result: "Victory",
  },
];

const TOPICS = [
  { id: "AI Regulation", label: "AI Regulation & Safety Guardrails" },
  { id: "Universal Basic Income", label: "Universal Basic Income (UBI)" },
  { id: "Space Exploration", label: "State-Funded Space Colonization" },
  { id: "Climate Action", label: "Carbon Tax vs. Free Market Adaptation" },
];

export default function DashboardPage() {
  const router = useRouter();
  const startNewDebate = useDebateStore((state) => state.startNewDebate);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0].id);
  const [chosenSide, setChosenSide] = useState<"Pro" | "Con">("Pro");
  const [selectedPersonaId, setSelectedPersonaId] = useState("AGGRESSIVE_LAWYER");

  const handleLaunchDebate = () => {
    // Generate a unique ID for the debate session
    const debateId = `debate-${Date.now()}`;
    
    // Initialize debate state in store
    startNewDebate(selectedTopic, chosenSide, selectedPersonaId);
    
    // Close modal & redirect
    setIsModalOpen(false);
    router.push(`/debate/${debateId}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-100 flex flex-col font-sans">
      {/* Top Glass Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/60 bg-[#0a0a0c]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-md shadow-violet-500/20">
              A
            </div>
            <span className="font-semibold text-lg tracking-wider bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              ARGUMENT.INTEL
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 bg-slate-900/60 px-3 py-1.5 rounded-full border border-slate-800 text-xs text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>API Gateway Connected</span>
            </div>
            <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-medium text-sm text-cyan-400">
              SL
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        
        {/* Step 1: Overall Skill Level Badge & Stats Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900/90 via-[#0f0f13] to-slate-900/60 p-6 md:p-8 shadow-xl shadow-black/40">
          {/* Subtle grid background */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px]" />
          
          {/* Decorative glowing gradient orb */}
          <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-violet-600/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-cyan-600/10 blur-3xl" />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center space-x-2.5 bg-violet-950/40 border border-violet-500/30 px-3 py-1.5 rounded-full text-xs font-semibold text-violet-300">
                <Award className="h-4 w-4 text-violet-400" />
                <span>Rank: Silver Logician - Top 24%</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Debate Training Center <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">v2.0</span>
              </h1>
              <p className="text-slate-400 text-sm md:text-base max-w-2xl">
                Refine your critical thinking, identify logic flaws, and test your argumentation limits against fine-tuned tactical opponent personas.
              </p>
            </div>
            
            <div className="flex shrink-0">
              <button
                onClick={() => setIsModalOpen(true)}
                className="group relative inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold tracking-wide text-white transition-all bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 focus:outline-none shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transform hover:-translate-y-0.5"
              >
                <Plus className="mr-2 h-4 w-4" />
                Start New Debate
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800/80 text-center sm:text-left">
            <div className="space-y-1.5 p-3 rounded-lg hover:bg-slate-900/30 transition-colors">
              <div className="flex items-center justify-center sm:justify-start space-x-1 text-slate-400 text-xs font-medium">
                <Target className="h-3.5 w-3.5 text-cyan-400" />
                <span>Win Rate</span>
              </div>
              <p className="text-2xl font-bold text-white">75%</p>
            </div>
            <div className="space-y-1.5 p-3 rounded-lg hover:bg-slate-900/30 transition-colors">
              <div className="flex items-center justify-center sm:justify-start space-x-1 text-slate-400 text-xs font-medium">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                <span>Avg. Logic Score</span>
              </div>
              <p className="text-2xl font-bold text-white">80.5</p>
            </div>
            <div className="space-y-1.5 p-3 rounded-lg hover:bg-slate-900/30 transition-colors">
              <div className="flex items-center justify-center sm:justify-start space-x-1 text-slate-400 text-xs font-medium">
                <UserCheck className="h-3.5 w-3.5 text-indigo-400" />
                <span>Rounds Completed</span>
              </div>
              <p className="text-2xl font-bold text-white">28</p>
            </div>
            <div className="space-y-1.5 p-3 rounded-lg hover:bg-slate-900/30 transition-colors">
              <div className="flex items-center justify-center sm:justify-start space-x-1 text-slate-400 text-xs font-medium">
                <Scale className="h-3.5 w-3.5 text-amber-400" />
                <span>Accuracy Percentile</span>
              </div>
              <p className="text-2xl font-bold text-white">88th</p>
            </div>
          </div>
        </section>

        {/* Step 1: Card-Based Debate History Grid */}
        <section className="space-y-4">
          <div className="flex items-center space-x-2">
            <History className="h-5 w-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Recent Debates</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PAST_DEBATES.map((debate) => {
              const persona = PERSONAS[debate.personaId];
              const isVictory = debate.result === "Victory";
              return (
                <div 
                  key={debate.id}
                  className="group relative overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/40 p-5 hover:bg-slate-900/60 hover:border-slate-700/80 transition-all duration-300 shadow-md flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-base text-slate-200 group-hover:text-white transition-colors">
                        {debate.topic}
                      </h3>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        isVictory 
                          ? "bg-emerald-950/60 text-emerald-400 border border-emerald-500/20" 
                          : "bg-rose-950/60 text-rose-400 border border-rose-500/20"
                      }`}>
                        {debate.result} ({debate.score} pts)
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="bg-slate-800 px-2.5 py-1 rounded-md text-slate-300 font-medium">
                        Side: <span className={debate.side === "Pro" ? "text-cyan-400 font-bold" : "text-amber-400 font-bold"}>{debate.side}</span>
                      </span>
                      <span className="bg-slate-800 px-2.5 py-1 rounded-md text-slate-300 flex items-center space-x-1">
                        <span>{persona?.avatar || "👤"}</span>
                        <span>vs. {persona?.name || "Opponent"}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-800/50 text-slate-500 text-xs">
                    <span className="flex items-center space-x-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{debate.date}</span>
                    </span>
                    <span className="text-violet-400 group-hover:text-violet-300 transition-colors flex items-center space-x-1 font-semibold">
                      <span>View analysis</span>
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 bg-[#0a0a0c] py-6 text-center text-xs text-slate-500">
        <p>© 2026 Argument Intelligence Platform. For educational and training purposes only.</p>
      </footer>

      {/* Start New Debate Configuration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/90 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Scale className="h-5 w-5 text-violet-400" />
                <h2 className="text-lg font-bold text-white">Configure Debate Session</h2>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Option 1: Select Topic */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  1. Select Debate Topic
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TOPICS.map((topic) => {
                    const isSelected = selectedTopic === topic.id;
                    return (
                      <button
                        key={topic.id}
                        onClick={() => setSelectedTopic(topic.id)}
                        className={`text-left p-4 rounded-xl border text-sm transition-all ${
                          isSelected 
                            ? "bg-violet-950/30 border-violet-500 text-white shadow-lg shadow-violet-500/10" 
                            : "bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
                        }`}
                      >
                        <p className="font-semibold">{topic.id}</p>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">{topic.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Option 2: Choose Side */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  2. Choose Your Stance
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setChosenSide("Pro")}
                    className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                      chosenSide === "Pro"
                        ? "bg-cyan-950/40 border-cyan-500 text-cyan-400 shadow-md shadow-cyan-500/10"
                        : "bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    PRO (Affirmative)
                  </button>
                  <button
                    onClick={() => setChosenSide("Con")}
                    className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                      chosenSide === "Con"
                        ? "bg-amber-950/40 border-amber-500 text-amber-400 shadow-md shadow-amber-500/10"
                        : "bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    CON (Negative)
                  </button>
                </div>
              </div>

              {/* Option 3: Select Opponent Persona */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  3. Select Opponent Persona
                </label>
                <div className="space-y-3">
                  {Object.values(PERSONAS).map((persona) => {
                    const isSelected = selectedPersonaId === persona.id;
                    return (
                      <button
                        key={persona.id}
                        onClick={() => setSelectedPersonaId(persona.id)}
                        className={`w-full text-left p-4 rounded-xl border flex items-start space-x-4 transition-all ${
                          isSelected 
                            ? "bg-slate-800/80 border-violet-500 text-white shadow-md" 
                            : "bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        <div className="h-10 w-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl shrink-0">
                          {persona.avatar}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <p className="font-semibold text-sm">{persona.name}</p>
                            <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">
                              {persona.role}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2">{persona.description}</p>
                          {isSelected && (
                            <p className="text-xs italic text-violet-400 mt-2 font-medium">
                              &ldquo;{persona.slogan}&rdquo;
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-end space-x-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLaunchDebate}
                className="px-5 py-2.5 text-xs font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white rounded-lg shadow-lg shadow-violet-500/20 hover:shadow-violet-500/35 transition-all transform hover:-translate-y-0.5"
              >
                Launch Debate Arena
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
