"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDebateStore } from "@/store/useDebateStore";
import { PERSONAS } from "@/lib/personas";
import { 
  Award, 
  Brain, 
  Scale, 
  TrendingUp, 
  ChevronLeft, 
  ShieldAlert, 
  Calendar, 
  BookOpen, 
  Copy, 
  Check,
  Zap,
  Activity,
  History,
  Sparkles
} from "lucide-react";
import { DiagnosticRow, TimelineEvent, DebaterArchetypeProfile } from "@/types/evaluation";

function deriveDebaterArchetype(logic: number, research: number, rhetoric: number): DebaterArchetypeProfile {
  // 1. Grandmaster: all scores >= 80
  if (logic >= 80 && research >= 80 && rhetoric >= 80) {
    return {
      name: "The Grandmaster",
      emoji: "🏆",
      description: "A balanced and lethal debater who seamlessly blends logic, evidence, and rhetorical persuasion.",
      strengths: [
        "Airtight deductive reasoning across all arguments",
        "Impeccable empirical grounding and source density",
        "Highly engaging, dynamic rhetorical delivery"
      ],
      weaknesses: [
        "Can occasionally be perceived as overly rehearsed",
        "High expectation burden; opponents will scrutinize every detail"
      ]
    };
  }

  // 2. Sophist: high rhetoric and logic, low research
  if (rhetoric >= 70 && logic >= 70 && research < 70) {
    return {
      name: "The Sophist",
      emoji: "🔮",
      description: "You construct beautifully structured and persuasive arguments that sound incredibly convincing, even when lacking real-world empirical backing.",
      strengths: [
        "Elegant framing and rhetorical appeal",
        "Plausible deductive reasoning chains",
        "Strong audience control and engagement"
      ],
      weaknesses: [
        "Highly vulnerable to direct fact-checking",
        "Absence of hard empirical statistics or references"
      ]
    };
  }

  // 3. Fact-Checker: high evidence and logic, low rhetoric
  if (research >= 70 && logic >= 70 && rhetoric < 70) {
    return {
      name: "The Fact-Checker",
      emoji: "🔍",
      description: "You demolish opponent claims with cold hard facts and rigorous proof, but struggle to present them with engaging rhetoric.",
      strengths: [
        "Factually bulletproof assertions",
        "Syllogistically sound and coherent structures",
        "Objective, unbiased, and analytical tone"
      ],
      weaknesses: [
        "Dry presentation that can fail to hold audience interest",
        "Relies too heavily on data rather than human connection"
      ]
    };
  }

  // 4. Philosopher-King: high logic, logic is highest or equal
  if (logic >= 75 && logic >= research && logic >= rhetoric) {
    return {
      name: "The Philosopher-King",
      emoji: "🏛️",
      description: "A master of pure reason. You construct flawless syllogisms, map out clean deductive chains, and spot logical fallacies instantly.",
      strengths: [
        "Syllogistic precision and formal logic structure",
        "Quick detection of opponent contradictions",
        "Clear step-by-step layout of premises"
      ],
      weaknesses: [
        "Can appear dry or overly academic",
        "Sometimes neglects raw empirical data in favor of theoretical validity"
      ]
    };
  }

  // 5. Empirical Scholar: high evidence, evidence is highest or equal
  if (research >= 75 && research >= logic && research >= rhetoric) {
    return {
      name: "The Empirical Scholar",
      emoji: "📊",
      description: "A walking database. You ground every argument in statistics, literature, and verifiable empirical facts.",
      strengths: [
        "High citation density and source reliability",
        "Concrete metrics that ground arguments in reality",
        "Strong defense against speculative claims"
      ],
      weaknesses: [
        "Risks drowning the audience in numbers",
        "May struggle to form emotional connections (pathos)"
      ]
    };
  }

  // 6. Charismatic Orator: high rhetoric, rhetoric is highest or equal
  if (rhetoric >= 75 && rhetoric >= logic && rhetoric >= research) {
    return {
      name: "The Charismatic Orator",
      emoji: "🎭",
      description: "A master of tone, pacing, and storytelling. You captivate the audience and move them emotionally, creating powerful rhetorical momentum.",
      strengths: [
        "Deep emotional resonance and audience empathy",
        "Flawless verbal pacing and structural delivery",
        "Compelling narrative structure and ethos"
      ],
      weaknesses: [
        "Arguments can lack structural syllogistic validity",
        "Struggles under rigorous factual cross-examination"
      ]
    };
  }

  // 7. Pragmatic Maverick: fallback / balanced
  return {
    name: "The Pragmatic Maverick",
    emoji: "🃏",
    description: "A highly adaptable and versatile debater. You don't rely on a single dominant strategy, shifting your style to exploit the opponent's weaknesses.",
    strengths: [
      "High tactical flexibility and unpredictability",
      "Jack-of-all-trades capabilities across logic and style",
      "Dynamic response pattern that catches opponents off-guard"
    ],
    weaknesses: [
      "Lacks a signature, dominant, high-score specialty",
      "Points can occasionally feel scattered or disjointed"
    ]
  };
}

export default function PostDebateDiagnosticView() {
  const router = useRouter();
  const params = useParams();
  const debateId = params?.id as string;

  const { evaluationResult, messages, debateTopic, userSide, selectedPersona, resetDebate } = useDebateStore();

  // Local state to store extracted data (handles page refresh from LocalStorage fallback)
  const [localEval, setLocalEval] = useState<any>(null);
  const [messagesList, setMessagesList] = useState<any[]>([]);
  const [topicName, setTopicName] = useState("AI Regulation");
  const [sideStance, setSideStance] = useState<"Pro" | "Con">("Pro");
  const [personaId, setPersonaId] = useState("AGGRESSIVE_LAWYER");
  
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let evalData = evaluationResult;
    let storedMessages = messages;
    let storedTopic = debateTopic;
    let storedSide = userSide;
    let storedPersona = selectedPersona;

    // LocalStorage fallback for page refreshes
    if (!evalData && debateId) {
      const stored = localStorage.getItem(`debate-eval-${debateId}`);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          evalData = parsed.result;
          storedMessages = parsed.messages || [];
          storedTopic = parsed.topic || "AI Regulation";
          storedSide = parsed.userSide || "Pro";
          storedPersona = parsed.persona || "AGGRESSIVE_LAWYER";
        } catch (e) {
          console.error("Failed to parse stored evaluation data:", e);
        }
      }
    }

    if (evalData) {
      setLocalEval(evalData);
      setMessagesList(storedMessages);
      setTopicName(storedTopic);
      setSideStance(storedSide);
      setPersonaId(storedPersona);
    }
    setLoading(false);
  }, [debateId, evaluationResult, messages, debateTopic, userSide, selectedPersona]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07070a] text-slate-100 flex flex-col items-center justify-center space-y-4 font-sans">
        <div className="h-10 w-10 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
        <p className="text-xs text-slate-400 font-mono tracking-wide animate-pulse">Loading analysis report...</p>
      </div>
    );
  }

  // Handle missing data gracefully
  if (!localEval) {
    return (
      <div className="min-h-screen bg-[#07070a] text-slate-100 flex flex-col items-center justify-center space-y-6 font-sans px-4">
        <ShieldAlert className="h-14 w-14 text-rose-500 animate-bounce" />
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-white">Evaluation Data Not Found</h2>
          <p className="text-sm text-slate-400 max-w-sm">
            We couldn't retrieve the scorecard for debate ID: <code className="text-rose-300 font-mono">{debateId}</code>.
          </p>
        </div>
        <button
          onClick={() => router.push("/dashboard")}
          className="flex items-center space-x-2 bg-slate-900 border border-slate-800 hover:border-slate-700 px-4 py-2 rounded-xl text-sm font-semibold transition-colors text-slate-300 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Return to Dashboard</span>
        </button>
      </div>
    );
  }

  const persona = PERSONAS[personaId] || PERSONAS.AGGRESSIVE_LAWYER;
  const masterScore = localEval.masterScore;

  // Determine Rank based on score
  let rankName = "Bronze Debater";
  let rankDescription = "Working on fundamentals of evidence structures and fallacies.";
  let rankColor = "text-amber-500 bg-amber-950/20 border-amber-500/30";

  if (masterScore >= 90) {
    rankName = "Apex Dialectician";
    rankDescription = "Flawless reasoning, rich evidentiary support, and bulletproof delivery dynamics.";
    rankColor = "text-cyan-400 bg-cyan-950/30 border-cyan-400/25";
  } else if (masterScore >= 80) {
    rankName = "Gold Logician";
    rankDescription = "Strong logical structures with minor rhetorical pacing recommendations.";
    rankColor = "text-violet-400 bg-violet-950/30 border-violet-400/25";
  } else if (masterScore >= 70) {
    rankName = "Silver Prosecutor";
    rankDescription = "Capable analytical skills, though evidence depth and syllogisms require polish.";
    rankColor = "text-slate-300 bg-slate-800/40 border-slate-700/40";
  }

  // Map Database Results to UI Diagnostic Rows
  const getCategoryTip = (category: string, score: number): string => {
    if (category === 'Logic (Logos)') {
      if (score >= 85) return "Exceptional reasoning. Continue mapping deductive chains and call out implicit premises early.";
      if (score >= 70) return "Solid structure, but watch out for absolute terms ('always', 'never') that weaken logical validity.";
      return "Prioritize structural rules. Build formal syllogisms and avoid jumping to unearned conclusions.";
    } else if (category === 'Evidence (Ethos)') {
      if (score >= 85) return "Superb citation density. Maintain this level of empirical precision in all future debates.";
      if (score >= 70) return "Good references, but try to cite specific statistics, studies, or dates rather than general trends.";
      return "Critical grounding issue. Avoid unbacked assumptions. Introduce concrete data, percentages, or historical case studies.";
    } else {
      if (score >= 85) return "Masterful delivery. You are effectively balancing ethos, pathos, and logos to maintain rhetorical control.";
      if (score >= 70) return "Engaging arguments, but try adjusting your pacing and emotional tone to keep your opponent defensive.";
      return "Persuasion bottleneck. Structure your points using rhetorical devices, and keep emotional appeals grounded in facts.";
    }
  };

  const parseFeedback = (rawFeedback: any): string => {
    if (Array.isArray(rawFeedback)) {
      return rawFeedback.join(" ");
    }
    if (typeof rawFeedback === "string") return rawFeedback;
    return JSON.stringify(rawFeedback);
  };

  const diagnostics: DiagnosticRow[] = [
    {
      category: 'Logic (Logos)',
      score: localEval.logicScore,
      feedback: parseFeedback(localEval.logicFeedback),
      tip: getCategoryTip('Logic (Logos)', localEval.logicScore)
    },
    {
      category: 'Evidence (Ethos)',
      score: localEval.researchScore,
      feedback: parseFeedback(localEval.researchFeedback),
      tip: getCategoryTip('Evidence (Ethos)', localEval.researchScore)
    },
    {
      category: 'Persuasion (Pathos)',
      score: localEval.rhetoricScore,
      feedback: parseFeedback(localEval.rhetoricFeedback),
      tip: getCategoryTip('Persuasion (Pathos)', localEval.rhetoricScore)
    }
  ];

  // Build Chronological Timeline Events dynamically from Messages list
  const timelineEvents: TimelineEvent[] = [];
  
  timelineEvents.push({
    id: "start",
    round: 0,
    title: "Arena Session Commenced",
    type: "info",
    description: `Stance: ${sideStance.toUpperCase()} | Opponent: ${persona.name} (${persona.role}).`
  });

  let roundNum = 1;
  messagesList.forEach((msg) => {
    if (msg.sender === "user") {
      timelineEvents.push({
        id: msg.id,
        round: roundNum,
        title: `Round ${roundNum}: Affirmative Argument`,
        type: "info",
        description: msg.text.length > 200 ? msg.text.substring(0, 200) + "..." : msg.text
      });

      if (msg.fallacies && msg.fallacies.length > 0) {
        msg.fallacies.forEach((fallacy: string, fIdx: number) => {
          timelineEvents.push({
            id: `${msg.id}-fallacy-${fIdx}`,
            round: roundNum,
            title: `Fallacy Warning (Round ${roundNum})`,
            type: "warning",
            description: fallacy
          });
        });
      }
    } else {
      timelineEvents.push({
        id: msg.id,
        round: roundNum,
        title: `Round ${roundNum}: Opponent Rebuttal`,
        type: "info",
        description: msg.text.length > 200 ? msg.text.substring(0, 200) + "..." : msg.text
      });
      roundNum++;
    }
  });

  timelineEvents.push({
    id: "complete",
    round: roundNum - 1,
    title: "Judicial Panel Decision Published",
    type: "info",
    description: `Master rating of ${masterScore}% average score finalized across three parallel agent judges.`
  });

  const handleBackToDashboard = () => {
    resetDebate();
    router.push("/dashboard");
  };

  const handleExportMarkdown = () => {
    const lines = [
      `# AI Debate Coach 2.0 - Evaluation Report`,
      `**Topic:** ${topicName}`,
      `**Stance:** ${sideStance}`,
      `**Opponent:** ${persona.name} (${persona.role})`,
      `**Master Score:** ${masterScore}%`,
      `**Rank:** ${rankName}`,
      `\n## Diagnostic Critiques`,
    ];

    diagnostics.forEach((d) => {
      lines.push(`### ${d.category} (Score: ${d.score}%)`);
      lines.push(`- **Judge Feedback:** ${d.feedback}`);
      lines.push(`- **Strategic Tip:** ${d.tip}`);
    });

    lines.push(`\n## Session Timeline`);
    timelineEvents.forEach((e) => {
      const icon = e.type === "warning" ? "⚠️" : "ℹ️";
      lines.push(`- **[Round ${e.round}] ${icon} ${e.title}**: ${e.description}`);
    });

    navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // SVG Radial Ring Calculations
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (masterScore / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#07070a] text-slate-100 flex flex-col font-sans">
      {/* Top Glass Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/40 bg-[#07070a]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBackToDashboard}
              className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white bg-slate-900/60 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Report Card</span>
              <span className="text-xs text-slate-300 font-semibold truncate max-w-xs">{topicName}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportMarkdown}
              className="flex items-center space-x-1.5 text-xs text-slate-300 hover:text-white bg-slate-900 border border-slate-850 hover:border-slate-700 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied" : "Export markdown"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-hidden">
        
        {/* Left Side: Scorecard Dashboard Overview (7 Columns) */}
        <section className="lg:col-span-7 space-y-6 overflow-y-auto pr-0 lg:pr-2 scrollbar-thin">
          
          {/* Radial score card with rank */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900/95 via-[#0c0c10] to-slate-900/50 p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-center gap-8">
            <div className="absolute inset-0 opacity-5 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:20px_20px]" />
            <div className="absolute top-0 right-0 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl -z-10" />
            
            {/* SVG radial ring progress */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="w-36 h-36 transform -rotate-90">
                {/* Track circle */}
                <circle 
                  cx="72" 
                  cy="72" 
                  r={radius} 
                  className="stroke-slate-800/50 fill-transparent" 
                  strokeWidth="8" 
                />
                {/* Progress circle */}
                <circle 
                  cx="72" 
                  cy="72" 
                  r={radius} 
                  className="stroke-violet-500 fill-transparent transition-all duration-1000 ease-out" 
                  strokeWidth="8" 
                  strokeDasharray={circumference} 
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              {/* Inner score reading */}
              <div className="absolute text-center">
                <span className="text-3xl font-extrabold text-white tracking-tight">{masterScore}%</span>
                <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Judges' Avg</p>
              </div>
            </div>

            {/* Rank info */}
            <div className="space-y-3 flex-1 text-center sm:text-left">
              <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${rankColor}`}>
                <Award className="h-4 w-4" />
                <span>{rankName}</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">Judicial Panel Assessment</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {rankDescription} Your arguments were processed through three parallel judge nodes specialized in logic validity, citation verification, and rhetoric persuasion.
              </p>
            </div>
          </div>

          {/* Diagnostic breakdown rows */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1.5">
              <Activity className="h-4 w-4 text-violet-400" />
              <span>Granular Metric Breakdowns</span>
            </h3>

            <div className="space-y-4">
              {diagnostics.map((d, index) => {
                // Style variables based on category
                let barColor = "bg-violet-500";
                let textGlow = "text-violet-400";
                let bgBadge = "bg-violet-950/30 border-violet-500/20";
                let Icon = Brain;

                if (d.category === 'Evidence (Ethos)') {
                  barColor = "bg-cyan-500";
                  textGlow = "text-cyan-400";
                  bgBadge = "bg-cyan-950/30 border-cyan-500/20";
                  Icon = Scale;
                } else if (d.category === 'Persuasion (Pathos)') {
                  barColor = "bg-emerald-500";
                  textGlow = "text-emerald-400";
                  bgBadge = "bg-emerald-950/30 border-emerald-500/20";
                  Icon = TrendingUp;
                }

                return (
                  <div 
                    key={index}
                    className="rounded-xl border border-slate-850 bg-slate-900/20 p-5 space-y-4 shadow-sm"
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className={`h-8 w-8 rounded-lg ${bgBadge} border flex items-center justify-center`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-sm text-slate-200">{d.category}</span>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <span className={`text-base font-extrabold ${textGlow}`}>{d.score}%</span>
                        <div className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden hidden sm:block">
                          <div 
                            className={`h-full rounded-full ${barColor} transition-all duration-700 ease-out`} 
                            style={{ width: `${d.score}%` }} 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Feedback bullet block */}
                    <div className="text-xs text-slate-300 bg-slate-950/30 border border-slate-900/60 p-3.5 rounded-lg space-y-2 leading-relaxed">
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Judge Critique</p>
                      <p className="whitespace-pre-wrap">{d.feedback}</p>
                    </div>

                    {/* Coach Strategic Tip alert box */}
                    <div className="bg-slate-950/50 border border-slate-850 p-3.5 rounded-lg flex items-start space-x-2.5 text-xs">
                      <Zap className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-bold text-amber-300">Coach Strategy Tip:</span>
                        <p className="text-slate-400 leading-relaxed">{d.tip}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Side: Debate Event Chronology Timeline (5 Columns) */}
        <aside className="lg:col-span-5 flex flex-col h-full space-y-4 overflow-hidden">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1.5">
            <History className="h-4 w-4 text-cyan-400" />
            <span>Session Event Ledger</span>
          </h3>

          <div className="flex-1 overflow-y-auto rounded-xl border border-slate-850 bg-slate-900/10 p-5 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
            <div className="relative border-l border-slate-800/80 ml-3.5 space-y-6 pb-2">
              {timelineEvents.map((event, index) => {
                const isWarning = event.type === "warning";
                
                return (
                  <div key={event.id || index} className="relative pl-7 group">
                    {/* Circle Node indicator */}
                    <div className={`absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border transition-all duration-300 ${
                      isWarning 
                        ? "bg-rose-500 border-rose-400/40 ring-4 ring-rose-950/20 group-hover:scale-125" 
                        : "bg-slate-700 border-slate-600 ring-4 ring-slate-950/20 group-hover:bg-violet-400 group-hover:border-violet-300"
                    }`} />
                    
                    {/* Event Details Card */}
                    <div className={`rounded-xl border p-4.5 space-y-2.5 transition-all duration-300 ${
                      isWarning 
                        ? "bg-rose-950/10 border-rose-500/20 group-hover:border-rose-500/35 shadow-sm shadow-rose-900/5" 
                        : "bg-slate-900/30 border-slate-850/80 group-hover:border-slate-800 shadow-inner"
                    }`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                          Round {event.round}
                        </span>
                        
                        {isWarning && (
                          <span className="flex items-center space-x-1 bg-rose-950/30 border border-rose-500/25 px-1.5 py-0.5 rounded text-[8px] font-bold text-rose-300 uppercase tracking-widest">
                            <ShieldAlert className="h-3 w-3 text-rose-400" />
                            <span>FALLACY</span>
                          </span>
                        )}
                      </div>

                      <h4 className={`text-xs font-bold tracking-tight ${isWarning ? "text-rose-300" : "text-slate-200"}`}>
                        {event.title}
                      </h4>

                      <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">
                        {event.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

      </main>
    </div>
  );
}
