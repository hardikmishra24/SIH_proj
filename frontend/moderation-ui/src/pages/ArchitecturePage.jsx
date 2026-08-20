import React from 'react';
import { 
  Layers, 
  Cpu, 
  Database, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Repeat, 
  AlertTriangle, 
  CheckCircle2, 
  Server,
  Zap
} from 'lucide-react';

export const ArchitecturePage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 relative overflow-hidden">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white font-['Outfit']">
              System Architecture & AI Moderation Pipeline
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Production-grade clean architecture for real-time cyberbullying and toxic speech mitigation.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Visual Flow Diagram */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 shadow-2xl">
        <h2 className="text-lg font-bold text-white mb-6 font-['Outfit'] flex items-center space-x-2">
          <Zap className="w-5 h-5 text-cyan-400" />
          <span>End-to-End Execution Pipeline</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          
          {/* Step 1: React UI */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-indigo-400 font-bold mb-2">
                <span>01. CLIENT LAYER</span>
                <span className="text-[10px] bg-indigo-500/20 px-2 py-0.5 rounded">React + Vite</span>
              </div>
              <h3 className="text-sm font-bold text-slate-200">Comment Submission</h3>
              <p className="text-xs text-slate-400 mt-2">
                User enters comment in SafeComment AI workspace. Triggers real-time AI safety evaluation and behavioral checking.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
              POST /api/comments
            </div>
          </div>

          {/* Step 2: ASP.NET Core */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-cyan-400 font-bold mb-2">
                <span>02. BACKEND API</span>
                <span className="text-[10px] bg-cyan-500/20 px-2 py-0.5 rounded">.NET 8 / 9</span>
              </div>
              <h3 className="text-sm font-bold text-slate-200">Moderation Service</h3>
              <p className="text-xs text-slate-400 mt-2">
                Validates input, pulls author-victim historical context (last 14 days), and orchestrates AI engines.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
              ModerationService.cs
            </div>
          </div>

          {/* Step 3: AI Inference */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-indigo-950/40 to-slate-900 border border-indigo-500/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-emerald-400 font-bold mb-2">
                <span>03. AI ENGINE</span>
                <span className="text-[10px] bg-emerald-500/20 px-2 py-0.5 rounded">Gemini + Fallback</span>
              </div>
              <h3 className="text-sm font-bold text-slate-200">Multi-Modal Analysis</h3>
              <p className="text-xs text-slate-400 mt-2">
                Evaluates toxicity, personal attacks, violence threats, and formulates safe rewrite suggestions.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
              Structured JSON Schema
            </div>
          </div>

          {/* Step 4: Behavioral Engine */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-purple-400 font-bold mb-2">
                <span>04. BEHAVIORAL</span>
                <span className="text-[10px] bg-purple-500/20 px-2 py-0.5 rounded">Pattern Engine</span>
              </div>
              <h3 className="text-sm font-bold text-slate-200">Cyberbullying Guard</h3>
              <p className="text-xs text-slate-400 mt-2">
                Calculates repetition frequency, victim targeting, and escalates single warnings to full blocks.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
              BehavioralAnalysisService.cs
            </div>
          </div>

          {/* Step 5: SQL Server & DB */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-amber-400 font-bold mb-2">
                <span>05. PERSISTENCE</span>
                <span className="text-[10px] bg-amber-500/20 px-2 py-0.5 rounded">SQL Server</span>
              </div>
              <h3 className="text-sm font-bold text-slate-200">EF Core Storage</h3>
              <p className="text-xs text-slate-400 mt-2">
                Stores Comments, ModerationResults, Incidents, and updates User Risk Level profiles.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
              ModerationDbContext
            </div>
          </div>

        </div>
      </div>

      {/* Deep Dive Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Core Differentiation Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-cyan-400">
            <Repeat className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-100 font-['Outfit']">
              Context-Aware Cyberbullying Detection
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Traditional content filters only inspect isolated comments. AegisGuard tracks temporal behavioral graphs:
          </p>
          <ul className="space-y-2 text-xs text-slate-400 pl-2">
            <li className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong>Target Frequency Analysis:</strong> Identifies if the author is repeatedly directing hostile messages at a single victim.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong>Cumulative Risk Scores:</strong> Maintains user risk levels (LOW, MEDIUM, HIGH, CRITICAL) calculated from threat counts and cyberbullying flags.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong>Automated Policy Escalation:</strong> A mild insult from a serial harasser is automatically escalated to BLOCK.</span>
            </li>
          </ul>
        </div>

        {/* Resilience & Fallback Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-100 font-['Outfit']">
              100% Offline Resilient Fallback
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            The platform provides uninterrupted reliability regardless of cloud or network availability:
          </p>
          <ul className="space-y-2 text-xs text-slate-400 pl-2">
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">•</span>
              <span><strong>Google Gemini Integration:</strong> Uses Gemini 1.5 Flash with strict JSON response schemas for deep semantic reasoning.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">•</span>
              <span><strong>Rule-Based AI Engine:</strong> Seamless zero-downtime offline fallback detecting threats, insults, and synthesizing polite rewrites.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">•</span>
              <span><strong>Transparency:</strong> The UI explicitly indicates whether a decision was generated by Gemini AI or the Rule Engine.</span>
            </li>
          </ul>
        </div>

      </div>

    </div>
  );
};
