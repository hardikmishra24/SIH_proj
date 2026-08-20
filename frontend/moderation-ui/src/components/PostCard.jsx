import React, { useState } from 'react';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Sparkles, 
  ShieldCheck, 
  Tag, 
  MoreHorizontal,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { postsApi } from '../services/api';
import { CommentItem } from './CommentItem';
import { CommentInput } from './CommentInput';
import { useApp } from '../context/AppContext';

export const PostCard = ({ post, prefilledComment = '', onCommentAdded }) => {
  const { showToast } = useApp();
  const [likes, setLikes] = useState(post.likesCount || 0);
  const [hasLiked, setHasLiked] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [showComments, setShowComments] = useState(true);

  const handleLike = async () => {
    try {
      if (!hasLiked) {
        setLikes(prev => prev + 1);
        setHasLiked(true);
        await postsApi.likePost(post.id);
      } else {
        setLikes(prev => Math.max(0, prev - 1));
        setHasLiked(false);
      }
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  };

  const handleNewComment = (newComment) => {
    setComments(prev => [...prev, newComment]);
    if (onCommentAdded) {
      onCommentAdded(newComment);
    }
  };

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Recent';
    }
  };

  return (
    <article className="glass-panel rounded-2xl border border-slate-800/80 p-5 mb-6 shadow-xl transition-all hover:border-slate-700/80">
      
      {/* Post Author Bar */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center space-x-3">
          <img
            src={post.user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'}
            alt={post.user?.displayName || 'User'}
            className="w-10 h-10 rounded-full object-cover border border-indigo-500/30"
          />
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-sm text-slate-100 font-['Outfit']">
                {post.user?.displayName || 'Community Member'}
              </h3>
              <span className="text-xs text-slate-400 font-medium">@{post.user?.username}</span>
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-slate-500">
              <span>{formatDate(post.createdAt)}</span>
              <span>•</span>
              <span className="flex items-center space-x-1 text-cyan-400/90 font-medium">
                <Tag className="w-2.5 h-2.5" />
                <span>{post.category || 'General'}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            <ShieldCheck className="w-3 h-3 text-indigo-400" />
            <span>AI Moderated Feed</span>
          </span>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-normal">
          {post.content}
        </p>

        {post.mediaUrl && (
          <div className="mt-3 rounded-xl overflow-hidden border border-slate-800 max-h-80 bg-slate-950">
            <img
              src={post.mediaUrl}
              alt="Post attachment"
              className="w-full h-full object-cover hover:scale-101 transition-transform duration-300"
            />
          </div>
        )}
      </div>

      {/* Post Engagement Bar */}
      <div className="flex items-center justify-between py-2 border-y border-slate-800/80 text-xs text-slate-400">
        <div className="flex items-center space-x-5">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1.5 transition-colors ${
              hasLiked ? 'text-rose-500 font-bold' : 'hover:text-rose-400'
            }`}
          >
            <Heart className={`w-4 h-4 ${hasLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{likes}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-1.5 hover:text-cyan-400 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{comments.length} Comments</span>
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={() => showToast('Post link copied to clipboard!', 'info')}
            className="hover:text-slate-200 transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 space-y-3">
          
          {/* List of comments */}
          {comments.length > 0 ? (
            <div className="space-y-2">
              {comments.map((comment) => (
                <CommentItem key={comment.id} comment={comment} />
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-xs text-slate-500">
              No comments yet. Be the first to start the discussion!
            </div>
          )}

          {/* Comment Input Box */}
          <CommentInput
            postId={post.id}
            targetUserId={post.userId}
            onCommentAdded={handleNewComment}
            externalText={prefilledComment}
          />

        </div>
      )}

    </article>
  );
};
