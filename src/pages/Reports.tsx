import React, { useState } from 'react';
import { BarChart3, Download, Calendar, ShieldCheck, ShieldAlert, FileText, TrendingUp } from 'lucide-react';
import { Scan } from '../types';
import { generateExecutivePDFReport } from '../utils/pdfGenerator';

interface ReportsProps {
  scans: Scan[];
}

export default function Reports({ scans }: ReportsProps) {
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Compute breakdown ratios
  const total = scans.length;
  const safeCount = scans.filter(s => s.status === 'Safe' || s.status === 'Strong').length;
  const dangerousCount = scans.filter(s => s.status === 'Dangerous' || s.status === 'Weak').length;
  const suspiciousCount = scans.filter(s => s.status === 'Suspicious' || s.status === 'Medium').length;

  const typeCounts = {
    url: scans.filter(s => s.type === 'url').length,
    email: scans.filter(s => s.type === 'email').length,
    password: scans.filter(s => s.type === 'password').length,
    malware: scans.filter(s => s.type === 'malware').length,
    pdf: scans.filter(s => s.type === 'pdf').length
  };

  const handleDownloadFullPDFReport = () => {
    setLoading(true);
    setSuccessMsg(null);

    setTimeout(() => {
      generateExecutivePDFReport(scans, {
        total,
        safeCount,
        suspiciousCount,
        dangerousCount,
        typeCounts
      });

      setLoading(false);
      setSuccessMsg('Executive Audit PDF report compiled and downloaded successfully.');
    }, 800);
  };

  return (
    <div id="reports-view-root" className="space-y-6 max-w-4xl mx-auto text-left animate-in fade-in duration-200">
      
      {/* Intro descriptive Card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex items-center justify-between">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display font-extrabold text-xl text-white">Vulnerability Reports & Statistics</h2>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Compile aggregated compliance data. Generate executive PDF audit reports containing historical scan profiles, threat rating curve logs, and core defensive recommendations.
          </p>
        </div>
        <div className="hidden sm:block p-3.5 bg-cyber-green/5 border border-cyber-green/20 rounded-xl text-cyber-green shadow-neon">
          <BarChart3 className="w-8 h-8 text-glow animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Compliance statistics */}
        <div className="md:col-span-5 bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex flex-col justify-between space-y-6">
          <div className="space-y-1">
            <h4 className="font-display font-bold text-base text-white">Core compliance ratios</h4>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Integrity metrics</span>
          </div>

          <div className="space-y-4 text-xs font-mono">
            {/* Safe ratio bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Validated Clean:</span>
                <span className="text-cyber-green font-bold">{safeCount} ({total > 0 ? Math.round((safeCount / total) * 100) : 0}%)</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div style={{ width: `${total > 0 ? (safeCount / total) * 100 : 0}%` }} className="h-full bg-cyber-green shadow-neon" />
              </div>
            </div>

            {/* Suspicious ratio bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Suspicious Warnings:</span>
                <span className="text-amber-500 font-bold">{suspiciousCount} ({total > 0 ? Math.round((suspiciousCount / total) * 100) : 0}%)</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div style={{ width: `${total > 0 ? (suspiciousCount / total) * 100 : 0}%` }} className="h-full bg-amber-500" />
              </div>
            </div>

            {/* Dangerous ratio bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Exploits Detected:</span>
                <span className="text-red-400 font-bold">{dangerousCount} ({total > 0 ? Math.round((dangerousCount / total) * 100) : 0}%)</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div style={{ width: `${total > 0 ? (dangerousCount / total) * 100 : 0}%` }} className="h-full bg-red-500 shadow-neon-red" />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/60 font-mono text-[10px] text-slate-500 flex items-center space-x-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-cyber-green" />
            <span>Operational sanity index verified.</span>
          </div>
        </div>

        {/* Generate Report Column */}
        <div className="md:col-span-7 bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex flex-col justify-between text-left space-y-6">
          <div className="space-y-4">
            <h4 className="font-display font-bold text-base text-white">Generate Executive PDF Audit Sheet</h4>
            <p className="text-xs text-slate-400 font-mono leading-relaxed">
              Generate an official formatted PDF cybersecurity audit document. This gathers raw metadata, cryptographic file hashes, verified domain redirections, and phishing likelihood histories into a formatted PDF document.
            </p>

            {successMsg && (
              <div className="p-3 bg-cyber-green/10 border border-cyber-green/20 rounded text-cyber-green font-mono text-xs">
                {successMsg}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800 text-center space-y-1">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">REPORT FORMAT</span>
              <span className="text-sm font-semibold text-cyber-green block font-mono">PDF Document</span>
              <span className="text-[9px] text-slate-500 font-mono uppercase block">Direct Download</span>
            </div>
            <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800 text-center space-y-1">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">COMPLIANCE CODE</span>
              <span className="text-sm font-semibold text-white block">ISO-27001 AI</span>
              <span className="text-[9px] text-slate-500 font-mono uppercase block">Standards grade</span>
            </div>
          </div>

          <button
            id="reports-compile-json"
            onClick={handleDownloadFullPDFReport}
            disabled={loading}
            className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-xs tracking-wider transition-colors shadow-neon flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <TrendingUp className="w-4 h-4 animate-spin" />
                <span>GENERATING PDF AUDIT REPORT...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Compile & Download Executive PDF Report</span>
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}

