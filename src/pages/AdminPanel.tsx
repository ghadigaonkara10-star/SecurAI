import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { AuditLog, SystemLog } from '../types';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'audit' | 'system'>('audit');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLogs = async () => {
    setLoading(true);

    try {
      const audits = await api.getAuditLogs();
      const systems = await api.getSystemLogs();

      setAuditLogs(audits);
      setSystemLogs(systems);
    } catch (error) {
      console.error('Failed to query admin telemetry logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div
      id="admin-panel-root"
      className="space-y-6 text-left animate-in fade-in duration-200"
    >
      {/* Intro Card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex items-center justify-between">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display font-extrabold text-xl text-white">
            Security Command & Administrative Control
          </h2>

          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Query SecurAI telemetry. Audit operational ledger transactions,
            system-level warnings, access histories, and run-state
            verification diagnostics.
          </p>
        </div>

        <button
          id="admin-refresh-logs"
          onClick={loadLogs}
          disabled={loading}
          className="bg-slate-900 border border-slate-800 hover:border-cyber-green/40 hover:bg-slate-800 p-3 rounded-xl text-cyber-green transition-all shadow-neon"
          title="Refresh logs"
        >
          <RefreshCw
            className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-px">
        <button
          id="admin-tab-audit"
          onClick={() => setActiveTab('audit')}
          className={`px-5 py-3 font-display font-semibold text-xs tracking-wider uppercase border-b-2 transition-colors ${
            activeTab === 'audit'
              ? 'border-cyber-green text-cyber-green'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          Node Audit Logs
        </button>

        <button
          id="admin-tab-system"
          onClick={() => setActiveTab('system')}
          className={`px-5 py-3 font-display font-semibold text-xs tracking-wider uppercase border-b-2 transition-colors ${
            activeTab === 'system'
              ? 'border-red-500 text-red-400'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          System Telemetry Logs
        </button>
      </div>

      {/* Audit Logs */}
      {activeTab === 'audit' && (
        <div
          id="admin-audit-section"
          className="bg-cyber-card border border-cyber-border rounded-xl shadow-neon overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-900/60 border-b border-cyber-border text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-4">Action Event</th>
                  <th className="p-4">Performed By</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">User ID</th>
                  <th className="p-4">Timestamp</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/40">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-slate-500"
                    >
                      No audit transactions logged.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr
                      id={`audit-row-${log.id}`}
                      key={log.id}
                      className="hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="p-4 font-semibold text-white">
                        {log.action}
                      </td>

                      <td className="p-4 text-slate-400">
                        {log.username}
                      </td>

                      <td className="p-4 text-slate-500 max-w-md truncate">
                        {log.details}
                      </td>

                      <td className="p-4 text-slate-500">
                        {log.userId}
                      </td>

                      <td className="p-4 text-slate-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* System Logs */}
      {activeTab === 'system' && (
        <div
          id="admin-system-section"
          className="bg-cyber-card border border-cyber-border rounded-xl shadow-neon overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-900/60 border-b border-cyber-border text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-4 text-center">Severity</th>
                  <th className="p-4">Source Module</th>
                  <th className="p-4">Message</th>
                  <th className="p-4">Timestamp</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/40">
                {systemLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="p-8 text-center text-slate-500"
                    >
                      No system warnings logged.
                    </td>
                  </tr>
                ) : (
                  systemLogs.map((log) => {
                    const isError = log.level === 'error';
                    const isWarning = log.level === 'warn';

                    return (
                      <tr
                        id={`system-row-${log.id}`}
                        key={log.id}
                        className="hover:bg-slate-900/40 transition-colors"
                      >
                        <td className="p-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              isError
                                ? 'bg-red-500/15 text-red-400 border border-red-500/20'
                                : isWarning
                                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                                : 'bg-cyber-green/15 text-cyber-green border border-cyber-green/20'
                            }`}
                          >
                            {log.level}
                          </span>
                        </td>

                        <td className="p-4 font-semibold text-white uppercase tracking-wider">
                          {log.source}
                        </td>

                        <td className="p-4 text-slate-400 max-w-lg truncate select-all">
                          {log.message}
                        </td>

                        <td className="p-4 text-slate-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}