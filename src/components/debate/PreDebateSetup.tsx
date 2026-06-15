import React from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Swords, UserCheck, Award, Compass } from "lucide-react";
import { useDebateStore } from "@/store/useDebateStore";

// Mapping between internal stance enum and store's userSide string
const stanceMap: Record<"AFFIRMATIVE" | "NEGATIVE", "Pro" | "Con"> = {
  AFFIRMATIVE: "Pro",
  NEGATIVE: "Con",
};

export default function PreDebateSetup() {
  const router = useRouter();
  const {
    debateTopic,
    difficulty,
    userStance,
    setDifficulty,
    setUserStance,
    startNewDebate,
  } = useDebateStore();

  // Handlers ---------------------------------------------------------------
  const handleStanceSelect = (stance: "AFFIRMATIVE" | "NEGATIVE") => {
    setUserStance(stance);
    // Also reflect the choice in the legacy `userSide` field used by the rest of the app
    // The store does not have a direct setter for `userSide`, but `startNewDebate`
    // will initialise it, so we just store the preferred stance here.
  };

  const handleDifficultySelect = (level: "EASY" | "MEDIUM" | "HARD") => {
    setDifficulty(level);
  };

  const handleEnterArena = () => {
    // Initialise a new debate with the current topic, side, and the currently selected persona.
    // The persona is already stored in the global store; we simply reuse it.
    // `userStance` is stored as AFFIRMATIVE/NEGATIVE – map it to the legacy "Pro"/"Con" value.
    const side = stanceMap[userStance];
    // `selectedPersona` is already in the store; we read it for completeness.
    const personaId = useDebateStore.getState().selectedPersona;
    startNewDebate(debateTopic, side, personaId);
    // Transition to the arena view. The exact route id is generated elsewhere – we navigate to the generic arena path.
    router.push("/debate");
  };

  // UI --------------------------------------------------------------------
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#07070a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0c0c10] to-slate-900/50 p-6">
      <section className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-[#0c0c14]/80 p-8 backdrop-blur-md shadow-xl">
        {/* Header – Topic */}
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-extrabold text-white tracking-wider">
            Prepare for the Debate
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            <span className="font-medium text-slate-200">Topic:</span> {debateTopic}
          </p>
        </header>

        {/* Stance selector */}
        <div className="mb-6 space-y-2">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <UserCheck className="h-4 w-4 text-sky-400" />
            Choose Your Stance
          </h2>
          <div className="flex gap-4">
            {/* Affirmative */}
            <button
              onClick={() => handleStanceSelect("AFFIRMATIVE")}
              className={`flex-1 rounded-xl border p-4 transition-all duration-200 ${
                userStance === "AFFIRMATIVE"
                  ? "bg-sky-600/30 border-sky-500 text-sky-100"
                  : "bg-slate-800/30 border-slate-700 text-slate-400 hover:border-sky-500 hover:text-sky-200"
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <Swords className="h-5 w-5" />
                <span className="font-medium">Affirmative (Pro)</span>
                <span className="text-xs text-slate-500">You will argue in favor of the motion.</span>
              </div>
            </button>
            {/* Negative */}
            <button
              onClick={() => handleStanceSelect("NEGATIVE")}
              className={`flex-1 rounded-xl border p-4 transition-all duration-200 ${
                userStance === "NEGATIVE"
                  ? "bg-rose-600/30 border-rose-500 text-rose-100"
                  : "bg-slate-800/30 border-slate-700 text-slate-400 hover:border-rose-500 hover:text-rose-200"
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <ShieldAlert className="h-5 w-5" />
                <span className="font-medium">Negative (Con)</span>
                <span className="text-xs text-slate-500">You will oppose and attack the motion.</span>
              </div>
            </button>
          </div>
        </div>

        {/* Difficulty selector */}
        <div className="mb-8 space-y-2">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Award className="h-4 w-4 text-amber-400" />
            Choose Opponent Difficulty
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Easy */}
            <button
              onClick={() => handleDifficultySelect("EASY")}
              className={`rounded-xl border p-4 text-left transition-all duration-200 ${
                difficulty === "EASY"
                  ? "bg-emerald-600/30 border-emerald-500 text-emerald-100"
                  : "bg-slate-800/30 border-slate-700 text-slate-400 hover:border-emerald-500 hover:text-emerald-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <Compass className="h-5 w-5 text-emerald-400" />
                <span className="font-medium">Easy – The Helpful Coach</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Gently points out fallacies and guides you through core arguments.
              </p>
            </button>
            {/* Medium */}
            <button
              onClick={() => handleDifficultySelect("MEDIUM")}
              className={`rounded-xl border p-4 text-left transition-all duration-200 ${
                difficulty === "MEDIUM"
                  ? "bg-violet-600/30 border-violet-500 text-violet-100"
                  : "bg-slate-800/30 border-slate-700 text-slate-400 hover:border-violet-500 hover:text-violet-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-violet-400" />
                <span className="font-medium">Medium – The Standard Competitor</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Structured, data‑driven opponent focusing on balanced arguments.
              </p>
            </button>
            {/* Hard */}
            <button
              onClick={() => handleDifficultySelect("HARD")}
              className={`rounded-xl border p-4 text-left transition-all duration-200 ${
                difficulty === "HARD"
                  ? "bg-amber-600/30 border-amber-500 text-amber-100"
                  : "bg-slate-800/30 border-slate-700 text-slate-400 hover:border-amber-500 hover:text-amber-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <Swords className="h-5 w-5 text-amber-400" />
                <span className="font-medium">Hard – The Fierce Grandmaster</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Relentless, fast‑paced, aggressively attacks logical errors.
              </p>
            </button>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <button
            onClick={handleEnterArena}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 transition-colors"
          >
            <Compass className="h-4 w-4" />
            Enter Arena
          </button>
        </div>
      </section>
    </div>
  );
}
