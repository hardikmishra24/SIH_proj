import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { AnalyzePage } from './pages/AnalyzePage';
import { HistoryPage } from './pages/HistoryPage';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastNotification = () => {
  const { toast } = useApp();
  if (!toast) return null;

  const getToastStyle = () => {
    switch (toast.type) {
      case 'success':
        return 'bg-[#D8E3D7] border-[#B9CAB7] text-[#2A482D]';
      case 'error':
        return 'bg-[#D9AAA6] border-[#C28C88] text-[#5C2522]';
      case 'warning':
        return 'bg-[#E9D6A8] border-[#D4BF8C] text-[#5C481A]';
      default:
        return 'bg-[#FFFDF9] border-[#E6DED4] text-[#252321]';
    }
  };

  const getToastIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-[#2A482D]" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-[#5C2522]" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-[#5C481A]" />;
      default:
        return <Info className="w-4 h-4 text-[#716D67]" />;
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-medium ${getToastStyle()}`}>
        {getToastIcon()}
        <span>{toast.message}</span>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen bg-[#F7F3ED] text-[#252321] flex flex-col selection:bg-[#E8C9C7]/50 selection:text-[#252321]">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<AnalyzePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <ToastNotification />
        </div>
      </Router>
    </AppProvider>
  );
}
