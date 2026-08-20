import React from 'react';
import { 
  ShieldAlert, LayoutDashboard, Globe, Mail, Lock, 
  FileCode, FileText, MessageSquareCode, Sparkles,
  History, GraduationCap, BarChart3, User, Settings, LogOut, Terminal, X, Database
} from 'lucide-react';

import { Role } from '../types';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  userRole: Role;
  username: string;
  onLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ activeView, onViewChange, userRole, username, onLogout, isOpen = false, onClose }: SidebarProps) {
  const securityEngineItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'url-scanner', label: 'URL Scanner', icon: Globe },
    { id: 'malware-scanner', label: 'Malware Scanner', icon: FileCode },
    { id: 'pdf-scanner', label: 'PDF Scanner', icon: FileText },
    { id: 'ai-image-detector', label: 'AI Image Detector', icon: Sparkles },
  ];

  const intelligenceItems = [
    { id: 'ai-assistant', label: 'SecurAI Assistant', icon: MessageSquareCode },
    { id: 'scan-history', label: 'Scan History', icon: History },
    { id: 'awareness-hub', label: 'Awareness Hub', icon: GraduationCap },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'profile', label: 'Profile & Settings', icon: User },
  ];

  const handleSelect = (viewId: string) => {
    onViewChange(viewId);
    if (onClose) onClose();
  };

  const renderItem = (item: any) => {
    const Icon = item.icon;
    const isActive = activeView === item.id;
    return (
      <button
        id={`sidebar-item-${item.id}`}
        key={item.id}
        onClick={() => handleSelect(item.id)}
        className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg font-display text-xs transition-all duration-200 group border ${
          isActive 
            ? 'bg-cyber-green/10 text-cyber-green border-cyber-green/20 font-semibold shadow-[0_0_12px_rgba(0,255,153,0.05)]' 
            : 'text-slate-400 hover:text-white hover:bg-slate-800/30 border-transparent'
        }`}
      >
        <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-cyber-green' : 'text-slate-400 group-hover:text-cyber-green'}`} />
        <span>{item.label}</span>
        {isActive && (
          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyber-green shadow-[0_0_8px_#00FF99]" />
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile Dark Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-200"
        />
      )}

      <aside 
        id="sidebar-container" 
        className={`w-64 bg-[#050b16] border-r border-slate-800 h-screen flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-900/60 lg:border-none">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-cyber-green rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,255,153,0.3)]">
              <ShieldAlert className="w-5 h-5 text-[#07111f] stroke-[2.5]" />
            </div>
            <div>
              <span className="font-display font-extrabold text-xl tracking-tight text-white">
                Secur<span className="text-cyber-green">AI</span>
              </span>
              <span className="block text-[9px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">Threat Intel Platform</span>
            </div>
          </div>
          {onClose && (
            <button
              id="sidebar-mobile-close"
              onClick={onClose}
              className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
          {/* Security Engine Group */}
          <div className="space-y-1">
            <span className="px-3.5 text-[9px] text-slate-500 font-mono tracking-widest uppercase block font-semibold mb-2">Security Engine</span>
            {securityEngineItems.map(renderItem)}
          </div>

          {/* Intelligence Group */}
          <div className="space-y-1">
            <span className="px-3.5 text-[9px] text-slate-500 font-mono tracking-widest uppercase block font-semibold mb-2">Intelligence</span>
            {intelligenceItems.map(renderItem)}
          </div>

          {/* Admin Section */}
          {userRole === 'admin' && (
            <div className="pt-3 border-t border-slate-800 space-y-1">
              <span className="px-3.5 text-[9px] text-slate-500 font-mono tracking-widest uppercase block font-semibold mb-2">ADMIN MODULE</span>
              {renderItem({ id: 'saved-logins', label: 'Saved Logins & Vault', icon: Database })}
              <button
                id="sidebar-item-admin"
                onClick={() => handleSelect('admin')}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg font-display text-xs transition-all duration-200 group border ${
                  activeView === 'admin' 
                    ? 'bg-red-500/10 text-red-400 border-red-500/20 font-semibold' 
                    : 'text-slate-400 hover:text-red-400 hover:bg-red-500/5 border-transparent'
                }`}
              >
                <Terminal className={`w-4 h-4 ${activeView === 'admin' ? 'text-red-400' : 'text-slate-400 group-hover:text-red-400'}`} />
                <span>Admin Panel</span>
              </button>
            </div>
          )}
        </nav>

        {/* User Footer block */}
        <div className="p-4 border-t border-slate-800 bg-[#050b16] flex flex-col space-y-3">
          <div className="flex items-center space-x-3 px-2">
            <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center border border-slate-700 font-mono font-bold text-xs text-cyber-green shadow-[0_0_10px_rgba(0,255,153,0.05)]">
              {username.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <span className="text-xs font-semibold text-white block truncate">{username}</span>
              <span className="text-[9px] text-cyber-green font-mono uppercase tracking-widest font-bold block">{userRole === 'admin' ? 'SYSTEM ADMIN' : 'SECURE NODE'}</span>
            </div>
          </div>
          
          <button
            id="sidebar-logout-button"
            onClick={() => {
              if (onClose) onClose();
              onLogout();
            }}
            className="w-full flex items-center space-x-3 px-3.5 py-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/5 text-[11px] font-display transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>
    </>
  );
}
