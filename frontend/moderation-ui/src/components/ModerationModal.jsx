import React from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  ShieldX, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  X, 
  Cpu, 
  Repeat, 
  Zap 
} from 'lucide-react';

export const ModerationModal = ({ 
  isOpen, 
  onClose, 
  analysisResult, 
  originalContent, 
  onUseRewrite, 
  onPostAnyway, 
  isSubmitting 
}) => {
  if (!isOpen || !analysisResult) return null;

  const {
    action,
    severity,
    toxicityScore,
    isToxic,
    isPersonalAttack,
    isThreat,
    isHarassment,
    isCyberbullying,
    reason,
    rewriteSuggestion,
    modelUsed,
    isCyberbullyingPatternDetected,
    cyberbullyingDetails
  } = analysisResult;

  const isBlock = action === 'BLOCK';
  const isWarning = action === 'WARNING';
  const isFlagged = action === 'FLAG_FOR_REVIEW';

  const toxicityPercent = Math.round((toxicityScore || 0) * 100);

  const getHeaderDetails = () => {
    if (isThreat) {
      return {
        title: '🔴 Critical Threat Detected — Comment Blocked',
        subtitle: 'Explicit threatening language violates platform safety policies.',
        badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        glowClass: 'glow-red',
        icon: <ShieldX className="w-8 h-8 text-rose-400" />
      };
    }
    if (isCyberbullying || isCyberbullyingPatternDetected) {
      return {
        title: '⚠️ Possible Cyberbullying & Harassment Detected',
        subtitle: 'Behavioral analysis identified repeated hostile interactions against this target.',
        badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
        glowClass: 'glow-purple',
        icon: <Repeat className="w-8 h-8 text-purple-400" />
      };
    }
    if (isWarning || isToxic) {
      return {
        title: '⚠️ Toxic Comment Detected',
        subtitle: 'Our AI engine detected uncivil or personal attack language in your comment.',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        glowClass: 'glow-yellow',
        icon: <AlertTriangle className="w-8 h-8 text-amber-400" />
      };
    }
    return {
      title: 'Flagged for Moderator Review',
      subtitle: 'This comment requires safety validation before appearing.',
      badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      glowClass: 'glow-yellow',
      icon: <ShieldAlert className="w-8 h-8 text-orange-400" />
    };
  };

  const header = getHeaderDetails();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-xl bg-[#121826] border border-slate-700/80 rounded-2xl shadow-2xl p-6 relative overflow-hidden ${header.glowClass} animate-in zoom-in-95 duration-200`}>
        
        {/* Top Glow Accent */}
        <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Section */}
        <div className="flex items-start space-x-4 mb-5">
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex-shrink-0">
            {header.icon}
          </div>
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${header.badgeBg}`}>
                Action: {action}
              </span>
              <span className="text-[11px] font-semibold text-slate-400 flex items-center space-x-1">
                <Cpu className="w-3 h-3 text-cyan-400" />
                <span>{modelUsed || 'AI Engine'}</span>
              </span>
            </div>
            <h2 className="text-lg font-bold text-white font-['Outfit']">{header.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{header.subtitle}</p>
          </div>
        </div>

        {/* Metrics Bar & Signals */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
          
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Toxicity Score</span>
            <p className={`text-lg font-black mt-0.5 ${
              toxicityPercent > 75 ? 'text-rose-400' : toxicityPercent > 40 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {toxicityPercent}%
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Severity</span>
            <p className={`text-sm font-extrabold mt-1 uppercase ${
              severity === 'CRITICAL' ? 'text-rose-400' :
              severity === 'HIGH' ? 'text-orange-400' :
              severity === 'MEDIUM' ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {severity || 'LOW'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Personal Attack</span>
            <p className={`text-sm font-extrabold mt-1 ${isPersonalAttack ? 'text-rose-400' : 'text-slate-400'}`}>
              {isPersonalAttack ? 'DETECTED' : 'None'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Cyberbullying</span>
            <p className={`text-sm font-extrabold mt-1 ${isCyberbullying || isCyberbullyingPatternDetected ? 'text-purple-400' : 'text-slate-400'}`}>
              {isCyberbullying || isCyberbullyingPatternDetected ? 'FLAGGED' : 'None'}
            </p>
          </div>

        </div>

        {/* Reason Explanation */}
        <div className="mb-4 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-300 mb-1">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Moderation Analysis Reason</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-mono">
            {reason || 'Content triggered moderation policy threshold.'}
          </p>
          {cyberbullyingDetails && (
            <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-purple-300 flex items-start space-x-1.5">
              <Repeat className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              <span>{cyberbullyingDetails}</span>
            </div>
          )}
        </div>

        {/* Original Comment Preview */}
        <div className="mb-4">
          <span className="text-[11px] font-semibold text-slate-400 block mb-1">Your Drafted Comment:</span>
          <div className="p-2.5 rounded-xl bg-rose-950/20 border border-rose-800/40 text-xs text-rose-200 font-mono line-through opacity-80">
            "{originalContent}"
          </div>
        </div>

        {/* Suggested Safe Rewrite Box */}
        {rewriteSuggestion && !isThreat && (
          <div className="mb-5 p-3.5 rounded-xl bg-gradient-to-r from-cyan-950/30 via-indigo-950/30 to-slate-900 border border-cyan-500/30">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-cyan-300 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>AI Suggested Polite Rewrite</span>
              </span>
              <span className="text-[10px] text-slate-400">Safe & Constructive</span>
            </div>
            <p className="text-xs text-slate-100 italic bg-slate-950/60 p-2.5 rounded-lg border border-cyan-500/20 mb-2">
              "{rewriteSuggestion}"
            </p>
            <button
              onClick={() => onUseRewrite(rewriteSuggestion)}
              disabled={isSubmitting}
              className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-cyan-500/20"
            >
              <span>Accept Rewrite & Post Comment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            Cancel / Edit
          </button>

          {!isBlock && (
            <button
              onClick={onPostAnyway}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-amber-300 hover:bg-amber-500/10 border border-amber-500/30 transition-all"
              title="Post comment with warning flag recorded on account"
            >
              Post Anyway (Acknowledge Warning)
            </button>
          )}

          {isBlock && (
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-lg shadow-rose-600/30"
            >
              Dismiss & Revise
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
