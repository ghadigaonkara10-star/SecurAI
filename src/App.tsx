import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import { User, Scan, ThreatStats } from './types';

// Layout Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ScanDetailModal from './components/ScanDetailModal';
import NanoAssistant from './components/NanoAssistant';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPages from './pages/AuthPages';
import DashboardView from './pages/DashboardView';
import URLScanner from './pages/URLScanner';
import MalwareScanner from './pages/MalwareScanner';
import PDFScanner from './pages/PDFScanner';
import ImageDetector from './pages/ImageDetector';
import AIAssistant from './pages/AIAssistant';
import ScanHistory from './pages/ScanHistory';
import AwarenessHub from './pages/AwarenessHub';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import SavedLoginsVault from './pages/SavedLoginsVault';

export default function App() {
  // Session States
  const [user, setUser] = useState<User | null>(null);
  const [appInitialized, setAppInitialized] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Navigation state
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Database state
  const [scans, setScans] = useState<Scan[]>([]);
  const [stats, setStats] = useState<ThreatStats | null>(null);
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);

  // Synchronize statistics and scan histories
  const fetchStatsAndHistory = async () => {
    if (!user) return;
    try {
      const dataStats = await api.getStats();
      const dataScans = await api.getScans();
      setStats(dataStats);
      setScans(dataScans);
    } catch (e) {
      console.error('Failed to synchronize scan metrics.');
    }
  };

  // Attempt login restoration from localStorage Bearer tokens on load
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('securai_token');
      if (token) {
        try {
          const res = await api.getCurrentUser();
          setUser(res.user);
        } catch (e) {
          // Token expired or invalid
          localStorage.removeItem('securai_token');
        }
      }
      setAppInitialized(true);
    };
    checkSession();
  }, []);

  // Sync stats when user session changes
  useEffect(() => {
    if (user) {
      fetchStatsAndHistory();
    }
  }, [user]);

  const handleAuthSuccess = (loggedUser: User) => {
    setUser(loggedUser);
    setShowAuth(false);
    setActiveView('dashboard');
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setShowAuth(false);
    setActiveView('dashboard');
  };

  const handleProfileUpdated = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // Calculate dynamic security health score from scans percentage ratio
  const calculateSecurityScore = () => {
    if (!stats) return 100;
    return stats.successRate;
  };

  if (!appInitialized) {
    return (
      <div className="min-h-screen bg-cyber-dark text-slate-200 flex flex-col items-center justify-center font-mono space-y-4">
        <div className="w-12 h-12 rounded-full border-2 border-cyber-green/30 border-t-cyber-green animate-spin" />
        <span className="text-xs uppercase tracking-widest text-slate-500">Initializing Threat Cortex...</span>
      </div>
    );
  }

  // RENDER SaaS MARKETING OR LOGIN SCREENS IF NOT AUTHENTICATED
  if (!user) {
    if (showAuth) {
      return (
        <AuthPages
          initialMode={authMode}
          onAuthSuccess={handleAuthSuccess}
          onBackToLanding={() => setShowAuth(false)}
        />
      );
    }
    return (
      <LandingPage
        onGetStarted={() => { setAuthMode('register'); setShowAuth(true); }}
        onLoginClick={() => { setAuthMode('login'); setShowAuth(true); }}
      />
    );
  }

  // RENDER EXECUTABLE CORE SYSTEM LAYOUT
  return (
    <div className="min-h-screen bg-cyber-dark text-slate-100 flex font-sans overflow-x-hidden">
      
      {/* Navigation Sidebar */}
      <Sidebar
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          fetchStatsAndHistory();
        }}
        userRole={user.role}
        username={user.username}
        onLogout={handleLogout}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main viewport Container */}
      <div className="flex-1 flex flex-col pl-0 lg:pl-64 min-h-screen w-full min-w-0 overflow-x-hidden">
        
        {/* Top Control Bar */}
        <Navbar
          username={user.username}
          securityScore={calculateSecurityScore()}
          onRefreshStats={fetchStatsAndHistory}
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Dynamic Inner views router viewport */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1 bg-cyber-dark relative overflow-x-hidden">
          
          {activeView === 'dashboard' && (
            <DashboardView
              username={user.username}
              securityScore={calculateSecurityScore()}
              stats={stats}
              scans={scans}
              onViewChange={setActiveView}
              onSelectScan={setSelectedScan}
            />
          )}

          {activeView === 'url-scanner' && (
            <URLScanner
              onScanCompleted={fetchStatsAndHistory}
              onSelectScan={setSelectedScan}
            />
          )}

          {activeView === 'malware-scanner' && (
            <MalwareScanner
              onScanCompleted={fetchStatsAndHistory}
              onSelectScan={setSelectedScan}
            />
          )}

          {activeView === 'pdf-scanner' && (
            <PDFScanner
              onScanCompleted={fetchStatsAndHistory}
              onSelectScan={setSelectedScan}
            />
          )}

          {activeView === 'ai-image-detector' && (
            <ImageDetector
              onScanCompleted={fetchStatsAndHistory}
              onSelectScan={setSelectedScan}
            />
          )}

          {activeView === 'saved-logins' && (
            <SavedLoginsVault userRole={user.role} />
          )}

          {activeView === 'ai-assistant' && (
            <AIAssistant />
          )}

          {activeView === 'scan-history' && (
            <ScanHistory
              scans={scans}
              onSelectScan={setSelectedScan}
              onRefreshHistory={fetchStatsAndHistory}
            />
          )}

          {activeView === 'awareness-hub' && (
            <AwarenessHub userRole={user.role} />
          )}

          {activeView === 'reports' && (
            <Reports scans={scans} />
          )}

          {activeView === 'profile' && (
            <Profile
              user={user}
              onProfileUpdated={handleProfileUpdated}
            />
          )}

          {activeView === 'admin' && user.role === 'admin' && (
            <AdminPanel />
          )}

        </main>
      </div>

      {/* Forensic Intelligence Inspection Details Modal */}
      {selectedScan && (
        <ScanDetailModal
          scan={selectedScan}
          onClose={() => setSelectedScan(null)}
        />
      )}

      {/* Floating Circle AI Assistant */}
      <NanoAssistant />
    </div>
  );
}
