import React, { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import AdminDashboard from './components/AdminDashboard';
import AnalyticsView from './components/AnalyticsView';
import LoginScreen from './components/LoginScreen';
import { MessageSquare, Shield, BarChart3, GraduationCap, X, Mail, Phone, MapPin, LogOut } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null); // { email, name, role: 'admin'|'student', avatar }
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'admin' | 'analytics'
  const [threshold, setThreshold] = useState(0.35);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  if (!user) {
    return <LoginScreen onLoginSuccess={(userData) => setUser(userData)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Background Soft Blue Glow Accents */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Top Navigation */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-xl sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-500 flex items-center justify-center shadow-md shadow-blue-500/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-tight text-slate-900">
                CampusQuery
              </h1>
              <p className="text-[11px] text-blue-600 font-semibold tracking-wide">
                BIT Sathy AI RAG Assistant
              </p>
            </div>
          </div>

          {/* Tab Navigation Switches & Role Badge */}
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'chat'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Student Assistant
              </button>

              {user.role === 'admin' && (
                <>
                  <button
                    onClick={() => setActiveTab('admin')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                      activeTab === 'admin'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    FAQ Admin Panel
                  </button>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                      activeTab === 'analytics'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4" />
                    Analytics
                  </button>
                </>
              )}
            </nav>

            {/* User Profile Badge & Logout */}
            <div className="flex items-center gap-3 bg-blue-50 border border-blue-100 p-1.5 pr-3 rounded-2xl">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {user.role === 'admin' ? '👑' : '🎓'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-900 truncate max-w-[120px]">{user.name}</p>
                <span className={`text-[10px] font-semibold uppercase ${user.role === 'admin' ? 'text-blue-700' : 'text-emerald-600'}`}>
                  {user.role}
                </span>
              </div>
              <button
                onClick={() => {
                  setUser(null);
                  setActiveTab('chat');
                }}
                title="Sign out"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto flex flex-col">
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col">
            <ChatInterface
              threshold={threshold}
              onOpenContactModal={() => setIsContactModalOpen(true)}
            />
          </div>
        )}

        {user.role === 'admin' && activeTab === 'admin' && (
          <AdminDashboard threshold={threshold} setThreshold={setThreshold} />
        )}

        {user.role === 'admin' && activeTab === 'analytics' && <AnalyticsView />}
      </main>

      {/* Campus Contact Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                BIT Sathy Administrative Offices
              </h3>
              <button
                onClick={() => setIsContactModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 border-t border-slate-100 pt-3">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900 block">Admissions Desk</span>
                  <span className="text-slate-600">admissions@bitsathy.ac.in</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                <Phone className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900 block">Student Welfare &amp; Helpline</span>
                  <span className="text-slate-600">+91 (4295) 226000</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900 block">Bannari Amman Institute of Technology</span>
                  <span className="text-slate-600">Sathy - Bhavani State Highway, Sathyamangalam</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
