import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Shield, 
  RotateCcw, 
  ChevronDown, 
  UserCheck,
  Check,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar = () => {
  const { 
    users, 
    currentUser, 
    setCurrentUser, 
    moderationConfig, 
    resetDemoData, 
    isLoading 
  } = useApp();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E6DED4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Identity */}
          <div className="flex items-center space-x-6">
            <NavLink to="/" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-[#252321] flex items-center justify-center text-[#FFFDF9] transition-transform group-hover:scale-95">
                <Shield className="w-4 h-4" />
              </div>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-bold text-base tracking-tight text-[#252321] font-sans-ui">
                  SafeComment
                </span>
                <span className="text-xs font-semibold text-[#716D67] uppercase tracking-wider">
                  AI
                </span>
              </div>
            </NavLink>

            {/* Nav Links */}
            <nav className="hidden sm:flex items-center space-x-1 pl-4 border-l border-[#E6DED4]">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#F1EAE0] text-[#252321]'
                      : 'text-[#716D67] hover:text-[#252321] hover:bg-[#F8F4EC]'
                  }`
                }
              >
                Analyze
              </NavLink>

              <NavLink
                to="/history"
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#F1EAE0] text-[#252321]'
                      : 'text-[#716D67] hover:text-[#252321] hover:bg-[#F8F4EC]'
                  }`
                }
              >
                History
              </NavLink>
            </nav>
          </div>

          {/* Right Controls: Engine Status + Persona Selector + Reset */}
          <div className="flex items-center space-x-2.5">
            
            {/* Minimal Status Dot */}
            <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-[#F1EAE0] text-[11px] font-medium text-[#716D67] border border-[#E6DED4]">
              <span className={`w-1.5 h-1.5 rounded-full ${
                moderationConfig.hasApiKeyConfigured ? 'bg-[#2A482D]' : 'bg-[#716D67]'
              }`} />
              <span>{moderationConfig.hasApiKeyConfigured ? 'AI Active' : 'Offline Guard'}</span>
            </div>

            {/* Simulated User Selector */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg bg-[#FFFDF9] hover:bg-[#F8F4EC] border border-[#E6DED4] text-xs text-[#252321] transition-all shadow-xs"
              >
                {currentUser?.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.displayName}
                    className="w-5 h-5 rounded-full object-cover border border-[#E6DED4]"
                  />
                ) : (
                  <UserCheck className="w-4 h-4 text-[#716D67]" />
                )}
                <span className="hidden sm:inline font-medium text-xs text-[#252321] max-w-[90px] truncate">
                  {currentUser?.displayName || 'User'}
                </span>
                <ChevronDown className="w-3 h-3 text-[#716D67]" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#FFFDF9] border border-[#E6DED4] rounded-xl shadow-lg p-1.5 z-50 animate-in fade-in duration-150">
                  <div className="px-2 py-1 border-b border-[#E6DED4] mb-1">
                    <p className="text-[11px] font-semibold text-[#252321]">Simulate Persona</p>
                    <p className="text-[10px] text-[#716D67]">Switch author to test moderation</p>
                  </div>
                  <div className="space-y-0.5">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          setCurrentUser(u);
                          setUserDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors ${
                          currentUser?.id === u.id
                            ? 'bg-[#F1EAE0] text-[#252321] font-medium'
                            : 'hover:bg-[#F8F4EC] text-[#716D67] hover:text-[#252321]'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <img
                            src={u.avatarUrl}
                            alt={u.displayName}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <div>
                            <p className="text-xs text-[#252321] font-medium leading-tight">{u.displayName}</p>
                            <p className="text-[10px] text-[#716D67]">@{u.username}</p>
                          </div>
                        </div>
                        {currentUser?.id === u.id && (
                          <Check className="w-3.5 h-3.5 text-[#252321]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Reset Button */}
            <button
              onClick={resetDemoData}
              disabled={isLoading}
              title="Reset sample data"
              className="p-2 rounded-lg bg-[#FFFDF9] hover:bg-[#F8F4EC] border border-[#E6DED4] text-[#716D67] hover:text-[#252321] transition-colors"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

        </div>

        {/* Mobile Navigation bar */}
        <div className="flex sm:hidden items-center justify-around py-2 border-t border-[#E6DED4]">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `py-1 px-3 rounded-lg text-xs font-semibold ${
                isActive ? 'bg-[#F1EAE0] text-[#252321]' : 'text-[#716D67]'
              }`
            }
          >
            Analyze
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `py-1 px-3 rounded-lg text-xs font-semibold ${
                isActive ? 'bg-[#F1EAE0] text-[#252321]' : 'text-[#716D67]'
              }`
            }
          >
            History
          </NavLink>
        </div>

      </div>
    </header>
  );
};
