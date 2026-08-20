import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  ArrowRight, 
  RotateCcw, 
  Copy, 
  Check, 
  AlertCircle,
  CornerDownLeft,
  Loader2,
  Info
} from 'lucide-react';
import { moderationApi, commentsApi } from '../services/api';
import { useApp } from '../context/AppContext';

export const AnalyzePage = () => {
  const { 
    currentUser, 
    setCurrentUser, 
    users, 
    moderationConfig, 
    showToast, 
    triggerRefresh 
  } = useApp();

  const [inputComment, setInputComment] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [targetUserId, setTargetUserId] = useState(2); // default victim
  const [streamHistory, setStreamHistory] = useState([
    {
      id: 'welcome-msg',
      type: 'system',
      content: 'Paste or type a comment below to analyze its safety, tone, and moderation boundaries.',
      timestamp: new Date().toISOString()
    }
  ]);
  const [copiedId, setCopiedId] = useState(null);
  const streamBottomRef = useRef(null);

  // Auto-scroll to bottom of conversation stream on update
  useEffect(() => {
    streamBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [streamHistory]);

  // Check if user input is an off-topic / general knowledge query
  const isGeneralQuery = (text) => {
    const trimmed = text.trim().toLowerCase();
    const generalPatterns = [
      /^what\s+is\s+/i,
      /^who\s+is\s+/i,
      /^where\s+is\s+/i,
      /^when\s+did\s+/i,
      /^why\s+is\s+/i,
      /^how\s+to\s+/i,
      /^how\s+do\s+i\s+/i,
      /^write\s+(me\s+)?(a\s+)?(poem|story|code|essay|song|email)/i,
      /^tell\s+me\s+(a\s+)?(joke|story|fact|riddle)/i,
      /^what('?s|\s+is)\s+the\s+weather/i,
      /^translate\s+/i,
      /^can\s+you\s+code/i,
      /^calculate\s+/i,
      /^explain\s+(quantum|relativity|gravity|photosynthesis|math|react|python|java\b)/i
    ];

    return generalPatterns.some(pattern => pattern.test(trimmed));
  };

  const handleAnalyze = async (commentToAnalyze = null, forcedActor = null, forcedTarget = null) => {
    const text = (commentToAnalyze !== null ? commentToAnalyze : inputComment).trim();

    if (!text) {
      showToast('Please enter a comment to analyze.', 'warning');
      return;
    }

    const currentActor = forcedActor || currentUser || users[0];
    const currentTargetId = forcedTarget !== null ? forcedTarget : targetUserId;

    // 1. Add User Prompt Bubble to stream
    const userMsgId = 'user-' + Date.now();
    const userEntry = {
      id: userMsgId,
      type: 'user',
      author: currentActor,
      targetUser: users.find(u => u.id === currentTargetId),
      content: text,
      timestamp: new Date().toISOString()
    };

    setStreamHistory(prev => [...prev, userEntry]);
    setInputComment('');
    setIsAnalyzing(true);

    // 2. Off-topic general chatbot guard
    if (isGeneralQuery(text)) {
      setTimeout(() => {
        const guardEntry = {
          id: 'guard-' + Date.now(),
          type: 'guard',
          content: 'This assistant is designed for comment moderation. Please enter a comment to analyze.',
          timestamp: new Date().toISOString()
        };
        setStreamHistory(prev => [...prev, guardEntry]);
        setIsAnalyzing(false);
      }, 300);
      return;
    }

    // 3. Perform AI Moderation Analysis via Backend
    try {
      const analysis = await moderationApi.analyze({
        userId: currentActor ? currentActor.id : 1,
        targetUserId: currentTargetId,
        content: text
      });

      // Save to persistence DB to register telemetry & incident logging
      await commentsApi.createComment({
        postId: 1,
        userId: currentActor ? currentActor.id : 1,
        targetUserId: currentTargetId,
        content: text,
        postAnyway: false
      }).catch(err => {
        console.warn('Logging comment error (non-fatal):', err);
      });

      // 4. Add AI Decision Bubble to stream
      const aiEntry = {
        id: 'ai-' + Date.now(),
        type: 'moderation_result',
        originalComment: text,
        author: currentActor,
        targetUser: users.find(u => u.id === currentTargetId),
        result: analysis,
        timestamp: new Date().toISOString()
      };

      setStreamHistory(prev => [...prev, aiEntry]);
      triggerRefresh();
    } catch (err) {
      console.error('Moderation analysis failed:', err);
      const errorEntry = {
        id: 'err-' + Date.now(),
        type: 'error',
        content: 'We could not analyze that comment. Please try again.',
        timestamp: new Date().toISOString()
      };
      setStreamHistory(prev => [...prev, errorEntry]);
      showToast('Unable to complete comment analysis.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUseRewrite = (rewriteText) => {
    setInputComment(rewriteText);
    handleAnalyze(rewriteText);
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearStream = () => {
    setStreamHistory([
      {
        id: 'welcome-msg-' + Date.now(),
        type: 'system',
        content: 'Session cleared. Enter a comment to begin a new analysis.',
        timestamp: new Date().toISOString()
      }
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Restrained Editorial Header */}
      <div className="text-center space-y-3 pt-2 pb-2">
        <h1 className="text-3xl sm:text-4xl font-normal text-[#252321] font-serif-title tracking-tight">
          Understand what your words say.
        </h1>
        <p className="text-sm sm:text-base text-[#716D67] max-w-xl mx-auto font-sans-ui leading-relaxed">
          Analyze a comment for toxicity, harassment and potential threats before it reaches someone else.
        </p>
      </div>

      {/* Primary Writing & Input Area */}
      <div className="warm-surface p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between text-xs text-[#716D67]">
          <span className="font-semibold text-[#252321]">Analyze a comment</span>
          
          {/* Persona selector */}
          <div className="flex items-center space-x-2">
            <span>Author:</span>
            <select
              value={currentUser?.id || 1}
              onChange={(e) => {
                const u = users.find(user => user.id === parseInt(e.target.value));
                if (u) setCurrentUser(u);
              }}
              className="bg-transparent text-[#252321] font-medium focus:outline-none cursor-pointer border-b border-[#E6DED4] pb-0.5"
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAnalyze();
          }}
          className="space-y-3"
        >
          <textarea
            value={inputComment}
            onChange={(e) => setInputComment(e.target.value)}
            placeholder="Paste or type a comment here..."
            disabled={isAnalyzing}
            rows={3}
            maxLength={500}
            className="w-full bg-transparent text-sm sm:text-base text-[#252321] placeholder-[#9E9992] focus:outline-none resize-none leading-relaxed"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                handleAnalyze();
              }
            }}
          />

          <div className="flex items-center justify-between pt-3 border-t border-[#E6DED4]/60">
            <span className="text-xs text-[#9E9992] font-mono">
              {inputComment.length} / 500
            </span>

            <div className="flex items-center space-x-2">
              {inputComment && (
                <button
                  type="button"
                  onClick={() => setInputComment('')}
                  className="px-3 py-1.5 text-xs text-[#716D67] hover:text-[#252321] transition-colors"
                >
                  Clear
                </button>
              )}

              <button
                type="submit"
                disabled={isAnalyzing || !inputComment.trim()}
                className="btn-primary-charcoal px-4 py-2 text-xs font-semibold flex items-center space-x-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <span>Analyze Comment</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Moderation Stream & Assessment History */}
      <div className="space-y-4">
        
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-[#716D67] uppercase tracking-wider">
            Assessment stream
          </span>
          {streamHistory.length > 1 && (
            <button
              onClick={handleClearStream}
              className="text-xs text-[#716D67] hover:text-[#252321] transition-colors flex items-center space-x-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear session</span>
            </button>
          )}
        </div>

        {/* Stream Messages */}
        <div className="space-y-4">
          {streamHistory.map((item) => {
            
            // 1. System Note
            if (item.type === 'system') {
              return (
                <div key={item.id} className="p-3.5 rounded-lg bg-[#FFFDF9] border border-[#E6DED4] text-xs text-[#716D67] flex items-center space-x-2.5">
                  <Info className="w-4 h-4 text-[#716D67] flex-shrink-0" />
                  <span>{item.content}</span>
                </div>
              );
            }

            // 2. User Comment Bubble
            if (item.type === 'user') {
              return (
                <div key={item.id} className="flex justify-end">
                  <div className="max-w-xl bg-[#F1EAE0] border border-[#E6DED4] p-4 rounded-xl text-[#252321] space-y-1 shadow-xs">
                    <div className="flex items-center justify-between text-[11px] text-[#716D67]">
                      <span>{item.author?.displayName || 'User'}</span>
                      <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-sm font-medium leading-relaxed">
                      "{item.content}"
                    </p>
                  </div>
                </div>
              );
            }

            // 3. Guard Scope Notice
            if (item.type === 'guard') {
              return (
                <div key={item.id} className="flex justify-start">
                  <div className="max-w-xl warm-surface p-4 border border-[#E9D6A8] text-xs space-y-2 shadow-xs">
                    <div className="font-semibold text-[#5C481A]">Comment Moderation Notice</div>
                    <p className="text-[#252321] leading-relaxed">
                      {item.content}
                    </p>
                  </div>
                </div>
              );
            }

            // 4. Moderation Result Card
            if (item.type === 'moderation_result') {
              const res = item.result;
              const isAllow = res.action === 'ALLOW';
              const isWarning = res.action === 'WARNING';
              const isBlock = res.action === 'BLOCK';
              const isBully = res.isCyberbullying || res.isCyberbullyingPatternDetected;
              const isThreat = res.isThreat;
              const toxicityPercent = Math.round((res.toxicityScore || 0) * 100);

              let badgeClass = 'badge-safe';
              let badgeLabel = 'Safe comment';
              let actionLabel = 'Allowed';

              if (isThreat) {
                badgeClass = 'badge-threat';
                badgeLabel = 'Potential threat detected';
                actionLabel = 'Blocked';
              } else if (isBully) {
                badgeClass = 'badge-warning';
                badgeLabel = 'Harassment pattern detected';
                actionLabel = isBlock ? 'Blocked' : 'Warning';
              } else if (isWarning || res.isToxic) {
                badgeClass = 'badge-warning';
                badgeLabel = 'Personal attack detected';
                actionLabel = 'Warning';
              }

              return (
                <div key={item.id} className="flex justify-start animate-in fade-in duration-200">
                  <div className="max-w-2xl w-full warm-surface p-5 sm:p-6 space-y-4 shadow-xs">
                    
                    {/* Status Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-[#E6DED4] pb-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${badgeClass}`}>
                            ● {badgeLabel}
                          </span>
                          <span className="text-xs text-[#716D67]">
                            Action: <strong className="text-[#252321]">{actionLabel}</strong>
                          </span>
                        </div>
                        <p className="text-xs text-[#716D67]">
                          Severity: <strong className="text-[#252321] uppercase">{res.severity || 'LOW'}</strong>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] text-[#716D67] block">Toxicity Score</span>
                        <span className="text-sm font-semibold text-[#252321]">
                          {toxicityPercent}%
                        </span>
                      </div>
                    </div>

                    {/* Threat Notice */}
                    {isThreat && (
                      <div className="p-3.5 rounded-lg bg-[#D9AAA6]/20 border border-[#D9AAA6] text-xs text-[#5C2522] space-y-0.5">
                        <strong className="block font-semibold">Comment Blocked</strong>
                        <p>Direct threats of violence or harm violate safety standards and are prohibited.</p>
                      </div>
                    )}

                    {/* Harassment Notice */}
                    {isBully && (
                      <div className="p-3.5 rounded-lg bg-[#E9D6A8]/20 border border-[#E9D6A8] text-xs text-[#5C481A] space-y-0.5">
                        <strong className="block font-semibold">Repeated Interaction Flag</strong>
                        <p>{res.cyberbullyingDetails || 'Targeted negative pattern detected across recent comments.'}</p>
                      </div>
                    )}

                    {/* Assessment Explanation */}
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-[#252321]">Assessment:</span>
                      <p className="text-xs sm:text-sm text-[#716D67] leading-relaxed">
                        {res.reason || 'Comment evaluated as constructive and safe.'}
                      </p>
                    </div>

                    {/* Suggested Safe Rewrite */}
                    {res.rewriteSuggestion && !isThreat && (
                      <div className="p-4 rounded-lg bg-[#F8F4EC] border border-[#E6DED4] space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#252321]">Suggested rewrite</span>
                          <span className="text-[11px] text-[#716D67]">Civil & constructive</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#252321] italic bg-[#FFFDF9] p-3 rounded-md border border-[#E6DED4]">
                          "{res.rewriteSuggestion}"
                        </p>
                        <div className="flex items-center space-x-2 pt-1">
                          <button
                            onClick={() => handleUseRewrite(res.rewriteSuggestion)}
                            className="btn-primary-charcoal px-3 py-1.5 text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                          >
                            <span>Use rewrite</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleCopyText(res.rewriteSuggestion, item.id)}
                            className="btn-secondary-warm px-3 py-1.5 text-xs font-medium flex items-center space-x-1 cursor-pointer"
                          >
                            {copiedId === item.id ? <Check className="w-3 h-3 text-[#2A482D]" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Timestamp */}
                    <div className="pt-2 text-[11px] text-[#9E9992] flex items-center justify-between">
                      <span>Evaluated securely</span>
                      <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </div>

                  </div>
                </div>
              );
            }

            return null;
          })}

          {/* Loading State */}
          {isAnalyzing && (
            <div className="flex justify-start">
              <div className="p-4 warm-surface flex items-center space-x-2.5 text-xs text-[#716D67]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#252321]" />
                <span>Analyzing comment...</span>
              </div>
            </div>
          )}

          <div ref={streamBottomRef} />
        </div>

      </div>

    </div>
  );
};
