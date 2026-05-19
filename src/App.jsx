import React, { useState, useMemo, useEffect } from 'react';
import {
  ShieldCheck,
  FileSearch,
  Clock,
  LayoutDashboard,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Zap,
  UserCheck,
  ShieldAlert,
  XCircle
} from 'lucide-react';
import './App.css';

// Import sub-components from the Component folder
import DashboardContent from './Component/DashboardContent';
import QueueTable from './Component/QueueTable';
import TriageTab from './Component/TriageTab';
import NavItem from './Component/NavItem';
import WorkdeskView from './Component/WorkdeskView';

const DEFAULT_USERNAME = '2000395273';
const DEFAULT_PASSWORD = 'admin123';

const App = () => {
  const [view, setView] = useState('dashboard');
  const [activeTriage, setActiveTriage] = useState('All');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [prevSidebarState, setPrevSidebarState] = useState(true);
  const [sortBy, setSortBy] = useState('newest');

  const [requests, setRequests] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalPending: 0,
    expressQueue: 0,
    manualReview: 0,
    investigate: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const shouldShowError = error && requests.length > 0;

  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (loggedIn) {
      fetchRequests();
    }
  }, [loggedIn]);

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/requests');
      if (!response.ok) throw new Error('Failed to fetch requests');
      const data = await response.json();

      setRequests(data);
      calculateDashboardStats(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateDashboardStats = (data) => {
    setDashboardStats({
      totalPending: data.length,
      expressQueue: data.filter((r) => r.category === 'Express').length,
      manualReview: data.filter((r) => r.category === 'Review').length,
      investigate: data.filter((r) => r.category === 'Investigate').length
    });
  };

  const handleVerifyClick = async (doc) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5000/api/requests/${doc.id}/details`);
      if (!response.ok) throw new Error('Failed to fetch document details');
      const detailedDoc = await response.json();

      setSelectedDoc(detailedDoc);
      setView('verify');
    } catch (err) {
      setError(err.message);
      console.error('Error fetching document details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (id, updatedFields) => {
    setRequests((prev) =>
      prev.map((request) =>
        request.id === id ? { ...request, ...updatedFields } : request
      )
    );
  };

  const handleFlagFraud = (id) => {
    setRequests((prev) => prev.filter((request) => request.id !== id));
  };

  const handleFieldUpdate = (id, fieldName, value) => {
    if (!selectedDoc || selectedDoc.id !== id) return;
    setSelectedDoc((prev) => ({
      ...prev,
      fields: {
        ...prev.fields,
        [fieldName]: value
      }
    }));
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setSelectedDoc(null);
    setView('dashboard');
    setSidebarOpen(true);
    setLoginError(null);

    setUsername('');
    setPassword('');
  };

  useEffect(() => {
    if (view === 'verify') {
      setPrevSidebarState(sidebarOpen);
      setSidebarOpen(false);
    } else {
      setSidebarOpen(prevSidebarState);
    }
  }, [view]);

  const processedQueue = useMemo(() => {
    let filtered = activeTriage === 'All'
      ? requests
      : requests.filter((r) => r.category === activeTriage);

    return filtered.sort((a, b) =>
      sortBy === 'newest'
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date)
    );
  }, [activeTriage, sortBy, requests]);

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLoginError(null);

    if (!username.trim() || !password.trim()) {
      setLoginError('Please enter both username and password.');
      return;
    }

    if (username.trim() !== DEFAULT_USERNAME || password.trim() !== DEFAULT_PASSWORD) {
      setLoginError('Invalid username or password.');
      return;
    }

    setAuthLoading(true);
    setTimeout(() => {
      setAuthLoading(false);
      setLoggedIn(true);
      setView('dashboard');
    }, 300);
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="w-auto bg-white border border-slate-200 rounded-3xl shadow-xl p-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-slate-900">VerumX Login</h1>
            <p className="text-sm text-slate-500 mt-2">Login to access the verification dashboard.</p>
          </div>
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Employee ID</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="ex. 1234567890"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="••••••••"
              />
            </div>
            {loginError && (
              <div className="text-sm text-rose-600 font-semibold">{loginError}</div>
            )}
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 rounded-2xl font-bold text-sm hover:bg-indigo-700 transition-all"
              disabled={authLoading}
            >
              {authLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden text-[14px]">
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-20`}>
        <div className="p-6 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg shrink-0">
            <ShieldCheck className="text-white w-6 h-6" />
          </div>
          {sidebarOpen && <h1 className="font-bold text-xl tracking-tight text-slate-100 truncate">VerumX</h1>}
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          <NavItem icon={LayoutDashboard} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} open={sidebarOpen} />
          <NavItem icon={FileSearch} label="Active Queue" active={view === 'queue' || view === 'verify'} onClick={() => setView('queue')} open={sidebarOpen} />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-full mb-4 flex justify-center p-2 hover:bg-slate-50 rounded-lg text-slate-400">
            {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
          <div className="flex flex-col gap-3 p-2 bg-slate-50 rounded-xl overflow-hidden">
            {sidebarOpen && (
              <>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold truncate">Brusola, Christian</p>
                  <p className="text-[10px] text-slate-500">Admin</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-center text-xs font-bold uppercase tracking-widest text-rose-500 hover:text-rose-600 active:text-rose-700 transition-colors py-2 rounded-lg focus:outline-none bg-slate-50"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            {view === 'verify' && (
              <button onClick={() => setView('queue')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 flex items-center gap-2 pr-4 border-r border-slate-100 mr-2">
                <ArrowLeft size={20} />
                <span className="text-xs font-bold uppercase tracking-tight">Exit Workdesk</span>
              </button>
            )}
            <h2 className="font-bold text-slate-100 capitalize">
              {view === 'verify' ? 'Verification Workdesk' : view}
            </h2>
          </div>

          {view === 'queue' && (
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sort:</span>
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <button onClick={() => setSortBy('newest')} className={`text-[11px] font-bold transition-all ${sortBy === 'newest' ? 'text-indigo-400 underline' : 'text-slate-400 hover:text-slate-200'}`}>Newest</button>
                  <button onClick={() => setSortBy('oldest')} className={`text-[11px] font-bold transition-all ${sortBy === 'oldest' ? 'text-indigo-400 underline' : 'text-slate-400 hover:text-slate-200'}`}>Oldest</button>
                </div>
              </div>
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                <p className="text-slate-500">Loading...</p>
              </div>
            </div>
          )}

          {shouldShowError && (
            <div className="p-8 max-w-2xl mx-auto">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center">
                <XCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
                <h3 className="font-bold text-rose-900 mb-2">Error Loading Data</h3>
                <p className="text-rose-700 text-sm">{error}</p>
                <button
                  onClick={fetchRequests}
                  className="mt-4 bg-rose-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-rose-700"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {!loading && !shouldShowError && (
            <>
              {view === 'dashboard' && <DashboardContent onVerify={handleVerifyClick} requests={requests} stats={dashboardStats} setView={setView} />}
              {view === 'queue' && (
                <div className="p-8 max-w-7xl mx-auto h-full flex flex-col">
                  <div className="mb-8">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-[0.2em] mb-4">Triage Segments</h3>
                    <div className="grid grid-cols-4 gap-4">
                      <TriageTab active={activeTriage === 'All'} onClick={() => setActiveTriage('All')} icon={FileSearch} label="All Traffic" count={requests.length} color="indigo" />
                      <TriageTab active={activeTriage === 'Express'} onClick={() => setActiveTriage('Express')} icon={Zap} label="Express Queue" count={requests.filter((r) => r.category === 'Express').length} color="emerald" />
                      <TriageTab active={activeTriage === 'Review'} onClick={() => setActiveTriage('Review')} icon={UserCheck} label="Manual Review" count={requests.filter((r) => r.category === 'Review').length} color="amber" />
                      <TriageTab active={activeTriage === 'Investigate'} onClick={() => setActiveTriage('Investigate')} icon={ShieldAlert} label="Investigate" count={requests.filter((r) => r.category === 'Investigate').length} color="rose" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex-1 min-h-[260px]">
                    <QueueTable requests={processedQueue} onVerify={handleVerifyClick} />
                  </div>
                </div>
              )}
              {view === 'verify' && selectedDoc && (
                <WorkdeskView
                  doc={selectedDoc}
                  onBack={() => setView('queue')}
                  onApprove={handleApprove}
                  onFlagFraud={handleFlagFraud}
                  onFieldUpdate={handleFieldUpdate}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;