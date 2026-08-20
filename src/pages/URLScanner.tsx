import React, { useState } from 'react';
import { Globe, Shield, ShieldCheck, ShieldAlert, Loader2, ArrowRight, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { Scan } from '../types';

interface URLScannerProps {
  onScanCompleted: () => void;
  onSelectScan: (scan: Scan) => void;
}

export default function URLScanner({ onScanCompleted, onSelectScan }: URLScannerProps) {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentScan, setRecentScan] = useState<Scan | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput) return;
    setError(null);
    setLoading(true);
    setRecentScan(null);

    try {
      const scanResult = await api.scanUrl(urlInput);
      setRecentScan(scanResult);
      onScanCompleted();
    } catch (err: any) {
      setError(err.message || 'The AI URL scanning daemon failed. Check endpoint connections.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setUrlInput('');
    setRecentScan(null);
    setError(null);
  };

  const isSafe = recentScan?.status === 'Safe';
  const isSuspicious = recentScan?.status === 'Suspicious';
  const isDangerous = recentScan?.status === 'Dangerous';

  return (
    <div id="url-scanner-root" className="space-y-6 max-w-4xl mx-auto text-left animate-in fade-in duration-200">
      
      {/* Intro descriptive Card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex items-center justify-between">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display font-extrabold text-xl text-white">AI URL & Domain Scan Center</h2>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Submit any external link, web url, or domain name. Our threat intelligence deamons will query brand databases, SSL records, redirection maps, and run semantic deep-audits via Gemini model pipelines.
          </p>
        </div>
        <div className="hidden sm:block p-3.5 bg-cyber-green/5 border border-cyber-green/20 rounded-xl text-cyber-green shadow-neon">
          <Globe className="w-8 h-8 text-glow animate-pulse" />
        </div>
      </div>

      {/* Main scan panel */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon">
        <form onSubmit={handleScanSubmit} className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <input
              id="url-scan-input"
              type="text"
              required
              disabled={loading}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="e.g., billing-update-paypal-support.com"
              className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green text-sm font-mono py-3.5 pl-11 pr-4 rounded-lg focus:outline-none focus:ring-1 focus:ring-cyber-green/20 text-white placeholder-slate-600 disabled:opacity-50"
            />
            <Globe className="w-4 h-4 text-slate-500 absolute left-4 top-4.5" />
          </div>
          <button
            id="url-scan-submit-btn"
            type="submit"
            disabled={loading || !urlInput}
            className="bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 font-display font-bold text-sm px-6 py-3.5 rounded-lg flex items-center justify-center space-x-2 transition-colors shadow-neon disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AUDITING THREATS...</span>
              </>
            ) : (
              <>
                <span>Scan Link Now</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {error && (
          <div id="url-scan-error" className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-xs font-mono text-red-400">
            {error}
          </div>
        )}
      </div>

      {/* Active scanning feedback overlay */}
      {loading && (
        <div id="url-scanning-radar" className="bg-cyber-card border border-cyber-border rounded-xl p-12 shadow-neon flex flex-col items-center justify-center space-y-6">
          <div className="w-24 h-24 rounded-full border border-cyber-green/30 flex items-center justify-center radar-sweep">
            <div className="w-16 h-16 rounded-full border border-dashed border-cyber-green/25 flex items-center justify-center animate-spin duration-10000">
              <Globe className="w-8 h-8 text-cyber-green text-glow" />
            </div>
          </div>
          <div className="text-center space-y-2">
            <h4 className="font-display font-bold text-sm text-white">Gemini Threat Cortex Influx Active...</h4>
            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase animate-pulse">SSL validations • Impersonation maps • Script forensics</p>
          </div>
        </div>
      )}

      {/* Scan details results panel */}
      {recentScan && recentScan.details && (
        <div id="url-scan-results" className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in slide-in-from-bottom-4 duration-300">
          
          {/* Main Grade Card */}
          <div className="md:col-span-5 bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex flex-col justify-between items-center text-center">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">AUDIT VERDICT</span>
              <h4 className="font-display font-extrabold text-lg text-white">Domain Safety Grade</h4>
            </div>

            {/* Score ring */}
            <div className="relative my-6 w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 border-slate-900 bg-slate-950/40 shadow-inner">
              <span className={`text-4xl font-display font-black tracking-tight ${isSafe ? 'text-cyber-green text-glow' : isSuspicious ? 'text-amber-400' : 'text-red-400'}`}>
                {recentScan.riskScore}
              </span>
              <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">Risk Score</span>
            </div>

            {/* Status box */}
            <div className="w-full space-y-3">
              <div className={`py-2 px-4 rounded-lg border text-xs font-mono font-bold tracking-widest uppercase ${
                isSafe ? 'bg-cyber-green/10 text-cyber-green border-cyber-green/20' :
                isSuspicious ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {recentScan.status === 'Safe' ? 'SAFE / VERIFIED' : recentScan.status === 'Suspicious' ? 'SUSPICIOUS LINK' : 'DANGEROUS MALICIOUS'}
              </div>
              <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
                {isSafe ? 'No malicious links, scripts, or brand impersonation anomalies located.' :
                 isSuspicious ? 'Minor warning metrics flags. Verify destination credentials manually.' :
                 'Extreme phishing or malicious malware scripts detected on domain headers.'}
              </p>
            </div>
          </div>

          {/* Forensics Checklist */}
          <div className="md:col-span-7 bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex flex-col justify-between text-left">
            <div>
              <h4 className="font-display font-bold text-base text-white mb-4">Threat Forensic Checklist</h4>
              
              <div className="space-y-3.5 text-xs font-mono">
                {/* HTTPS */}
                <div className="flex items-center justify-between py-2 border-b border-slate-800/40">
                  <span className="text-slate-400">HTTPS Protocol:</span>
                  <div className="flex items-center space-x-1.5 font-bold">
                    {recentScan.details.https ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-cyber-green" />
                        <span className="text-cyber-green">Secure Encryption</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                        <span className="text-red-400">Unsecure (HTTP)</span>
                      </>
                    )}
                  </div>
                </div>

                {/* SSL */}
                <div className="flex items-center justify-between py-2 border-b border-slate-800/40">
                  <span className="text-slate-400">SSL Certificate Authority:</span>
                  <div className="flex items-center space-x-1.5 font-bold">
                    {recentScan.details.sslValid ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-cyber-green" />
                        <span className="text-cyber-green">Valid Authority</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                        <span className="text-red-400">Expired / Invalid</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Domain Age */}
                <div className="flex items-center justify-between py-2 border-b border-slate-800/40">
                  <span className="text-slate-400">Estimated Domain Age:</span>
                  <span className="text-white font-bold">{recentScan.details.domainAge}</span>
                </div>

                {/* Malicious script embedded */}
                <div className="flex items-center justify-between py-2 border-b border-slate-800/40">
                  <span className="text-slate-400">Script Embed checks:</span>
                  <span className={`font-bold ${recentScan.details.maliciousScripts ? 'text-red-400' : 'text-cyber-green'}`}>
                    {recentScan.details.maliciousScripts ? 'SUSPICIOUS OBJECTS' : 'CLEAN CODE'}
                  </span>
                </div>

                {/* Redirects */}
                <div className="flex items-center justify-between py-2 border-b border-slate-800/40">
                  <span className="text-slate-400">Redirection loops:</span>
                  <span className="text-white font-bold">{recentScan.details.redirectsCount} hops located</span>
                </div>
              </div>

              {/* Impersonated keywords */}
              {recentScan.details.suspiciousKeywords?.length > 0 && (
                <div className="mt-4 p-3 bg-red-500/5 rounded-lg border border-red-500/10">
                  <span className="text-[10px] text-slate-500 font-mono block mb-2 uppercase tracking-wide">SUSPICIOUS REPLICA KEYWORDS DETECTED</span>
                  <div className="flex flex-wrap gap-1.5">
                    {recentScan.details.suspiciousKeywords.map((kw: string, i: number) => (
                      <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] px-2 py-0.5 rounded uppercase font-mono">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-800/60 mt-6 flex flex-col sm:flex-row items-center gap-4">
              <button
                id="url-scan-view-details"
                onClick={() => onSelectScan(recentScan)}
                className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-cyber-green/40 hover:bg-slate-800/60 text-slate-300 hover:text-white px-5 py-2 rounded-lg font-display font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5"
              >
                <span>Full Forensic Diagnostics</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                id="url-scan-flush-btn"
                onClick={handleClear}
                className="w-full sm:w-auto font-mono text-slate-500 hover:text-white text-xs transition-colors py-2 text-center"
              >
                Reset Scanners
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
