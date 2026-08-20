import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ShieldX, 
  ShieldAlert, 
  ChevronDown, 
  ChevronUp, 
  Cpu, 
  Eye, 
  EyeOff, 
  Repeat,
  Sparkles 
} from 'lucide-react';

export const CommentItem = ({ comment }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [revealedBlocked, setRevealedBlocked] = useState(false);

  const {
    user,
    targetUser,
    content,
    status,
    createdAt,
    moderationResult
  } = comment;

  const isBlocked = status === 'Blocked';
  const isWarning = status === 'Warning';
  const isFlagged = status === 'Flagged';
  const isApproved = status === 'Approved';

  const getStatusBadge = () => {
    if (isBlocked) {
      return (
        <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          <ShieldX className="w-3 h-3 text-rose-400" />
          <span>BLOCKED</span>
        </span>
      );
    }
    if (isWarning) {
      return (
        <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          <AlertTriangle className="w-3 h-3 text-amber-400" />
          <span>WARNING LOGGED</span>
        </span>
      );
    }
    if (isFlagged) {
      return (
        <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30">
          <Repeat className="w-3 h-3 text-purple-400" />
          <span>FLAGGED FOR REVIEW</span>
        </span>
      );
    }
    return (
      <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
        <span>APPROVED</span>
      </span>
    );
  };

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return 'Just now';
    }
  };

  return (
    <div className={`p-3 rounded-xl border transition-all ${
      isBlocked ? 'bg-rose-950/10 border-rose-900/30' :
      isWarning ? 'bg-amber-950/10 border-amber-900/30' :
      isFlagged ? 'bg-purple-950/10 border-purple-900/30' :
      'bg-slate-900/50 border-slate-800/80 hover:bg-slate-900/80'
    }`}>
      
      {/* Comment Header */}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center space-x-2">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
            alt={user?.displayName || 'User'}
            className="w-6 h-6 rounded-full object-cover border border-slate-700"
          />
          <div className="flex items-center space-x-1.5 flex-wrap">
            <span className="text-xs font-bold text-slate-200">{user?.displayName || 'Anonymous'}</span>
            <span className="text-[10px] text-slate-400">@{user?.username}</span>
            {targetUser && (
              <span className="text-[10px] text-indigo-400 font-medium">
                → @{targetUser.username}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {getStatusBadge()}
          <span className="text-[10px] text-slate-500 hidden sm:inline">{formatDate(createdAt)}</span>
        </div>
      </div>

      {/* Comment Content */}
      <div className="pl-8 mb-2">
        {isBlocked && !revealedBlocked ? (
          <div className="flex items-center justify-between p-2 rounded-lg bg-rose-950/30 border border-rose-900/40 text-xs text-rose-300">
            <span className="italic flex items-center space-x-1.5">
              <ShieldX className="w-3.5 h-3.5 text-rose-400" />
              <span>This comment was blocked by the AI Safety Engine.</span>
            </span>
            <button
              onClick={() => setRevealedBlocked(true)}
              className="text-[10px] font-bold text-rose-400 hover:underline flex items-center space-x-1 ml-2"
            >
              <Eye className="w-3 h-3" />
              <span>Reveal</span>
            </button>
          </div>
        ) : (
          <div className="relative group">
            <p className="text-xs sm:text-sm text-slate-200 font-normal leading-relaxed">
              {content}
            </p>
            {isBlocked && revealedBlocked && (
              <button
                onClick={() => setRevealedBlocked(false)}
                className="mt-1 text-[10px] text-slate-400 hover:text-slate-200 flex items-center space-x-1"
              >
                <EyeOff className="w-3 h-3" />
                <span>Hide blocked content</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Moderation Inspection Bar */}
      {moderationResult && (
        <div className="pl-8">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center space-x-1.5 text-[10px] font-semibold text-slate-400 hover:text-cyan-400 transition-colors"
          >
            <Cpu className="w-3 h-3 text-cyan-400" />
            <span>AI Moderation Breakdown ({Math.round(moderationResult.toxicityScore * 100)}% Toxicity · {moderationResult.severity})</span>
            {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {showDetails && (
            <div className="mt-2 p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] space-y-1.5 animate-in fade-in">
              <div className="flex items-center justify-between text-slate-400 border-b border-slate-800/80 pb-1">
                <span>Model: <span className="text-slate-200 font-mono">{moderationResult.modelUsed}</span></span>
                <span>Action: <span className="text-cyan-300 font-bold font-mono">{moderationResult.action}</span></span>
              </div>
              <p className="text-slate-300 font-mono text-[10px]">
                <strong className="text-slate-400">Reason:</strong> {moderationResult.reason}
              </p>
              {moderationResult.rewriteSuggestion && (
                <p className="text-cyan-300 text-[10px] italic">
                  <strong className="text-cyan-400">Suggested Rewrite:</strong> "{moderationResult.rewriteSuggestion}"
                </p>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
