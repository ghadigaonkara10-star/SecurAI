import React from 'react';
import { X, ShieldAlert, ShieldCheck, Download, Calendar, Tag, Shield } from 'lucide-react';
import { Scan } from '../types';
import { generateScanPDFReport } from '../utils/pdfGenerator';

interface ScanDetailModalProps {
  scan: Scan | null;
  onClose: () => void;
}

export default function ScanDetailModal({ scan, onClose }: ScanDetailModalProps) {
  if (!scan) return null;

  const isSafe = scan.status === 'Safe' || scan.status === 'Strong';
  const isSuspicious = scan.status === 'Suspicious' || scan.status === 'Medium';
  const isDangerous = scan.status === 'Dangerous' || scan.status === 'Weak';

  let badgeColor = 'bg-cyber-green/10 text-cyber-green border-cyber-green/30';
  let badgeLabel = 'SECURE / PASS';
  let Icon = ShieldCheck;

  if (isDangerous) {
    badgeColor = 'bg-red-500/10 text-red-400 border-red-500/30';
    badgeLabel = 'THREAT DETECTED';
    Icon = ShieldAlert;
  } else if (isSuspicious) {
    badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    badgeLabel = 'AUDIT WARNING';
    Icon = Shield;
  }

  // Trigger downloading PDF report file directly to user
  const handleDownloadPDFReport = () => {
    generateScanPDFReport(scan);
  };

  return (
    <div id="scan-detail-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div id="scan-detail-modal-card" className="bg-cyber-card/95 border border-cyber-border rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-cyber-border flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg border ${badgeColor}`}>
              <Icon className="w-5 h-5 text-glow" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">Forensic Scan Report</h3>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider">SECURE AUDIT ID: {scan.id.toUpperCase()}</span>
            </div>
          </div>
          <button
            id="scan-detail-modal-close"
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1.5 hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Core details body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
          {/* Main summary row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800 text-center">
              <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase block mb-1">AUDIT TYPE</span>
              <span className="text-sm font-semibold text-white capitalize font-display flex items-center justify-center space-x-1.5">
                <Tag className="w-3.5 h-3.5 text-cyber-green" />
                <span>{scan.type.toUpperCase()}</span>
              </span>
            </div>
            <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800 text-center">
              <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase block mb-1">RISK LEVEL</span>
              <span className={`text-sm font-bold font-mono tracking-wide ${scan.riskScore > 65 ? 'text-red-400' : scan.riskScore > 30 ? 'text-amber-400' : 'text-cyber-green'}`}>
                {scan.riskScore}/100
              </span>
            </div>
            <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800 text-center">
              <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase block mb-1">AI CONFIDENCE</span>
              <span className="text-sm font-semibold font-mono text-white">
                {scan.confidenceScore}%
              </span>
            </div>
          </div>

          {/* Target description */}
          <div className="bg-slate-950/40 p-4 rounded-lg border border-cyber-border/25">
            <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase block mb-1.5">SCAN TARGET COMPONENT</span>
            <span className="text-xs font-mono text-white break-all">{scan.target}</span>
          </div>

          {/* Forensics Inspection Panels depending on type */}
          <div>
            <h4 className="text-xs font-mono tracking-wider text-slate-400 uppercase mb-3 flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-green text-glow" />
              <span>AI Forensic Intelligence Logs</span>
            </h4>

            {/* URL SCAN DETAILS */}
            {scan.type === 'url' && scan.details && (
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-500">SSL Certificate:</span>
                  <span className={scan.details.sslValid ? 'text-cyber-green' : 'text-red-400'}>{scan.details.sslValid ? 'VALID' : 'INVALID / MISSING'}</span>
                </div>
                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-500">HTTPS Protocol:</span>
                  <span className={scan.details.https ? 'text-cyber-green' : 'text-red-400'}>{scan.details.https ? 'ENCRYPTED' : 'UNENCRYPTED'}</span>
                </div>
                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-500">Domain Age:</span>
                  <span className="text-white">{scan.details.domainAge}</span>
                </div>
                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-500">Malware Scripts:</span>
                  <span className={scan.details.maliciousScripts ? 'text-red-400' : 'text-cyber-green'}>{scan.details.maliciousScripts ? 'FOUND / RISK' : 'NONE DETECTED'}</span>
                </div>
                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex justify-between col-span-2">
                  <span className="text-slate-500">Redirects Count:</span>
                  <span className="text-white">{scan.details.redirectsCount} hops</span>
                </div>
                {scan.details.suspiciousKeywords?.length > 0 && (
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 col-span-2">
                    <span className="text-slate-500 block mb-2">Suspicious Terms Flagged:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {scan.details.suspiciousKeywords.map((kw: string, i: number) => (
                        <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] px-2 py-0.5 rounded">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* EMAIL PHISHING DETAILS */}
            {scan.type === 'email' && scan.details && (
              <div className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">Urgent Words:</span>
                    <span className={scan.details.urgentLanguage ? 'text-red-400 font-bold' : 'text-cyber-green'}>{scan.details.urgentLanguage ? 'YES' : 'NONE'}</span>
                  </div>
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">Sender Reputation:</span>
                    <span className={scan.details.senderReputation === 'Poor' ? 'text-red-400 font-bold' : scan.details.senderReputation === 'Neutral' ? 'text-amber-400' : 'text-cyber-green'}>{scan.details.senderReputation}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-2">Audit Verdict Reasons:</span>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                    {scan.details.reasons?.map((r: string, i: number) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                {scan.details.highlightedWords?.length > 0 && (
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block mb-2">Highlighted Threat Triggers:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {scan.details.highlightedWords.map((word: string, i: number) => (
                        <span key={i} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] px-2 py-0.5 rounded uppercase">
                          {word}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PASSWORD STRENGTH DETAILS */}
            {scan.type === 'password' && scan.details && (
              <div className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">Password Length:</span>
                    <span className="text-white font-bold">{scan.details.length} chars</span>
                  </div>
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">Est. Brute-Force Time:</span>
                    <span className={isSafe ? 'text-cyber-green font-bold' : 'text-red-400'}>{scan.details.estimatedCrackTime}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className={`p-2.5 rounded border text-center ${scan.details.hasUppercase ? 'bg-cyber-green/5 border-cyber-green/20 text-cyber-green' : 'bg-slate-900/20 border-slate-800 text-slate-500'}`}>
                    Uppercase
                  </div>
                  <div className={`p-2.5 rounded border text-center ${scan.details.hasLowercase ? 'bg-cyber-green/5 border-cyber-green/20 text-cyber-green' : 'bg-slate-900/20 border-slate-800 text-slate-500'}`}>
                    Lowercase
                  </div>
                  <div className={`p-2.5 rounded border text-center ${scan.details.hasNumbers ? 'bg-cyber-green/5 border-cyber-green/20 text-cyber-green' : 'bg-slate-900/20 border-slate-800 text-slate-500'}`}>
                    Numbers
                  </div>
                  <div className={`p-2.5 rounded border text-center ${scan.details.hasSpecial ? 'bg-cyber-green/5 border-cyber-green/20 text-cyber-green' : 'bg-slate-900/20 border-slate-800 text-slate-500'}`}>
                    Special Symbols
                  </div>
                </div>

                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-1.5">Recommendations:</span>
                  <div className="space-y-1 text-slate-300">
                    {scan.details.suggestions?.map((s: string, i: number) => (
                      <p key={i}>• {s}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* MALWARE DETAILS */}
            {scan.type === 'malware' && scan.details && (
              <div className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">File Type / MIME:</span>
                    <span className="text-white font-semibold truncate max-w-[150px]">{scan.details.mimeType}</span>
                  </div>
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">File Size:</span>
                    <span className="text-white font-semibold">{scan.details.fileSize}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-1 text-[10px]">MD5 / SHA256 HEX HASH</span>
                  <span className="text-white font-bold select-all break-all">{scan.details.fileHash}</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className={`p-2.5 rounded border text-center ${scan.details.macrosFound ? 'bg-red-500/10 border-red-500/20 text-red-400 font-bold' : 'bg-slate-900/20 border-slate-800 text-slate-500'}`}>
                    {scan.details.macrosFound ? 'MACROS FOUND' : 'NO OFFICE MACROS'}
                  </div>
                  <div className={`p-2.5 rounded border text-center ${scan.details.embeddedJs ? 'bg-red-500/10 border-red-500/20 text-red-400 font-bold' : 'bg-slate-900/20 border-slate-800 text-slate-500'}`}>
                    {scan.details.embeddedJs ? 'JS DETECTED' : 'NO EMBEDDED JS'}
                  </div>
                  <div className="p-2.5 bg-slate-900/20 rounded border border-slate-800 text-center text-slate-400">
                    Scripts: {scan.details.suspiciousScriptsCount}
                  </div>
                </div>

                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-1">Defense Recommendation:</span>
                  <p className="text-slate-300 leading-relaxed">{scan.details.recommendation}</p>
                </div>
              </div>
            )}

            {/* PDF SCAN DETAILS */}
            {scan.type === 'pdf' && scan.details && (
              <div className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">JS Blocks Count:</span>
                    <span className={scan.details.javascriptCount > 0 ? 'text-red-400 font-bold' : 'text-cyber-green'}>{scan.details.javascriptCount}</span>
                  </div>
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">Auto Open Triggers:</span>
                    <span className={scan.details.autoActionsFound ? 'text-red-400 font-bold' : 'text-cyber-green'}>{scan.details.autoActionsFound ? 'YES (RISKY)' : 'NONE'}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-1 text-[10px]">MD5 / SHA256 FILE HASH</span>
                  <span className="text-white font-semibold select-all break-all">{scan.details.fileHash}</span>
                </div>

                {scan.details.hiddenUrls?.length > 0 && (
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block mb-2">Extracted URL Vectors:</span>
                    <div className="space-y-1 text-red-400 select-all font-semibold break-all">
                      {scan.details.hiddenUrls.map((url: string, i: number) => (
                        <p key={i}>• {url}</p>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-1">Action Advice:</span>
                  <p className="text-slate-300">{scan.details.recommendation}</p>
                </div>
              </div>
            )}

            {/* AI IMAGE SCAN DETAILS */}
            {scan.type === 'image' && scan.details && (
              <div className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">Verdict:</span>
                    <span className={`font-bold uppercase ${
                      scan.details.verdict === 'AI Generated' || scan.details.verdict === 'Likely AI'
                        ? 'text-red-400'
                        : scan.details.verdict === 'Synthetic / Manipulated'
                          ? 'text-amber-400'
                          : 'text-cyber-green'
                    }`}>
                      {scan.details.verdict}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">AI Probability:</span>
                    <span className={`font-bold ${
                      scan.details.aiProbability > 60 ? 'text-red-400' : scan.details.aiProbability > 30 ? 'text-amber-400' : 'text-cyber-green'
                    }`}>
                      {scan.details.aiProbability}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">Pipeline Model:</span>
                    <span className="text-white font-semibold truncate max-w-[150px]">{scan.details.detectedGenerator || 'N/A'}</span>
                  </div>
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-500">SynthID Mark:</span>
                    <span className={scan.details.synthIdDetected ? 'text-red-400 font-bold' : 'text-slate-300'}>
                      {scan.details.synthIdDetected ? 'DETECTED' : 'ABSENT'}
                    </span>
                  </div>
                </div>

                {scan.details.artifactsFound?.length > 0 && (
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block mb-2">Detected Forensics Anomalies:</span>
                    <div className="space-y-1.5">
                      {scan.details.artifactsFound.map((art: any, i: number) => (
                        <div key={i} className="flex items-start justify-between text-slate-300 space-x-2">
                          <p>• <span className="text-white font-semibold">[{art.category}]</span> {art.description}</p>
                          <span className={`shrink-0 text-[9px] px-1.5 py-0.5 rounded border uppercase ${
                            art.severity === 'High' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {art.severity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {scan.details.recommendations?.length > 0 && (
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block mb-1">Defense Advisory:</span>
                    <div className="space-y-1 text-slate-300">
                      {scan.details.recommendations.map((rec: string, i: number) => (
                        <p key={i}>• {rec}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-6 border-t border-cyber-border bg-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[10px] text-slate-500 font-mono tracking-wide flex items-center space-x-1">
            <Calendar className="w-3 h-3 text-cyber-green" />
            <span>Audit stamp: {new Date(scan.createdAt).toLocaleString()}</span>
          </div>
          <button
            id="scan-detail-download-report"
            onClick={handleDownloadPDFReport}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 px-4 py-2 rounded-lg font-display font-semibold text-xs tracking-wide transition-colors shadow-neon"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Forensic PDF Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}
