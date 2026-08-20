import React, { useState, useRef } from 'react';
import { FileText, Upload, Shield, ShieldCheck, ShieldAlert, Loader2, File, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { Scan } from '../types';

interface PDFScannerProps {
  onScanCompleted: () => void;
  onSelectScan: (scan: Scan) => void;
}

export default function PDFScanner({ onScanCompleted, onSelectScan }: PDFScannerProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [recentScan, setRecentScan] = useState<Scan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.toLowerCase().endsWith('.pdf')) {
        setSelectedFile({ name: file.name, size: file.size });
      } else {
        setError('Only valid PDF documents can be audited in this terminal.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.toLowerCase().endsWith('.pdf')) {
        setSelectedFile({ name: file.name, size: file.size });
      } else {
        setError('Only valid PDF documents can be audited in this terminal.');
      }
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    return parseFloat((bytes / 1024).toFixed(2)) + ' KB';
  };

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    setError(null);
    setLoading(true);
    setRecentScan(null);

    try {
      const scanResult = await api.scanPdf(selectedFile.name, formatBytes(selectedFile.size));
      setRecentScan(scanResult);
      onScanCompleted();
    } catch (err: any) {
      setError(err.message || 'PDF audit module failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setRecentScan(null);
    setError(null);
  };

  return (
    <div id="pdf-scanner-root" className="space-y-6 max-w-4xl mx-auto text-left animate-in fade-in duration-200">
      
      {/* Description card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex items-center justify-between">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display font-extrabold text-xl text-white">AI PDF Vulnerability Scanner</h2>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Upload PDF files to inspect them for auto-launch actions, embedded JavaScript exploit streams, and hidden external links. Protect your terminal from passive reading execution traps.
          </p>
        </div>
        <div className="hidden sm:block p-3.5 bg-cyber-green/5 border border-cyber-green/20 rounded-xl text-cyber-green shadow-neon">
          <FileText className="w-8 h-8 text-glow animate-pulse" />
        </div>
      </div>

      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon">
        {!selectedFile ? (
          <div
            id="pdf-dropzone"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center space-y-4 transition-all ${
              dragActive 
                ? 'border-cyber-green bg-cyber-green/5 shadow-neon' 
                : 'border-slate-800 hover:border-cyber-green/30 hover:bg-slate-900/10'
            }`}
          >
            <input
              id="pdf-file-input"
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="p-4 bg-slate-900 rounded-full border border-slate-800">
              <Upload className="w-8 h-8 text-slate-500 hover:text-cyber-green transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()} />
            </div>
            <div className="text-center space-y-1.5">
              <p className="text-sm font-semibold text-white">
                <button type="button" onClick={() => fileInputRef.current?.click()} className="text-cyber-green hover:underline font-bold">
                  Choose PDF file
                </button>
                {' '}or drag & drop here
              </p>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">PDF documents only (Max 20MB)</p>
            </div>
          </div>
        ) : (
          <div id="pdf-file-selected" className="p-4 bg-slate-950/40 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-cyber-green">
                <FileText className="w-6 h-6 text-glow" />
              </div>
              <div className="overflow-hidden">
                <span className="block text-sm font-semibold text-white truncate max-w-[280px] sm:max-w-md">{selectedFile.name}</span>
                <span className="block text-[10px] text-slate-500 font-mono uppercase">{formatBytes(selectedFile.size)}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                id="pdf-scan-reset"
                onClick={handleClear}
                className="text-xs font-mono text-slate-500 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                id="pdf-scan-submit-btn"
                onClick={handleScanSubmit}
                disabled={loading}
                className="bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 px-5 py-2.5 rounded-lg font-display font-bold text-xs tracking-wide transition-colors shadow-neon disabled:opacity-50 flex items-center space-x-1.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>AUDITING OBJECTS...</span>
                  </>
                ) : (
                  <>
                    <span>Audit PDF Streams</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div id="pdf-scan-error" className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-xs font-mono text-red-400">
            {error}
          </div>
        )}
      </div>

      {loading && (
        <div id="pdf-scan-loading" className="bg-cyber-card border border-cyber-border rounded-xl p-12 shadow-neon flex flex-col items-center justify-center space-y-4 text-center">
          <Loader2 className="w-8 h-8 text-cyber-green animate-spin text-glow" />
          <div className="space-y-1.5">
            <h4 className="font-display font-bold text-sm text-white">Scanning cross-references...</h4>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest animate-pulse">Extracting JS elements • Checking launch hooks</p>
          </div>
        </div>
      )}

      {recentScan && recentScan.details && (
        <div id="pdf-scan-results" className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in slide-in-from-bottom-4 duration-300">
          
          <div className="md:col-span-5 bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex flex-col justify-between items-center text-center">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">EXPLOIT VERDICT</span>
              <h4 className="font-display font-extrabold text-lg text-white">PDF Health Rating</h4>
            </div>

            <div className="relative my-6 w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 border-slate-900 bg-slate-950/40 shadow-inner">
              <span className={`text-4xl font-display font-black tracking-tight ${recentScan.status === 'Safe' ? 'text-cyber-green text-glow' : 'text-red-400'}`}>
                {recentScan.riskScore}
              </span>
              <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">Vulnerability score</span>
            </div>

            <div className="w-full space-y-3">
              <div className={`py-2 px-4 rounded-lg border text-xs font-mono font-bold tracking-widest uppercase ${
                recentScan.status === 'Safe' ? 'bg-cyber-green/10 text-cyber-green border-cyber-green/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {recentScan.status === 'Safe' ? 'CLEAN DOCUMENT' : 'EXPOSURES DISCOVERED'}
              </div>
              <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
                {recentScan.status === 'Safe' ? 'No auto-actions, external links, or embedded JavaScript streams located.' : 'This document contains active JavaScript streams or auto-execution hooks.'}
              </p>
            </div>
          </div>

          <div className="md:col-span-7 bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex flex-col justify-between text-left">
            <div>
              <h4 className="font-display font-bold text-base text-white mb-4">PDF Structural Analysis</h4>

              <div className="space-y-3.5 text-xs font-mono">
                <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800/80 mb-3 select-all text-left">
                  <span className="text-[9px] text-slate-500 block mb-1 uppercase tracking-wider font-mono">MD5 CRYPTOGRAPHIC HASH</span>
                  <span className="text-white font-bold text-xs block break-all leading-normal">{recentScan.details.fileHash}</span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-slate-800/40">
                  <span className="text-slate-400">Embedded JS Scripts:</span>
                  <span className={`font-bold ${recentScan.details.javascriptCount > 0 ? 'text-red-400' : 'text-cyber-green'}`}>
                    {recentScan.details.javascriptCount} blocks located
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-slate-800/40">
                  <span className="text-slate-400">Auto Open / Actions:</span>
                  <span className={`font-bold ${recentScan.details.autoActionsFound ? 'text-red-400' : 'text-cyber-green'}`}>
                    {recentScan.details.autoActionsFound ? 'TRIGGER BLOCKS DETECTED' : 'NONE'}
                  </span>
                </div>
              </div>

              {recentScan.details.hiddenUrls?.length > 0 && (
                <div className="mt-4 p-3.5 bg-red-500/5 rounded-lg border border-red-500/10">
                  <span className="text-[10px] text-slate-500 font-mono block mb-2 uppercase tracking-wide">EXTRACTED HYPERLINK REDIRECTS</span>
                  <div className="space-y-1 text-red-400 font-semibold select-all font-mono text-[11px] break-all">
                    {recentScan.details.hiddenUrls.map((url: string, i: number) => (
                      <p key={i}>• {url}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-800/60 mt-6 flex flex-col sm:flex-row items-center gap-4">
              <button
                id="pdf-scan-view-modal"
                onClick={() => onSelectScan(recentScan)}
                className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-cyber-green/40 hover:bg-slate-800/60 text-slate-300 hover:text-white px-5 py-2 rounded-lg font-display font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5"
              >
                <span>Full Diagnostics Sheet</span>
              </button>
              <button
                id="pdf-scan-clear-btn"
                onClick={handleClear}
                className="w-full sm:w-auto font-mono text-slate-500 hover:text-white text-xs transition-colors py-2 text-center"
              >
                Reset Scanner
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
