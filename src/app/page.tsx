import Link from "next/link";
import { Scale, Brain, ShieldAlert, Sparkles, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#060608] text-slate-100 flex flex-col font-sans overflow-x-hidden relative">
      {/* Background glowing decorations */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-cyan-500/5 blur-[100px] pointer-events-none" />

      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 border-b border-slate-900/80 bg-[#060608]/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-md shadow-violet-500/20">
              A
            </div>
            <span className="font-semibold text-lg tracking-wider bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              ARGUMENT.INTEL
            </span>
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-slate-700 px-4.5 py-2 rounded-lg transition-all text-slate-300 hover:text-white"
          >
            Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-5xl mx-auto relative z-10">
        <div className="space-y-6">
          <div className="inline-flex items-center space-x-2 bg-violet-950/30 border border-violet-500/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-violet-300">
            <Sparkles className="h-3.5 w-3.5 text-violet-400 animate-pulse" />
            <span>AI Debate Coach 2.0 - Tactical Practice</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Stress Test Your Arguments <br className="hidden sm:inline" />
            Against{" "}
            <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
              Tactical Opponents
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            A real-time Argument Intelligence Platform that scores logic consistency, checks empirical evidence sizing, and flags fallacies inline as you debate.
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="group inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-sm font-semibold tracking-wide text-white transition-all bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 shadow-xl shadow-violet-500/10 hover:shadow-violet-500/25 transform hover:-translate-y-0.5"
            >
              Enter Training Center
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-sm font-semibold tracking-wide text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800/80 hover:border-slate-700 transition-all"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Feature Grid */}
        <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-32 text-left pt-12 border-t border-slate-900">
          <div className="p-6 rounded-xl border border-slate-900 bg-slate-950/40 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-violet-950/30 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Brain className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Opponent Personas</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Debate specialized tactical models. Engage the cross-examining Aggressive Prosecutor or the fact-demanding Academic Professor.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-slate-900 bg-slate-950/40 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-cyan-950/30 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Scale className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Telemetry Scoring</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time argument strength gauges track Logic Consistency, Empirical Evidence coverage, and Rhetorical Persuasion as you type.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-slate-900 bg-slate-950/40 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-rose-950/30 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Fallacy Detection</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Get immediate alerts beneath your messages highlighting specific logical breaks (Ad Hominem, Appeals to Emotion, Hasty Generalizations).
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-[#060608] py-8 text-center text-xs text-slate-500 mt-20">
        <p>© 2026 Argument Intelligence Platform. Designed with high-performance metrics.</p>
      </footer>
    </div>
  );
}
