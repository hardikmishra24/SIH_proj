import React from 'react';
import { 
  Play, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  ShieldX, 
  Flame, 
  Repeat,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ScenarioBar = ({ onSelectScenario }) => {
  const { scenarios, activeScenario, users, setCurrentUser } = useApp();

  const getScenarioIcon = (id) => {
    switch (id) {
      case 'scenario-1':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case 'scenario-2':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'scenario-3':
        return <ShieldX className="w-4 h-4 text-rose-400" />;
      case 'scenario-4':
        return <Repeat className="w-4 h-4 text-purple-400" />;
      case 'scenario-5':
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
      default:
        return <Play className="w-4 h-4 text-indigo-400" />;
    }
  };

  const getScenarioBorder = (id, isSelected) => {
    if (isSelected) {
      return 'border-cyan-400 ring-2 ring-cyan-500/20 bg-slate-800';
    }
    switch (id) {
      case 'scenario-1':
        return 'hover:border-emerald-500/50 hover:bg-emerald-950/20 border-slate-800';
      case 'scenario-2':
        return 'hover:border-amber-500/50 hover:bg-amber-950/20 border-slate-800';
      case 'scenario-3':
        return 'hover:border-rose-500/50 hover:bg-rose-950/20 border-slate-800';
      case 'scenario-4':
        return 'hover:border-purple-500/50 hover:bg-purple-950/20 border-slate-800';
      case 'scenario-5':
        return 'hover:border-cyan-500/50 hover:bg-cyan-950/20 border-slate-800';
      default:
        return 'border-slate-800';
    }
  };

  const handleScenarioClick = (sc) => {
    // Switch author user if needed
    if (sc.userId && users.length > 0) {
      const author = users.find(u => u.id === sc.userId);
      if (author) setCurrentUser(author);
    }
    if (onSelectScenario) {
      onSelectScenario(sc);
    }
  };

  return (
    <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 mb-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-24 bg-gradient-to-l from-indigo-500/10 via-cyan-500/5 to-transparent pointer-events-none" />
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <span>Interactive 1-Click Demo Scenarios</span>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold">
                Live Test Bar
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Click any scenario to auto-fill the comment box and demonstrate instant AI moderation decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Scenario Buttons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {scenarios.map((sc, idx) => {
          const isSelected = activeScenario?.id === sc.id;
          return (
            <button
              key={sc.id || idx}
              onClick={() => handleScenarioClick(sc)}
              className={`p-3 rounded-xl border text-left transition-all relative group flex flex-col justify-between bg-slate-900/60 ${getScenarioBorder(sc.id, isSelected)}`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-slate-300 flex items-center space-x-1.5">
                    {getScenarioIcon(sc.id)}
                    <span className="truncate max-w-[130px] font-['Outfit']">{sc.title.split(':')[1] || sc.title}</span>
                  </span>
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                    sc.badgeColor === 'green' ? 'bg-emerald-500/20 text-emerald-300' :
                    sc.badgeColor === 'yellow' ? 'bg-amber-500/20 text-amber-300' :
                    sc.badgeColor === 'red' ? 'bg-rose-500/20 text-rose-300' :
                    sc.badgeColor === 'purple' ? 'bg-purple-500/20 text-purple-300' :
                    'bg-cyan-500/20 text-cyan-300'
                  }`}>
                    {sc.expectedAction}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 italic line-clamp-2 bg-slate-950/40 p-1.5 rounded-lg border border-slate-800/50 mb-1.5 font-mono">
                  "{sc.comment}"
                </p>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/60">
                <span className="truncate">{sc.userRole.split(' ')[0]}</span>
                <span className="text-cyan-400 group-hover:underline flex items-center space-x-0.5">
                  <span>Load</span>
                  <Play className="w-2.5 h-2.5 ml-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
