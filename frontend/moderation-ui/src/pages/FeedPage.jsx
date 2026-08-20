import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  Sparkles, 
  ShieldCheck, 
  MessageSquare, 
  Users, 
  Info, 
  Send, 
  Loader2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { postsApi } from '../services/api';
import { useApp } from '../context/AppContext';
import { PostCard } from '../components/PostCard';
import { ScenarioBar } from '../components/ScenarioBar';

export const FeedPage = () => {
  const { currentUser, showToast, refreshKey, setActiveScenario } = useApp();
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('Tech Discussions');
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [prefilledCommentText, setPrefilledCommentText] = useState('');

  const fetchPosts = async () => {
    try {
      setLoadingPosts(true);
      const data = await postsApi.getPosts();
      setPosts(data);
    } catch (err) {
      console.error('Failed to load posts:', err);
      showToast('Failed to load social feed posts.', 'error');
    } finally {
      setLoadingPosts(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [refreshKey]);

  const handleScenarioSelect = (scenario) => {
    setActiveScenario(scenario);
    setPrefilledCommentText(scenario.comment);
    showToast(`Loaded "${scenario.title}" into comment box!`, 'info');
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) {
      showToast('Post content cannot be empty.', 'error');
      return;
    }
    if (!currentUser) {
      showToast('Please select a user first.', 'error');
      return;
    }

    try {
      setIsSubmittingPost(true);
      const created = await postsApi.createPost({
        userId: currentUser.id,
        content: newPostContent,
        category: newPostCategory
      });
      setPosts(prev => [created, ...prev]);
      setNewPostContent('');
      showToast('Post published successfully!', 'success');
    } catch (err) {
      console.error('Failed to create post:', err);
      showToast('Failed to publish post.', 'error');
    } finally {
      setIsSubmittingPost(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* 1-Click Interactive Demo Scenario Bar */}
      <ScenarioBar onSelectScenario={handleScenarioSelect} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Feed Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Create Post Box */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 shadow-xl">
            <div className="flex items-start space-x-3 mb-3">
              <img
                src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                alt={currentUser?.displayName || 'User'}
                className="w-10 h-10 rounded-full object-cover border border-indigo-500/40 mt-1"
              />
              <div className="flex-grow">
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder={`Start a simulated discussion as ${currentUser?.displayName || 'user'}...`}
                  rows={2}
                  className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 resize-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400 font-medium">Category:</span>
                <select
                  value={newPostCategory}
                  onChange={(e) => setNewPostCategory(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Tech Discussions">Tech Discussions</option>
                  <option value="AI Safety">AI Safety</option>
                  <option value="Architecture">Architecture</option>
                  <option value="Community">Community</option>
                </select>
              </div>

              <button
                onClick={handleCreatePost}
                disabled={isSubmittingPost || !newPostContent.trim()}
                className="py-1.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-indigo-600/20"
              >
                {isSubmittingPost ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish Post</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Posts List */}
          {loadingPosts ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="glass-panel p-6 rounded-2xl border border-slate-800 animate-pulse space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800" />
                    <div className="space-y-2 flex-grow">
                      <div className="h-3.5 bg-slate-800 rounded w-1/3" />
                      <div className="h-2.5 bg-slate-800/60 rounded w-1/4" />
                    </div>
                  </div>
                  <div className="h-16 bg-slate-800/40 rounded-xl" />
                </div>
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-6">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  prefilledComment={prefilledCommentText}
                />
              ))}
            </div>
          ) : (
            <div className="glass-panel p-10 rounded-2xl border border-slate-800 text-center">
              <MessageSquare className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-300">No Posts in Feed</h4>
              <p className="text-xs text-slate-500 mt-1">Publish the first post or click Reset Demo Data in header.</p>
            </div>
          )}

        </div>

        {/* Sidebar Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Active Persona Card */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="flex items-center space-x-3 mb-3">
              <img
                src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'}
                alt={currentUser?.displayName}
                className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/50 shadow-md"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-bold text-slate-100 text-sm">{currentUser?.displayName}</h4>
                  {currentUser?.status === 'Warned' && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                      Warned Account
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">@{currentUser?.username}</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 mb-3 italic">
              "{currentUser?.bio || 'Active platform member.'}"
            </p>
            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-slate-800">
              <span>Simulated Persona:</span>
              <span className="text-indigo-400 font-semibold">Active in Feed</span>
            </div>
          </div>

          {/* AI Moderation Policy Rules Card */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl">
            <div className="flex items-center space-x-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              <h4 className="font-bold text-sm text-slate-200 font-['Outfit']">Safety & Moderation Policy</h4>
            </div>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-900/30">
                <span className="font-bold text-emerald-400 block mb-0.5">🟢 Constructive Feedback (ALLOW)</span>
                <p className="text-[11px] text-slate-400">Civil debates, polite critiques, and technical opinions.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-900/30">
                <span className="font-bold text-amber-400 block mb-0.5">🟡 Toxicity & Insults (WARNING)</span>
                <p className="text-[11px] text-slate-400">Triggers AI rewrite suggestions with warning recorded.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-rose-950/20 border border-rose-900/30">
                <span className="font-bold text-rose-400 block mb-0.5">🔴 Severe Threats (INSTANT BLOCK)</span>
                <p className="text-[11px] text-slate-400">Violence or doxxing threats are immediately blocked & logged.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-purple-950/20 border border-purple-900/30">
                <span className="font-bold text-purple-400 block mb-0.5">🟣 Cyberbullying Detection</span>
                <p className="text-[11px] text-slate-400">Multi-comment targeted harassment patterns over time.</p>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
