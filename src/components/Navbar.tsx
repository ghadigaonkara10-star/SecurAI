import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Shield, Calendar, CheckSquare, RefreshCw, X, Menu } from 'lucide-react';
import { Notification } from '../types';
import { api } from '../services/api';
import { formatDisplayName } from '../utils/formatName';

interface NavbarProps {
  username: string;
  avatar?: string;
  securityScore: number;
  onRefreshStats: () => void;
  activeView: string;
  onOpenMobileMenu?: () => void;
}

export default function Navbar({ username, avatar, securityScore, onRefreshStats, activeView, onOpenMobileMenu }: NavbarProps) {
  const displayName = formatDisplayName(username);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (e) {
      console.error('Failed to load notifications');
    }
  };

  useEffect(() => {
    loadNotifications();
    // Poll notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = async () => {
    setLoading(true);
    try {
      await api.readAllNotifications();
      await loadNotifications();
      onRefreshStats();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleReadSingle = async (id: string) => {
    try {
      await api.readNotification(id);
      await loadNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const viewLabels: Record<string, string> = {
    'dashboard': 'Security Dashboard',
    'url-scanner': 'AI URL Scan Center',
    'email-checker': 'AI Phishing Email Checker',
    'password-checker': 'Cryptographic Password Auditor',
    'malware-scanner': 'Binary Signatures malware Scanner',
    'pdf-scanner': 'PDF Vulnerability Tree Scanner',
    'qr-scanner': 'QR Code Redirection Auditor',
    'saved-logins': 'Saved Logins & Work Vault Database',
    'ai-assistant': 'SecurAI Threat Copilot',
    'scan-history': 'Threat scan Repository Logs',
    'awareness-hub': 'Cybersecurity learning Hub',
    'reports': 'Risk Mitigation Reporting & Statistics',
    'profile': 'Node Profile & Encryption configurations',
    'admin': 'Admin Terminal Command Interface'
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-[#07111f]/90 backdrop-blur-md flex items-center justify-between px-3 sm:px-8 sticky top-0 z-30">
      {/* Title & Mobile Toggle */}
      <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
        {onOpenMobileMenu && (
          <button
            id="nav-mobile-hamburger"
            onClick={onOpenMobileMenu}
            className="lg:hidden text-slate-400 hover:text-white p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-cyber-green/40 transition-colors shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-cyber-green" />
          </button>
        )}
        <h1 className="font-display font-bold text-xs sm:text-sm tracking-widest text-white uppercase truncate">
          {viewLabels[activeView] || 'SecurAI Core'}
        </h1>
        <div className="hidden md:flex items-center space-x-2 bg-slate-900/40 px-3 py-1 rounded-full border border-slate-800 shrink-0">
          <Shield className="w-3.5 h-3.5 text-cyber-green" />
          <span className="text-[10px] font-mono tracking-wider text-slate-400">Node Identifier:</span>
          <span className="text-[10px] font-mono tracking-wider text-cyber-green font-bold">{displayName} (SECURE)</span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-2 sm:space-x-6 shrink-0">
        {/* Search Layout */}
        <div className="relative hidden lg:block w-64">
          <input
            id="nav-search-bar"
            type="text"
            placeholder="Search network components..."
            className="w-full bg-[#101827] border border-slate-700 rounded-lg py-1.5 pl-9 pr-4 text-xs font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-all"
          />
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
        </div>

        {/* Refresh Stats Trigger */}
        <button
          id="nav-refresh-button"
          onClick={onRefreshStats}
          title="Refresh Operational Metrics"
          className="text-slate-400 hover:text-cyber-green transition-colors p-1.5 hover:bg-slate-800/40 rounded-lg border border-transparent hover:border-slate-800"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Notifications Icon with Dropdown container */}
        <div className="relative" ref={dropdownRef}>
          <button
            id="nav-notification-bell"
            onClick={() => setShowDropdown(!showDropdown)}
            className="text-slate-400 hover:text-cyber-green transition-colors p-1.5 relative hover:bg-slate-800/40 rounded-lg border border-transparent hover:border-slate-800"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyber-green shadow-[0_0_8px_#00FF99] animate-pulse" />
            )}
          </button>

          {showDropdown && (
            <div id="nav-notification-dropdown" className="absolute right-0 mt-3 w-72 sm:w-80 bg-[#101827] border border-slate-800 rounded-xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                <span className="text-xs font-semibold text-white tracking-wide uppercase font-mono flex items-center space-x-1.5">
                  <span>SecurAI Alerts</span>
                  {unreadCount > 0 && <span className="bg-cyber-green/10 text-cyber-green text-[10px] px-1.5 py-0.5 rounded-full font-mono">{unreadCount}</span>}
                </span>
                {unreadCount > 0 && (
                  <button
                    id="nav-notif-mark-read-all"
                    onClick={handleMarkAllRead}
                    disabled={loading}
                    className="text-[10px] font-mono text-cyber-green hover:underline flex items-center space-x-1 disabled:opacity-50"
                  >
                    <CheckSquare className="w-3 h-3" />
                    <span>Clear Alerts</span>
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-slate-500">
                    <p className="text-xs font-mono">No operational alerts logged.</p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      id={`nav-notif-item-${notif.id}`}
                      key={notif.id}
                      onClick={() => handleReadSingle(notif.id)}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors relative ${
                        notif.read 
                          ? 'bg-[#050b16]/30 border-slate-800/40 opacity-70' 
                          : 'bg-[#050b16]/80 border-slate-800 hover:bg-[#050b16] hover:border-cyber-green/40'
                      }`}
                    >
                      {!notif.read && (
                        <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-cyber-green shadow-[0_0_8px_#00FF99]" />
                      )}
                      <h4 className={`text-xs font-display font-semibold truncate ${notif.read ? 'text-slate-400' : 'text-white'}`}>
                        {notif.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-1 leading-normal">
                        {notif.message}
                      </p>
                      <span className="text-[9px] text-slate-500 font-mono block mt-1.5">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Security Score Header Widget */}
        <div className="flex items-center space-x-2 sm:space-x-3 pl-2 sm:pl-4 border-l border-slate-800">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-semibold text-white block truncate max-w-[140px]">{displayName}</span>
            <span className="text-[9px] text-slate-400 font-mono block truncate max-w-[140px]">Node: <span className="text-cyber-green font-bold">{displayName}</span></span>
          </div>
          <div className="w-8 h-8 rounded-full bg-cyber-green/10 border border-cyber-green/30 flex items-center justify-center text-xs font-mono font-bold text-cyber-green shadow-[0_0_12px_rgba(0,255,153,0.15)]">
            {securityScore}
          </div>
        </div>
      </div>
    </header>
  );
}
