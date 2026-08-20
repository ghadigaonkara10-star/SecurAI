import React, { useState } from 'react';
import { History, Search, Tag, Trash2, ExternalLink, Calendar, AlertTriangle, ShieldCheck, Shield } from 'lucide-react';
import { Scan, ScanType } from '../types';
import { api } from '../services/api';

interface ScanHistoryProps {
  scans: Scan[];
  onSelectScan: (scan: Scan) => void;
  onRefreshHistory: () => void;
}

export default function ScanHistory({ scans, onSelectScan, onRefreshHistory }: ScanHistoryProps) {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedVerdict, setSelectedVerdict] = useState<string>('all');
  const [loading, setLoading] = useState(false);

  const handleDeleteScan = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to clear this threat log from cloud databases?')) return;
    setLoading(true);
    try {
      await api.deleteScan(id);
      onRefreshHistory();
    } catch (e) {
      console.error(e);
      alert('Could not clear history log from the server.');
    } finally {
      setLoading(false);
    }
  };

  // Filters logic
  const filteredScans = scans.filter(scan => {
    const matchesSearch = scan.target.toLowerCase().includes(search.toLowerCase());
    const matchesType = selectedType === 'all' || scan.type === selectedType;
    
    let matchesVerdict = true;
    if (selectedVerdict === 'safe') {
      matchesVerdict = scan.status === 'Safe' || scan.status === 'Strong';
    } else if (selectedVerdict === 'suspicious') {
      matchesVerdict = scan.status === 'Suspicious' || scan.status === 'Medium';
    } else if (selectedVerdict === 'dangerous') {
      matchesVerdict = scan.status === 'Dangerous' || scan.status === 'Weak';
    }

    return matchesSearch && matchesType && matchesVerdict;
  });

  return (
    <div id="scan-history-root" className="space-y-6 animate-in fade-in duration-200 text-left">
      
      {/* Search & Filters block */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-white">Threat scan intelligence Repository</h3>
            <p className="text-xs text-slate-400 font-mono">Query historically archived system analyses and forensic scans.</p>
          </div>
          <span className="text-xs font-mono text-cyber-green bg-cyber-green/10 px-2.5 py-1 rounded border border-cyber-green/20">
            {filteredScans.length} Threats Logged
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search target input */}
          <div className="relative md:col-span-6">
            <input
              id="history-search"
              type="text"
              placeholder="Search targets or keys..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-lg py-2 pl-9 pr-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyber-green transition-colors"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-2.5" />
          </div>

          {/* Type dropdown */}
          <div className="md:col-span-3">
            <select
              id="history-filter-type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-lg py-2 px-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyber-green"
            >
              <option value="all">All Types</option>
              <option value="url">URL Scanner</option>
              <option value="email">Email Checker</option>
              <option value="password">Password Auditor</option>
              <option value="malware">Malware Scanner</option>
              <option value="pdf">PDF Scanner</option>
            </select>
          </div>

          {/* Verdict dropdown */}
          <div className="md:col-span-3">
            <select
              id="history-filter-verdict"
              value={selectedVerdict}
              onChange={(e) => setSelectedVerdict(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-lg py-2 px-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyber-green"
            >
              <option value="all">All Verdicts</option>
              <option value="safe">Clean / Strong</option>
              <option value="suspicious">Suspicious / Medium</option>
              <option value="dangerous">Dangerous / Weak</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main logs table container */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl shadow-neon overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-slate-900/60 border-b border-cyber-border text-slate-500 font-bold uppercase tracking-wider">
                <th className="p-4">Target Component</th>
                <th className="p-4">Scan Type</th>
                <th className="p-4">Verdict</th>
                <th className="p-4 text-center">Threat Risk</th>
                <th className="p-4 text-center">AI Confidence</th>
                <th className="p-4">Stamp</th>
                <th className="p-4 text-center">Diagnostics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredScans.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No matching threat records registered in logs.
                  </td>
                </tr>
              ) : (
                filteredScans.map((scan) => {
                  const isSafe = scan.status === 'Safe' || scan.status === 'Strong';
                  const isSuspicious = scan.status === 'Suspicious' || scan.status === 'Medium';
                  const isDangerous = scan.status === 'Dangerous' || scan.status === 'Weak';

                  let badgeColor = 'text-cyber-green bg-cyber-green/5 border-cyber-green/15';
                  let Icon = ShieldCheck;

                  if (isDangerous) {
                    badgeColor = 'text-red-400 bg-red-400/5 border-red-500/15';
                    Icon = AlertTriangle;
                  } else if (isSuspicious) {
                    badgeColor = 'text-amber-400 bg-amber-400/5 border-amber-500/15';
                    Icon = Shield;
                  }

                  return (
                    <tr
                      id={`history-row-${scan.id}`}
                      key={scan.id}
                      className="hover:bg-slate-900/40 transition-colors"
                    >
                      {/* Target */}
                      <td className="p-4 font-semibold text-white max-w-[200px] truncate break-all">
                        {scan.target}
                      </td>

                      {/* Type */}
                      <td className="p-4 capitalize text-slate-400">
                        {scan.type}
                      </td>

                      {/* Verdict */}
                      <td className="p-4">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded border text-[10px] font-bold uppercase tracking-wider ${badgeColor}`}>
                          <Icon className="w-3.5 h-3.5" />
                          <span>{scan.status}</span>
                        </span>
                      </td>

                      {/* Risk */}
                      <td className={`p-4 text-center font-bold text-sm ${isDangerous ? 'text-red-400' : isSuspicious ? 'text-amber-400' : 'text-cyber-green'}`}>
                        {scan.riskScore}/100
                      </td>

                      {/* Confidence */}
                      <td className="p-4 text-center text-slate-300">
                        {scan.confidenceScore}%
                      </td>

                      {/* Stamp */}
                      <td className="p-4 text-slate-500">
                        {new Date(scan.createdAt).toLocaleString()}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            id={`history-view-${scan.id}`}
                            onClick={() => onSelectScan(scan)}
                            title="Audit report"
                            className="p-1.5 bg-slate-900 text-slate-400 hover:text-cyber-green border border-slate-800 hover:border-cyber-green/30 rounded transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`history-delete-${scan.id}`}
                            onClick={() => handleDeleteScan(scan.id)}
                            disabled={loading}
                            title="Delete record"
                            className="p-1.5 bg-slate-900 text-slate-500 hover:text-red-400 border border-slate-800 hover:border-red-500/30 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
