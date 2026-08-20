import React from 'react';
import { 
  Globe, Mail, Lock, FileCode, FileText, MessageSquareCode, Sparkles,
  Shield, AlertTriangle, ShieldCheck, TrendingUp, Calendar, ArrowUpRight, BarChart3, Clock, ArrowRight
} from 'lucide-react';
import { ThreatStats, Scan } from '../types';
import ThreatScoreRing from '../components/ThreatScoreRing';
import { formatDisplayName } from '../utils/formatName';

interface DashboardViewProps {
  username: string;
  securityScore: number;
  stats: ThreatStats | null;
  scans: Scan[];
  onViewChange: (view: string) => void;
  onSelectScan: (scan: Scan) => void;
}

export default function DashboardView({ username, securityScore, stats, scans, onViewChange, onSelectScan }: DashboardViewProps) {
  const displayName = formatDisplayName(username);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) return 'Good Morning';
    if (hour >= 12 && hour < 17) return 'Good Afternoon';
    if (hour >= 17 && hour < 22) return 'Good Evening';
    return 'Good Night';
  };
  const greeting = getGreeting();

  // Local default fallbacks for stats
  const totalScans = stats?.totalScans ?? scans.length;
  const threatsDetected = stats?.threatsDetected ?? scans.filter(s => s.status === 'Dangerous' || s.status === 'Suspicious' || s.status === 'Weak').length;
  const safeScans = stats?.safeScans ?? scans.filter(s => s.status === 'Safe' || s.status === 'Strong').length;
  const successRate = stats?.successRate ?? (totalScans > 0 ? Math.round((safeScans / totalScans) * 100) : 100);

  const quickScans = [
    { id: 'url-scanner', label: 'URL Scanner', desc: 'Scan Website', icon: Globe, color: 'text-cyber-green' },
    { id: 'malware-scanner', label: 'Malware Scanner', desc: 'Upload File', icon: FileCode, color: 'text-red-400' },
    { id: 'pdf-scanner', label: 'PDF Scanner', desc: 'Audit PDF', icon: FileText, color: 'text-cyan-400' },
    { id: 'ai-image-detector', label: 'AI Image Detector', desc: 'Detect Deepfakes', icon: Sparkles, color: 'text-emerald-400' },
    { id: 'ai-assistant', label: 'AI Assistant', desc: 'Ask Analyst', icon: MessageSquareCode, color: 'text-amber-400' }
  ];

  return (
    <div id="dashboard-view-root" className="space-y-8 animate-in fade-in duration-200">
      
      {/* Top row: Greeting and Threat Score Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Welcome message & Node Identifier Banner */}
        <div className="lg:col-span-7 bg-[#101827] border border-slate-800 rounded-xl p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-green/5 rounded-full blur-2xl" />
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest text-cyber-green uppercase font-bold flex items-center space-x-1.5 bg-cyber-green/10 border border-cyber-green/30 px-2.5 py-1 rounded-md">
                <span className="w-1.5 h-1.5 rounded-full bg-cyber-green text-glow animate-pulse" />
                <span>TERMINAL SECURE</span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-slate-300 uppercase font-bold bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md flex items-center space-x-1.5">
                <span className="text-slate-500">NODE ID:</span>
                <span className="text-cyber-green font-bold">{username}</span>
              </span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight">
              {greeting}, <br />
              <span className="text-cyber-green text-glow">{displayName}!</span>
            </h2>
            
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-lg font-mono">
              Active Node <span className="text-white font-bold">{displayName}</span> ({username}) is verified and online. All SecurAI threat detection engines and database vaults are synced and operational.
            </p>
          </div>

          <div className="pt-6 border-t border-slate-800/60 mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400">
              <Shield className="w-3.5 h-3.5 text-cyber-green" />
              <span>NODE IDENTIFIER: <strong className="text-cyber-green font-bold">{displayName}</strong></span>
            </div>
            <button
              id="dash-launch-wizard"
              onClick={() => onViewChange('url-scanner')}
              className="flex items-center space-x-2 bg-cyber-green/10 text-cyber-green hover:bg-cyber-green hover:text-cyber-dark border border-cyber-green/20 hover:border-transparent px-4 py-2 rounded-lg font-display font-bold text-xs tracking-wide transition-all duration-200"
            >
              <span>Instant Scan Wizard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Threat Score Ring Widget */}
        <div className="lg:col-span-5">
          <ThreatScoreRing score={securityScore} />
        </div>
      </div>

      {/* Quick Scan Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono tracking-widest text-slate-500 uppercase flex items-center space-x-2 text-left">
          <BarChart3 className="w-3.5 h-3.5 text-cyber-green" />
          <span>OPERATIONAL SCAN GRID</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {quickScans.map((item) => {
            const Icon = item.icon;
            return (
              <button
                id={`dash-quick-${item.id}`}
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className="bg-[#101827] border border-slate-800 hover:border-cyber-green/45 rounded-xl p-4 transition-all duration-200 hover:-translate-y-1 text-center flex flex-col items-center justify-center space-y-3 group shadow-neon cursor-pointer"
              >
                <div className={`p-2.5 rounded-lg bg-slate-900 border border-slate-800 group-hover:border-cyber-green/30 group-hover:scale-105 transition-all ${item.color}`}>
                  <Icon className="w-5 h-5 text-glow" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-white font-display group-hover:text-cyber-green transition-colors">{item.label}</span>
                  <span className="block text-[9px] text-slate-500 font-mono mt-0.5">{item.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overview stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total scans */}
        <div className="bg-[#101827] border border-slate-800 rounded-xl p-6 shadow-neon flex items-center justify-between text-left">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Total Audits</span>
            <span className="text-3xl font-display font-bold text-white block tracking-tight">{totalScans}</span>
            <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
              <TrendingUp className="w-3 h-3 text-cyber-green" />
              <span>Full active trace logs</span>
            </span>
          </div>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-cyber-green">
            <Globe className="w-5 h-5 text-glow" />
          </div>
        </div>

        {/* Threats found */}
        <div className="bg-[#101827] border border-slate-800 rounded-xl p-6 shadow-neon flex items-center justify-between text-left">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Active Threats</span>
            <span className={`text-3xl font-display font-bold block tracking-tight ${threatsDetected > 0 ? 'text-red-400 text-glow-red' : 'text-white'}`}>{threatsDetected}</span>
            <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
              {threatsDetected > 0 ? (
                <AlertTriangle className="w-3 h-3 text-red-400" />
              ) : (
                <ShieldCheck className="w-3 h-3 text-cyber-green" />
              )}
              <span>Vulnerable vectors mapped</span>
            </span>
          </div>
          <div className={`p-3 bg-slate-900 border border-slate-800 rounded-lg ${threatsDetected > 0 ? 'text-red-400' : 'text-slate-500'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Safe scans */}
        <div className="bg-[#101827] border border-slate-800 rounded-xl p-6 shadow-neon flex items-center justify-between text-left">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Validated Clean</span>
            <span className="text-3xl font-display font-bold text-cyber-green block tracking-tight text-glow">{safeScans}</span>
            <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
              <ShieldCheck className="w-3 h-3 text-cyber-green" />
              <span>Quarantined standard filters</span>
            </span>
          </div>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-cyber-green">
            <ShieldCheck className="w-5 h-5 text-glow" />
          </div>
        </div>

        {/* Ratio success */}
        <div className="bg-[#101827] border border-slate-800 rounded-xl p-6 shadow-neon flex items-center justify-between text-left">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Success Index</span>
            <span className="text-3xl font-display font-bold text-white block tracking-tight">{successRate}%</span>
            <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
              <TrendingUp className="w-3 h-3 text-cyber-green" />
              <span>System sanity rating</span>
            </span>
          </div>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-cyber-green">
            <TrendingUp className="w-5 h-5 text-glow" />
          </div>
        </div>
      </div>

      {/* Bottom Layout Row: Lightweight performant CSS Chart + Scrolling Audit logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Scan Analytics chart using direct CSS */}
        <div className="lg:col-span-7 bg-[#101827] border border-slate-800 rounded-xl p-6 shadow-neon flex flex-col justify-between text-left">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="font-display font-bold text-base text-white">Threat Intelligence curve</h4>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider">WEEKLY SCAN INTENSITY MATRIX</span>
            </div>
            <span className="text-[10px] bg-cyber-green/10 text-cyber-green border border-cyber-green/20 px-2.5 py-0.5 rounded font-mono font-bold uppercase">7-Day Curve</span>
          </div>

          {/* Simple and elegant CSS-based bar graph */}
          <div className="h-48 flex items-end justify-between px-4 pb-2 border-b border-slate-800/60 relative">
            {/* Background gridlines */}
            <div className="absolute inset-x-0 top-0 border-t border-slate-900 border-dashed text-slate-500 text-[8px] font-mono flex justify-end pr-2 pt-1">HIGH (10)</div>
            <div className="absolute inset-x-0 top-1/2 border-t border-slate-900 border-dashed text-slate-500 text-[8px] font-mono flex justify-end pr-2 pt-1">MED (5)</div>

            {(stats?.weeklyScans || [
              { day: 'Mon', scans: 4, threats: 1 },
              { day: 'Tue', scans: 7, threats: 2 },
              { day: 'Wed', scans: 3, threats: 0 },
              { day: 'Thu', scans: 9, threats: 3 },
              { day: 'Fri', scans: 5, threats: 0 },
              { day: 'Sat', scans: 2, threats: 1 },
              { day: 'Sun', scans: 8, threats: 4 }
            ]).map((dayData, idx) => {
              const maxScans = 10;
              const scanPct = Math.min(100, Math.round((dayData.scans / maxScans) * 100));
              const threatPct = Math.min(100, Math.round((dayData.threats / maxScans) * 100));

              return (
                <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group relative">
                  <div className="w-6 flex items-end space-x-0.5 justify-center h-[120px] relative">
                    {/* Total scans bar */}
                    <div
                      style={{ height: `${scanPct}%` }}
                      className="w-2.5 bg-slate-800 rounded-t-sm group-hover:bg-slate-700 transition-colors"
                      title={`${dayData.scans} audits`}
                    />
                    {/* Threats detected bar */}
                    <div
                      style={{ height: `${threatPct}%` }}
                      className="w-2.5 bg-red-400 shadow-neon-red rounded-t-sm"
                      title={`${dayData.threats} exploits`}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 mt-2 block">{dayData.day}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center space-x-6 pt-4 text-[10px] font-mono text-slate-400">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 bg-slate-800 rounded-sm" />
              <span>Normal Threat Verification logs</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 bg-red-400 rounded-sm shadow-neon-red" />
              <span>Exploits Located (Phishing, malware, weak keys)</span>
            </div>
          </div>
        </div>

        {/* scrolling recent threat timeline */}
        <div className="lg:col-span-5 bg-[#101827] border border-slate-800 rounded-xl p-6 shadow-neon flex flex-col justify-between text-left">
          <div className="mb-4">
            <h4 className="font-display font-bold text-base text-white">Latest Activity timeline</h4>
            <span className="text-[10px] text-slate-500 font-mono tracking-wider">LIVE OPERATIONAL DETECTOR DEAMONS</span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-56 pr-1 scrollbar-thin">
            {scans.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 py-12 text-center">No recent scan operations logged.</p>
            ) : (
              scans.slice(0, 5).map((scan) => {
                const isDangerous = scan.status === 'Dangerous' || scan.status === 'Weak';
                const isSuspicious = scan.status === 'Suspicious' || scan.status === 'Medium';

                let dotColor = 'bg-cyber-green text-glow';
                let typeLabel = scan.type.toUpperCase();
                let verdictLabel = scan.status;

                if (isDangerous) {
                  dotColor = 'bg-red-500 text-glow-red animate-pulse';
                } else if (isSuspicious) {
                  dotColor = 'bg-amber-500';
                }

                return (
                  <div
                    id={`dash-activity-${scan.id}`}
                    key={scan.id}
                    onClick={() => onSelectScan(scan)}
                    className="p-2.5 rounded-lg border border-slate-800/40 hover:border-cyber-green/30 bg-slate-900/30 hover:bg-slate-900/65 cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                      <div className="overflow-hidden">
                        <span className="block text-xs font-semibold text-white font-display truncate max-w-[150px]">{scan.target}</span>
                        <span className="block text-[9px] text-slate-500 font-mono uppercase">{typeLabel} AUDIT</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-[10px] font-bold font-mono ${isDangerous ? 'text-red-400' : isSuspicious ? 'text-amber-400' : 'text-cyber-green'}`}>
                        {verdictLabel}
                      </span>
                      <span className="block text-[8px] text-slate-600 font-mono mt-0.5">
                        {new Date(scan.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-4 border-t border-slate-800/60 mt-4">
            <button
              id="dash-view-full-history"
              onClick={() => onViewChange('scan-history')}
              className="text-xs font-mono text-cyber-green hover:underline flex items-center space-x-1"
            >
              <span>View full scan intelligence registry</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
