import React, { useState, useEffect } from 'react';
import { 
  Search, 
  RefreshCw, 
  Trash2, 
  Copy, 
  Check, 
  Eye, 
  EyeOff 
} from 'lucide-react';
import { commentsApi } from '../services/api';
import { useApp } from '../context/AppContext';

export const HistoryPage = () => {
  const { showToast, refreshKey, triggerRefresh } = useApp();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [copiedId, setCopiedId] = useState(null);
  const [revealedIds, setRevealedIds] = useState(new Set());

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await commentsApi.getHistory(100);
      setHistory(data);
    } catch (err) {
      console.error('Failed to load moderation history:', err);
      showToast('Failed to load moderation history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [refreshKey]);

  const toggleReveal = (id) => {
    setRevealedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Delete all saved moderation history?')) {
      return;
    }
    try {
      setLoading(true);
      await commentsApi.clearHistory();
      setHistory([]);
      showToast('History cleared successfully.', 'success');
      triggerRefresh();
    } catch (err) {
      console.error('Failed to clear history:', err);
      showToast('Failed to clear history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredHistory = history.filter(item => {
    const contentMatch = item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.user?.username && item.user.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.moderationResult?.reason && item.moderationResult.reason.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!contentMatch) return false;

    if (filterType === 'ALL') return true;
    if (filterType === 'SAFE') return item.status === 'Approved' || item.moderationResult?.action === 'ALLOW';
    if (filterType === 'WARNING') return item.status === 'Warning' || item.moderationResult?.action === 'WARNING';
    if (filterType === 'BLOCKED') return item.status === 'Blocked' || item.moderationResult?.action === 'BLOCK';

    return true;
  });

  const totalCount = history.length;
  const safeCount = history.filter(i => i.status === 'Approved' || i.moderationResult?.action === 'ALLOW').length;
  const warningCount = history.filter(i => i.status === 'Warning' || i.moderationResult?.action === 'WARNING').length;
  const blockedCount = history.filter(i => i.status === 'Blocked' || i.moderationResult?.action === 'BLOCK').length;

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-[#E6DED4] pb-4">
        <div>
          <h1 className="text-2xl font-normal text-[#252321] font-serif-title">
            Moderation history
          </h1>
          <p className="text-xs text-[#716D67] mt-1">
            Archived comments and automated safety assessments.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              fetchHistory();
              showToast('History refreshed.', 'info');
            }}
            disabled={loading}
            className="btn-secondary-warm px-3 py-1.5 text-xs font-medium flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              disabled={loading}
              className="btn-secondary-warm px-3 py-1.5 text-xs font-medium text-[#5C2522] hover:bg-[#D9AAA6]/20 border-[#D9AAA6]/50 flex items-center space-x-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Counters */}
      <div className="grid grid-cols-4 gap-3 py-1">
        <div className="warm-card p-3 text-center">
          <span className="text-[11px] text-[#716D67] block">Total</span>
          <span className="text-lg font-semibold text-[#252321]">{totalCount}</span>
        </div>
        <div className="warm-card p-3 text-center">
          <span className="text-[11px] text-[#2A482D] block">Safe</span>
          <span className="text-lg font-semibold text-[#2A482D]">{safeCount}</span>
        </div>
        <div className="warm-card p-3 text-center">
          <span className="text-[11px] text-[#5C481A] block">Warnings</span>
          <span className="text-lg font-semibold text-[#5C481A]">{warningCount}</span>
        </div>
        <div className="warm-card p-3 text-center">
          <span className="text-[11px] text-[#5C2522] block">Blocked</span>
          <span className="text-lg font-semibold text-[#5C2522]">{blockedCount}</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#9E9992] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search comments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full warm-input pl-8 pr-3 py-1.5 text-xs placeholder-[#9E9992]"
          />
        </div>

        <div className="flex items-center space-x-1 text-xs w-full sm:w-auto">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'SAFE', label: 'Safe' },
            { id: 'WARNING', label: 'Warnings' },
            { id: 'BLOCKED', label: 'Blocked' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer text-xs ${
                filterType === tab.id
                  ? 'bg-[#252321] text-[#FFFDF9] font-medium'
                  : 'text-[#716D67] hover:text-[#252321] hover:bg-[#F1EAE0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editorial History List */}
      <div className="warm-surface divide-y divide-[#E6DED4] overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#716D67]">
            Loading history...
          </div>
        ) : filteredHistory.length > 0 ? (
          filteredHistory.map((item) => {
            const isBlocked = item.status === 'Blocked' || item.moderationResult?.action === 'BLOCK';
            const isWarning = item.status === 'Warning' || item.moderationResult?.action === 'WARNING';
            const isRevealed = revealedIds.has(item.id);

            let badgeClass = 'badge-safe';
            let badgeText = 'Safe';
            let actionText = 'Allowed';

            if (isBlocked) {
              badgeClass = 'badge-threat';
              badgeText = 'Threat';
              actionText = 'Blocked';
            } else if (isWarning) {
              badgeClass = 'badge-warning';
              badgeText = 'Warning';
              actionText = 'Warning';
            }

            return (
              <div key={item.id} className="p-4 sm:p-5 space-y-2 hover:bg-[#F9F5EE] transition-colors">
                
                {/* Top Meta Bar */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2 text-[#716D67]">
                    <span className="font-medium text-[#252321]">{item.user?.displayName || 'User'}</span>
                    <span>·</span>
                    <span className="text-[11px]">{formatDate(item.createdAt)}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${badgeClass}`}>
                      ● {badgeText}
                    </span>
                    <span className="text-xs text-[#716D67] hidden sm:inline">
                      {actionText}
                    </span>
                  </div>
                </div>

                {/* Comment Content */}
                <div className="text-xs sm:text-sm text-[#252321] leading-relaxed">
                  {isBlocked && !isRevealed ? (
                    <div className="flex items-center justify-between p-2 rounded bg-[#D9AAA6]/20 border border-[#D9AAA6]/40 text-xs text-[#5C2522]">
                      <span>[Blocked Content: Safety violation]</span>
                      <button
                        onClick={() => toggleReveal(item.id)}
                        className="font-medium underline hover:text-[#252321] flex items-center space-x-1 ml-2"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Reveal</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p className="font-normal">"{item.content}"</p>
                      {isBlocked && isRevealed && (
                        <button
                          onClick={() => toggleReveal(item.id)}
                          className="mt-1 text-[11px] text-[#716D67] hover:text-[#252321] flex items-center space-x-1"
                        >
                          <EyeOff className="w-3 h-3" />
                          <span>Hide blocked text</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Result Reason & Suggested Rewrite */}
                {item.moderationResult && (
                  <div className="pt-1 text-[11px] text-[#716D67] flex flex-wrap items-center justify-between gap-2">
                    <div className="space-x-1">
                      <span>Reason:</span>
                      <span className="text-[#252321]">{item.moderationResult.reason}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopy(item.content, item.id)}
                        className="text-[11px] text-[#716D67] hover:text-[#252321] flex items-center space-x-1"
                      >
                        {copiedId === item.id ? <Check className="w-3 h-3 text-[#2A482D]" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                )}

              </div>
            );
          })
        ) : (
          <div className="p-12 text-center space-y-1 text-xs text-[#716D67]">
            <p className="font-medium text-[#252321]">No comments analyzed yet.</p>
            <p className="text-[#9E9992]">Your analyzed comments will appear here.</p>
          </div>
        )}
      </div>

    </div>
  );
};
