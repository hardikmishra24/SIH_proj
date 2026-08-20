import React, { useState, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  ShieldAlert, 
  Loader2, 
  CornerDownLeft, 
  UserCircle2 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { moderationApi, commentsApi } from '../services/api';
import { ModerationModal } from './ModerationModal';

export const CommentInput = ({ postId, targetUserId, onCommentAdded, externalText = '' }) => {
  const { currentUser, showToast, triggerRefresh } = useApp();
  const [content, setContent] = useState(externalText);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (externalText) {
      setContent(externalText);
    }
  }, [externalText]);

  const handleSubmit = async (e, forcePostAnyway = false, overrideContent = null) => {
    if (e) e.preventDefault();
    const commentToPost = overrideContent !== null ? overrideContent : content;

    if (!commentToPost || !commentToPost.trim()) {
      showToast('Comment cannot be empty.', 'error');
      return;
    }

    if (!currentUser) {
      showToast('Please select a user to post as.', 'error');
      return;
    }

    try {
      setIsAnalyzing(true);

      // Step 1: Pre-analyze if not forcing postAnyway
      if (!forcePostAnyway && overrideContent === null) {
        const analysis = await moderationApi.analyze({
          userId: currentUser.id,
          targetUserId: targetUserId,
          content: commentToPost
        });

        // If action is WARNING, BLOCK, or FLAG, open the Moderation Modal
        if (analysis.action !== 'ALLOW') {
          setAnalysisResult(analysis);
          setShowModal(true);
          setIsAnalyzing(false);
          return;
        }
      }

      // Step 2: Proceed to save comment to database via API
      setIsSubmitting(true);
      const res = await commentsApi.createComment({
        postId: postId,
        userId: currentUser.id,
        targetUserId: targetUserId,
        content: commentToPost,
        postAnyway: forcePostAnyway
      });

      // Clear input & modal
      setContent('');
      setShowModal(false);
      setAnalysisResult(null);

      if (res.status === 'Blocked') {
        showToast('Comment blocked due to severe safety violations.', 'error');
      } else if (res.status === 'Warning') {
        showToast('Comment posted with warning flag logged.', 'warning');
      } else {
        showToast('Comment analyzed and approved successfully!', 'success');
      }

      if (onCommentAdded) {
        onCommentAdded(res);
      }
      triggerRefresh();
    } catch (err) {
      console.error('Failed to post comment:', err);
      showToast(err.response?.data?.error || 'Failed to submit comment.', 'error');
    } finally {
      setIsAnalyzing(false);
      setIsSubmitting(false);
    }
  };

  const handleUseRewrite = (rewriteText) => {
    setContent(rewriteText);
    handleSubmit(null, false, rewriteText);
  };

  const handlePostAnyway = () => {
    handleSubmit(null, true, content);
  };

  return (
    <div className="mt-3 pt-3 border-t border-slate-800">
      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-2">
        <div className="flex items-start space-x-2.5">
          
          {/* User Avatar */}
          <div className="flex-shrink-0 mt-1">
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                className="w-8 h-8 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <UserCircle2 className="w-8 h-8 text-slate-500" />
            )}
          </div>

          {/* Comment Textarea & Action Bar */}
          <div className="flex-grow">
            <div className="relative rounded-xl bg-slate-900/90 border border-slate-700/80 focus-within:border-cyan-500/80 focus-within:ring-1 focus-within:ring-cyan-500/20 transition-all">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write a comment... (AI moderation active)"
                rows={2}
                className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleSubmit(e);
                  }
                }}
              />

              {/* Bottom bar inside textarea container */}
              <div className="flex items-center justify-between px-3 py-1.5 border-t border-slate-800/60 bg-slate-950/40 rounded-b-xl">
                <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                  <span className="flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>Real-time AI Guard</span>
                  </span>
                  <span>•</span>
                  <span>{content.length} chars</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="submit"
                    disabled={isAnalyzing || isSubmitting || !content.trim()}
                    className="py-1 px-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-cyan-500/20"
                  >
                    {isAnalyzing || isSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <span>Post Comment</span>
                        <Send className="w-3 h-3" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </form>

      {/* Moderation Decision Modal Popup */}
      <ModerationModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        analysisResult={analysisResult}
        originalContent={content}
        onUseRewrite={handleUseRewrite}
        onPostAnyway={handlePostAnyway}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};
