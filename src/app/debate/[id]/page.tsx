"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDebateStore } from "@/store/useDebateStore";
import { PERSONAS } from "@/lib/personas";
import { 
  Send, 
  ChevronLeft, 
  Scale, 
  ShieldAlert, 
  TrendingUp, 
  Brain, 
  Lightbulb, 
  BarChart2, 
  Sparkles,
  RefreshCw
} from "lucide-react";

export default function DebateArenaPage() {
  const router = useRouter();
  const params = useParams();
  const debateId = params?.id as string;
  
  // Connect to Zustand store
  const {
    isAnalyzing,
    isEvaluating,
    currentRound,
    userInputDisabled,
    selectedPersona,
    debateTopic,
    userSide,
    messages,
    telemetry,
    detectedFallacies,
    submitArgument,
    evaluateDebate,
    startNewDebate,
    resetDebate
  } = useDebateStore();

  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const persona = PERSONAS[selectedPersona] || PERSONAS.AGGRESSIVE_LAWYER;

  // Initial setup check: if messages are empty, initialize default debate
  useEffect(() => {
    if (messages.length === 0) {
      startNewDebate("AI Regulation", "Pro", "AGGRESSIVE_LAWYER");
    }
  }, [messages, startNewDebate]);

  // Scroll to bottom on new messages or when analyzing state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAnalyzing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || userInputDisabled) return;

    const textToSubmit = inputText;
    setInputText("");
    await submitArgument(textToSubmit);
  };

  const handleBackToDashboard = () => {
    resetDebate();
    router.push("/dashboard");
  };

  const handleEndDebate = async () => {
    if (messages.length <= 1) return;
    try {
      await evaluateDebate("mock-user-123", debateId);
      router.push(`/debate/${debateId}/evaluation`);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to run panel evaluation.");
    }
  };

  // Select dynamic feedback message during analysis
  const [analysisTipIndex, setAnalysisTipIndex] = useState(0);
  useEffect(() => {
    if (isAnalyzing) {
      const interval = setInterval(() => {
        setAnalysisTipIndex((prev) => (prev + 1) % 4);
      }, 800);
      return () => clearInterval(interval);
    }
  }, [isAnalyzing]);

  const analysisTips = [
    "Evaluating semantic structure...",
    "Scanning for logical fallacies...",
    "Assessing empirical support metrics...",
    "Formulating cross-examination rebuttal..."
  ];

  return (
    <div className="min-h-screen bg-[#08080a] text-slate-100 flex flex-col font-sans overflow-hidden">
      {/* Header bar - height of exactly 4rem (h-16) */}
      <header className="h-16 border-b border-slate-900 bg-[#08080a]/90 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 z-10 shrink-0">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white bg-slate-900/60 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-slate-800 hidden sm:block" />
          <div className="hidden sm:flex flex-col">
            <span className="text-xs text-slate-400 font-medium">Active Arena</span>
            <span className="text-xs text-slate-200 font-semibold truncate max-w-[200px] md:max-w-xs">
              Topic: {debateTopic}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {messages.length > 1 && (
            <button
              onClick={handleEndDebate}
              className="flex items-center space-x-1.5 text-xs text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 border border-transparent px-3 py-1.5 rounded-lg font-semibold transition-all shadow-md shadow-violet-500/20 cursor-pointer animate-pulse"
            >
              <span>End & Evaluate</span>
            </button>
          )}
          <div className={`px-2.5 py-1 rounded text-[10px] font-semibold border ${
            userSide === "Pro" 
              ? "bg-cyan-950/30 text-cyan-400 border-cyan-500/20" 
              : "bg-amber-950/30 text-amber-400 border-amber-500/20"
          }`}>
            STANCE: {userSide === "Pro" ? "PRO" : "CON"}
          </div>
          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400 font-bold">
            ROUND {currentRound}
          </div>
        </div>
      </header>

      {/* Main split-layout workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-4rem)] overflow-hidden">
        
        {/* Left Column Panel: Chat Arena (8 cols) */}
        <main className="lg:col-span-8 flex flex-col h-full bg-[#09090b] border-r border-slate-900/60 overflow-hidden relative">
          
          {/* Scrollable conversation thread */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
            {messages.map((message) => {
              const isUser = message.sender === "user";
              const showFallacies = isUser && message.fallacies && message.fallacies.length > 0;
              
              return (
                <div key={message.id} className="space-y-2.5 max-w-4xl mx-auto">
                  <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div 
                      className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-4.5 py-3.5 shadow-md transition-all duration-300 ${
                        isUser 
                          ? "bg-gradient-to-br from-violet-600/20 via-violet-700/10 to-transparent border border-violet-500/30 text-slate-100 rounded-tr-none animate-slide-in-right" 
                          : "bg-slate-900/80 border border-slate-800/80 text-slate-200 rounded-tl-none animate-slide-in-left"
                      }`}
                    >
                      {/* Avatar name header */}
                      <div className="flex items-center justify-between mb-1.5 text-[10px] text-slate-400 font-medium">
                        <span className="flex items-center space-x-1">
                          <span>{isUser ? "👤 You" : `${persona.avatar} ${persona.name}`}</span>
                          {!isUser && (
                            <span className="bg-slate-800 px-1 py-0.2 rounded border border-slate-700 text-[8px]">
                              Opponent
                            </span>
                          )}
                        </span>
                        <span>{message.timestamp}</span>
                      </div>

                      {/* Message body */}
                      <p className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                        {message.text}
                      </p>
                    </div>
                  </div>

                  {/* Inline Fallacy Notifications Area: Dedicated spacer layout */}
                  {isUser && (
                    <div className="flex justify-end pr-2 transition-all duration-300 min-h-[1.5rem]">
                      <div className="w-[85%] sm:w-[75%] flex flex-col space-y-1">
                        {showFallacies ? (
                          message.fallacies?.map((fallacy, idx) => (
                            <div 
                              key={idx}
                              className="bg-rose-950/40 border border-rose-500/30 rounded-lg p-2 flex items-start space-x-2 text-[11px] text-rose-300 animate-slide-in-up shadow-sm"
                            >
                              <ShieldAlert className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
                              <span>{fallacy}</span>
                            </div>
                          ))
                        ) : (
                          // Empty spacer to keep layout stable without shifting text flows
                          <div className="h-1" />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Analyzing Opponent State Bubble */}
            {isAnalyzing && (
              <div className="max-w-4xl mx-auto flex justify-start animate-pulse">
                <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl rounded-tl-none px-4.5 py-4 w-[85%] sm:w-[75%] flex items-center space-x-4">
                  <div className="relative shrink-0 flex items-center justify-center">
                    <div className="h-8 w-8 rounded-full border border-violet-500/20 bg-violet-950/20 flex items-center justify-center">
                      <RefreshCw className="h-4 w-4 text-violet-400 animate-spin" />
                    </div>
                  </div>
                  <div className="space-y-1 flex-1">
                    <p className="text-xs text-violet-400 font-semibold tracking-wide uppercase">
                      Opponent Analyzing
                    </p>
                    <p className="text-xs text-slate-400 font-mono">
                      {analysisTips[analysisTipIndex]}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Panel */}
          <footer className="p-4 border-t border-slate-900 bg-[#08080a] shrink-0">
            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative">
              <div className={`rounded-xl border bg-slate-900/60 p-2.5 transition-all duration-300 flex items-end space-x-2.5 ${
                isAnalyzing 
                  ? "border-violet-500/40 ring-1 ring-violet-500/25" 
                  : "border-slate-800 hover:border-slate-700 focus-within:border-violet-600/80 focus-within:ring-1 focus-within:ring-violet-600/50"
              }`}>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  disabled={userInputDisabled || isAnalyzing}
                  placeholder={
                    isAnalyzing 
                      ? "Waiting for opponent's response..." 
                      : `Type your ${userSide === "Pro" ? "affirmative" : "negative"} argument here...`
                  }
                  rows={2}
                  className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 border-0 focus:ring-0 outline-none resize-none min-h-[44px] scrollbar-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />

                <div className="flex flex-col space-y-2 items-center justify-end">
                  <button
                    type="submit"
                    disabled={userInputDisabled || isAnalyzing || !inputText.trim()}
                    className={`h-9 w-9 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                      inputText.trim() && !userInputDisabled && !isAnalyzing
                        ? "bg-violet-600 text-white shadow-md shadow-violet-600/20 hover:bg-violet-500"
                        : "bg-slate-800 text-slate-600 cursor-not-allowed"
                    }`}
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between px-1.5 mt-1.5 text-[10px] text-slate-500">
                <span>Press Enter to send, Shift+Enter for newline</span>
                <span>Characters: {inputText.length}</span>
              </div>
            </form>
          </footer>
        </main>

        {/* Right Column Panel: Telemetry Board (4 cols) - Fixed sticky sidebar */}
        <aside className="lg:col-span-4 bg-[#0a0a0c] p-6 flex flex-col h-full overflow-y-auto border-t lg:border-t-0 border-slate-900">
          
          <div className="space-y-6">
            {/* 1. Opponent Profile Details */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-4.5 space-y-3 shadow-sm">
              <div className="flex items-center space-x-3.5">
                <div className="h-11 w-11 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-center text-3xl shadow-inner shrink-0">
                  {persona.avatar}
                </div>
                <div>
                  <h3 className="font-bold text-slate-200">{persona.name}</h3>
                  <p className="text-xs text-violet-400 font-semibold tracking-wide uppercase">{persona.role}</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {persona.description}
              </p>
              <div className="border-t border-slate-800/50 pt-2.5 mt-1.5">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Opponent Strategy</p>
                <p className="text-xs italic text-slate-300 mt-1">
                  &ldquo;{persona.slogan}&rdquo;
                </p>
              </div>
            </div>

            {/* 2. Real-Time Health Bars (Argument Strength Meters) */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-4.5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                  <BarChart2 className="h-4 w-4 text-cyan-400" />
                  <span>Argument Strength</span>
                </h4>
                <span className="text-[10px] text-slate-500 font-medium">Live Telemetry</span>
              </div>

              {/* Logic Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-300 flex items-center space-x-1">
                    <Brain className="h-3.5 w-3.5 text-violet-400" />
                    <span>Logic Consistency</span>
                  </span>
                  <span className="font-bold text-violet-400">{telemetry.logic}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-900">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-400 transition-all duration-700 ease-out shadow-sm shadow-violet-500/20"
                    style={{ width: `${telemetry.logic}%` }}
                  />
                </div>
              </div>

              {/* Evidence Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-300 flex items-center space-x-1">
                    <Scale className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Empirical Evidence</span>
                  </span>
                  <span className="font-bold text-cyan-400">{telemetry.evidence}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-900">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-700 ease-out shadow-sm shadow-cyan-500/20"
                    style={{ width: `${telemetry.evidence}%` }}
                  />
                </div>
              </div>

              {/* Persuasion Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-300 flex items-center space-x-1">
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Rhetoric & Persuasion</span>
                  </span>
                  <span className="font-bold text-emerald-400">{telemetry.persuasion}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-900">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-700 ease-out shadow-sm shadow-emerald-500/20"
                    style={{ width: `${telemetry.persuasion}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 3. Logical Fallacies Track Record */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-4.5 space-y-3.5 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5 border-b border-slate-800/50 pb-2">
                <ShieldAlert className="h-4 w-4 text-rose-400" />
                <span>Session Fallacy Ledger</span>
              </h4>

              {detectedFallacies.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-500 flex flex-col items-center justify-center space-y-1">
                  <Sparkles className="h-5 w-5 text-amber-500/50 animate-pulse" />
                  <span>No fallacies detected in this round. Keep it clean!</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-500">Detected in current submission:</p>
                  {detectedFallacies.map((fallacy, idx) => (
                    <div 
                      key={idx} 
                      className="text-xs bg-slate-950/60 border border-slate-900/60 p-2.5 rounded-lg text-rose-300 flex items-start space-x-2"
                    >
                      <span className="text-rose-400 font-bold shrink-0">•</span>
                      <span>{fallacy}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Tips Board */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-4.5 space-y-3 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <Lightbulb className="h-4 w-4 text-amber-400" />
                <span>Coach Strategy Tip</span>
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                {selectedPersona === "AGGRESSIVE_LAWYER" ? (
                  "Victor Vance triggers when you make broad statements. Counter him by explicitly defining your terms and presenting a tightly chained sequence of logical deductions."
                ) : (
                  "Dr. Hartley ignores pure opinions. Focus on citing numbers (e.g. percentages, years) and historical case studies. Ensure every claim has a supporting metric."
                )}
              </p>
            </div>

          </div>
        </aside>

      </div>

      {/* High-Tech Judicial Panel Loading Overlay */}
      {isEvaluating && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center space-y-6 animate-fade-in">
          <div className="relative">
            <div className="h-16 w-16 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
            <Brain className="h-6 w-6 text-cyan-400 absolute top-5 left-5 animate-pulse" />
          </div>
          
          <div className="text-center space-y-2 max-w-sm px-4">
            <h3 className="text-lg font-bold text-white tracking-wide uppercase bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              AI Judicial Panel Convening
            </h3>
            <p className="text-xs text-slate-400 animate-pulse">
              Cross-examining transcripts, assessing empirical grounds, and scoring rhetorical pacing. Please wait...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
