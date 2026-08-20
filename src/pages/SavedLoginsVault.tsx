import React, { useState, useEffect } from 'react';
import { 
  KeyRound, Plus, Search, Eye, EyeOff, Copy, Check, ExternalLink, 
  Trash2, Edit, ShieldCheck, Database, FolderKey, Lock, Server, Mail, Globe, Briefcase, RefreshCw, AlertCircle, X
} from 'lucide-react';
import { SavedLogin } from '../types';
import { api } from '../services/api';

interface SavedLoginsVaultProps {
  userRole?: string;
}

export default function SavedLoginsVault({ userRole = 'admin' }: SavedLoginsVaultProps) {
  const [logins, setLogins] = useState<SavedLogin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Show password map: id -> boolean
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  // Copy state map: id-type -> boolean
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLogin, setEditingLogin] = useState<SavedLogin | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    emailOrUsername: '',
    password: '',
    websiteUrl: '',
    category: 'Work / Project' as SavedLogin['category'],
    notes: ''
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLogins();
  }, []);

  const fetchLogins = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSavedLogins();
      setLogins(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch saved logins database vault.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=';
    let result = '';
    for (let i = 0; i < 16; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, password: result }));
  };

  const handleOpenAddModal = () => {
    setEditingLogin(null);
    setFormData({
      title: '',
      emailOrUsername: '',
      password: '',
      websiteUrl: '',
      category: 'Work / Project',
      notes: ''
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (login: SavedLogin) => {
    setEditingLogin(login);
    setFormData({
      title: login.title,
      emailOrUsername: login.emailOrUsername,
      password: login.password,
      websiteUrl: login.websiteUrl || '',
      category: login.category,
      notes: login.notes || ''
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to remove '${title}' from your secure database vault?`)) {
      return;
    }
    try {
      await api.deleteSavedLogin(id);
      setLogins(prev => prev.filter(l => l.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete credential.');
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.emailOrUsername.trim() || !formData.password.trim()) {
      setFormError('Title, Email/Username, and Password are required fields.');
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      if (editingLogin) {
        const updated = await api.updateSavedLogin(editingLogin.id, formData);
        setLogins(prev => prev.map(l => l.id === editingLogin.id ? updated : l));
      } else {
        const created = await api.addSavedLogin(formData);
        setLogins(prev => [created, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Error saving to database.');
    } finally {
      setSaving(false);
    }
  };

  const categories = ['All', 'Platform Login', 'Email Account', 'Work / Project', 'Social & Banking', 'Server & API', 'Other'];

  const filteredLogins = logins.filter(login => {
    const matchesCategory = selectedCategory === 'All' || login.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchesQuery = 
      login.title.toLowerCase().includes(query) ||
      login.emailOrUsername.toLowerCase().includes(query) ||
      (login.websiteUrl && login.websiteUrl.toLowerCase().includes(query)) ||
      (login.notes && login.notes.toLowerCase().includes(query));
    return matchesCategory && matchesQuery;
  });

  const categoryIcons: Record<string, any> = {
    'Platform Login': ShieldCheck,
    'Email Account': Mail,
    'Work / Project': Briefcase,
    'Social & Banking': Globe,
    'Server & API': Server,
    'Other': KeyRound
  };

  if (userRole !== 'admin') {
    return (
      <div id="saved-logins-access-denied" className="p-8 sm:p-12 bg-[#101827] border border-red-500/30 rounded-2xl max-w-2xl mx-auto text-center space-y-6 my-12 relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto shadow-[0_0_20px_rgba(239,68,68,0.2)]">
          <Lock className="w-8 h-8 stroke-[2.5]" />
        </div>
        <div className="space-y-2">
          <span className="text-[10px] font-mono tracking-widest text-red-400 uppercase font-bold px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full">ADMIN PRIVILEGE REQUIRED</span>
          <h2 className="text-2xl font-display font-extrabold text-white">Administrator Database Vault</h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
            The Saved Logins & Database Vault is restricted strictly to platform administrators. User sign-in events and account login credentials are automatically saved into this secure database for administrative auditing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div id="saved-logins-page-root" className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-[#101827] border border-slate-800 rounded-xl p-5 sm:p-8 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyber-green/5 rounded-full blur-3xl -z-10" />
        
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-cyber-green" />
            <span className="text-[10px] font-mono tracking-widest text-cyber-green uppercase font-bold">ADMIN DATABASE VAULT — AUTO-CAPTURE ACTIVE</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
            Saved Logins & Database Vault
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Admin Central Vault: User login credentials and registrations are automatically recorded directly into this database. Admins can also add, edit, or manage server, work, and account credentials.
          </p>
        </div>

        <button
          id="btn-add-login-credential"
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 px-5 py-3 rounded-lg font-display font-bold text-xs tracking-wider transition-all duration-200 shadow-neon"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>SAVE NEW LOGIN</span>
        </button>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#101827] border border-slate-800 rounded-xl p-4 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cyber-green/10 border border-cyber-green/30 flex items-center justify-center text-cyber-green">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Total Logins</span>
            <span className="text-lg font-bold text-white font-mono">{logins.length}</span>
          </div>
        </div>

        <div className="bg-[#101827] border border-slate-800 rounded-xl p-4 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Email Logins</span>
            <span className="text-lg font-bold text-white font-mono">{logins.filter(l => l.category === 'Email Account').length}</span>
          </div>
        </div>

        <div className="bg-[#101827] border border-slate-800 rounded-xl p-4 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Work & Projects</span>
            <span className="text-lg font-bold text-white font-mono">{logins.filter(l => l.category === 'Work / Project').length}</span>
          </div>
        </div>

        <div className="bg-[#101827] border border-slate-800 rounded-xl p-4 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Server & API</span>
            <span className="text-lg font-bold text-white font-mono">{logins.filter(l => l.category === 'Server & API').length}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#101827] border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <input
              id="search-logins-input"
              type="text"
              placeholder="Search logins, emails, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyber-green rounded-lg py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyber-green/20"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-slate-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap shrink-0 border ${
                  selectedCategory === cat
                    ? 'bg-cyber-green/10 text-cyber-green border-cyber-green/40 font-bold'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Logins Database Cards Grid */}
      {loading ? (
        <div className="bg-[#101827] border border-slate-800 rounded-xl p-12 text-center flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 text-cyber-green animate-spin" />
          <span className="text-xs font-mono text-slate-400">Querying database vault records...</span>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
          <p className="text-xs text-red-300 font-mono">{error}</p>
          <button
            onClick={fetchLogins}
            className="px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-mono"
          >
            Retry Database
          </button>
        </div>
      ) : filteredLogins.length === 0 ? (
        <div className="bg-[#101827] border border-slate-800 rounded-xl p-12 text-center space-y-4">
          <FolderKey className="w-12 h-12 text-slate-600 mx-auto" />
          <div>
            <h3 className="text-base font-bold text-white">No Saved Logins Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              {searchQuery || selectedCategory !== 'All' 
                ? 'No login credentials match your current search or category filter.' 
                : 'Your database vault is currently empty. Click "SAVE NEW LOGIN" above to add your email IDs, passwords, and work credentials.'}
            </p>
          </div>
          {searchQuery || selectedCategory !== 'All' ? (
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono"
            >
              Reset Filters
            </button>
          ) : (
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 rounded-lg font-bold text-xs font-display shadow-neon"
            >
              Add First Saved Login
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLogins.map((login) => {
            const CatIcon = categoryIcons[login.category] || KeyRound;
            const isPasswordShown = !!showPasswords[login.id];
            const copiedEmail = copiedKey === `${login.id}-email`;
            const copiedPass = copiedKey === `${login.id}-pass`;

            return (
              <div
                key={login.id}
                className="bg-[#101827] border border-slate-800 hover:border-slate-700 rounded-xl p-5 flex flex-col justify-between space-y-4 transition-all duration-200 group relative shadow-lg"
              >
                {/* Top Title Bar */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyber-green shrink-0">
                      <CatIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate font-display">{login.title}</h3>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 inline-block mt-0.5">
                        {login.category}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => handleOpenEditModal(login)}
                      className="p-1.5 text-slate-400 hover:text-cyber-green hover:bg-slate-900 rounded-lg transition-colors"
                      title="Edit Login"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(login.id, login.title)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-900 rounded-lg transition-colors"
                      title="Delete Login"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Main Credential Fields */}
                <div className="space-y-2 bg-slate-950/60 p-3 rounded-lg border border-slate-900">
                  
                  {/* Email / Username field */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="min-w-0 flex-1 pr-2">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Email / Login ID</span>
                      <span className="text-slate-200 font-mono font-medium truncate block">{login.emailOrUsername}</span>
                    </div>
                    <button
                      onClick={() => handleCopy(login.emailOrUsername, `${login.id}-email`)}
                      className="p-1.5 text-slate-400 hover:text-cyber-green hover:bg-slate-900 rounded transition-colors shrink-0"
                      title="Copy Email"
                    >
                      {copiedEmail ? <Check className="w-3.5 h-3.5 text-cyber-green" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Password field */}
                  <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-900">
                    <div className="min-w-0 flex-1 pr-2">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Password</span>
                      <span className="text-cyber-green font-mono font-bold tracking-wider truncate block">
                        {isPasswordShown ? login.password : '••••••••••••'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        onClick={() => togglePasswordVisibility(login.id)}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded transition-colors"
                        title={isPasswordShown ? 'Hide Password' : 'Show Password'}
                      >
                        {isPasswordShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleCopy(login.password, `${login.id}-pass`)}
                        className="p-1.5 text-slate-400 hover:text-cyber-green hover:bg-slate-900 rounded transition-colors"
                        title="Copy Password"
                      >
                        {copiedPass ? <Check className="w-3.5 h-3.5 text-cyber-green" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                </div>

                {/* Notes or URL */}
                {(login.websiteUrl || login.notes) && (
                  <div className="space-y-1 text-xs">
                    {login.websiteUrl && (
                      <a
                        href={login.websiteUrl.startsWith('http') ? login.websiteUrl : `https://${login.websiteUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-blue-400 hover:text-blue-300 flex items-center space-x-1 truncate"
                      >
                        <Globe className="w-3 h-3 shrink-0" />
                        <span className="truncate">{login.websiteUrl}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      </a>
                    )}
                    {login.notes && (
                      <p className="text-[11px] text-slate-400 line-clamp-2 italic bg-slate-900/40 p-2 rounded border border-slate-900/80">
                        "{login.notes}"
                      </p>
                    )}
                  </div>
                )}

                {/* Footer Timestamp */}
                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[9px] font-mono text-slate-500">
                  <span>Updated: {new Date(login.updatedAt).toLocaleDateString()}</span>
                  <span className="text-emerald-400 flex items-center space-x-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Database Saved</span>
                  </span>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Modal for Adding / Editing Saved Logins */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#101827] border border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-cyber-green" />
                <h2 className="text-base font-bold text-white font-display">
                  {editingLogin ? 'Edit Saved Login' : 'Save New Login to Database'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs font-mono text-red-300 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">Title / Service Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Primary Gmail Account, Work Portal, AWS Admin"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyber-green rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">Email ID or Username *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., your.email@gmail.com"
                  value={formData.emailOrUsername}
                  onChange={(e) => setFormData({ ...formData, emailOrUsername: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyber-green rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Password *</label>
                  <button
                    type="button"
                    onClick={generateStrongPassword}
                    className="text-[10px] font-mono text-cyber-green hover:underline flex items-center space-x-1"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    <span>Auto Generate Strong</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Enter secure password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyber-green rounded-lg py-2 px-3 text-xs text-cyber-green font-mono font-bold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as SavedLogin['category'] })}
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyber-green rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Email Account">Email Account</option>
                    <option value="Work / Project">Work / Project</option>
                    <option value="Social & Banking">Social & Banking</option>
                    <option value="Server & API">Server & API</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">Website URL (Optional)</label>
                  <input
                    type="text"
                    placeholder="https://example.com"
                    value={formData.websiteUrl}
                    onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyber-green rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">Notes / Work Instructions (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Additional work notes, security hints, or project instructions..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyber-green rounded-lg py-2 px-3 text-xs text-white focus:outline-none resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 rounded-lg font-bold text-xs font-display shadow-neon disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingLogin ? 'Update Record' : 'Save to Database Vault'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
