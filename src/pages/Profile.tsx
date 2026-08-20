import React, { useState } from 'react';
import { User, Shield, KeySquare, Lock, Building, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { User as UserType } from '../types';

interface ProfileProps {
  user: UserType;
  onProfileUpdated: (updatedUser: UserType) => void;
}

export default function Profile({ user, onProfileUpdated }: ProfileProps) {
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [organization, setOrganization] = useState(user.organization || '');
  const [newPassword, setNewPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim().toLowerCase().endsWith('@gmail.com')) {
      setError('Only @gmail.com email addresses are allowed.');
      return;
    }

    setLoading(true);

    try {
      const data = await api.updateProfile(username, email.trim(), organization, newPassword || undefined);
      setSuccess('Profile configurations successfully committed to secure directories.');
      onProfileUpdated(data.user);
      setNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Profile updates failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="profile-view-root" className="space-y-6 max-w-2xl mx-auto text-left animate-in fade-in duration-200">
      
      {/* Intro info box */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex items-center space-x-4">
        <div className="w-12 h-12 rounded-full border border-cyber-green/30 bg-cyber-dark flex items-center justify-center font-mono font-bold text-base text-cyber-green text-glow shadow-neon">
          {user.username.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <h3 className="font-display font-bold text-lg text-white">Encryption & Profile Settings</h3>
          <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">NODE AUDIT ALIAS: {user.username.toUpperCase()}</span>
        </div>
      </div>

      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon space-y-6">
        
        {success && (
          <div className="p-4 bg-cyber-green/10 border border-cyber-green/30 rounded-lg flex items-start space-x-3 text-cyber-green font-mono text-xs">
            <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p className="leading-relaxed">{success}</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start space-x-3 text-red-400 font-mono text-xs">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        <form onSubmit={handleUpdateSubmit} className="space-y-5 text-xs font-mono">
          <div className="space-y-2">
            <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Node Identifier Name</label>
            <div className="relative">
              <input
                id="profile-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Alias"
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-cyber-green/20"
              />
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Primary Gmail Email</label>
              <span className="text-[9px] font-mono text-cyber-green font-semibold">@gmail.com required</span>
            </div>
            <div className="relative">
              <input
                id="profile-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@gmail.com"
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-cyber-green/20"
              />
              <KeySquare className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Corporate Organization</label>
            <div className="relative">
              <input
                id="profile-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Enterprise name"
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-cyber-green/20"
              />
              <Building className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800/60">
            <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Rekey Password Credentials (Optional)</label>
            <div className="relative">
              <input
                id="profile-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-cyber-green/20"
              />
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button
            id="profile-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-sm tracking-wider transition-colors shadow-neon disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin inline-block mr-2" />
                <span>SAVING CONFIGURATIONS...</span>
              </>
            ) : (
              <span>Commit Settings Override</span>
            )}
          </button>
        </form>

      </div>

    </div>
  );
}
