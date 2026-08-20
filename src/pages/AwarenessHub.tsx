import React, { useState, useEffect } from 'react';
import {
  Clock,
  Play,
  CheckCircle2,
  AlertCircle,
  Eye,
  Plus,
  ArrowLeft,
  Loader2,
  Trash2,
} from 'lucide-react';
import { Article, Role } from '../types';
import { api } from '../services/api';

interface AwarenessHubProps {
  userRole: Role;
}

export default function AwarenessHub({ userRole }: AwarenessHubProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Publish Form State
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('Phishing');
  const [readTime, setReadTime] = useState('4 min read');

  const loadArticles = async () => {
    try {
      const data = await api.getArticles();
      setArticles(data);
    } catch (e) {
      console.error('Failed to load education articles.', e);
      setError('Failed to load education articles.');
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !summary || !content) {
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const categoryMap: Record<
        string,
        | 'Phishing'
        | 'Malware'
        | 'Password Security'
        | 'Social Engineering'
        | 'Data Privacy'
        | 'Ransomware'
      > = {
        Phishing: 'Phishing',
        Network: 'Social Engineering',
        Credentials: 'Password Security',
        Malware: 'Malware',
        'System Audit': 'Data Privacy',
      };

      await api.createArticle({
        title,
        category: categoryMap[tag] || 'Phishing',
        description: summary,
        content,
        image:
          'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=60',
        readTime,
        trending: false,
      });

      setTitle('');
      setSummary('');
      setContent('');
      setTag('Phishing');
      setReadTime('4 min read');
      setShowPublishForm(false);

      await loadArticles();
    } catch (err: any) {
      setError(
        err?.message || 'Could not publish new cybersecurity bulletin.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteArticle = async (
    id: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();

    if (
      !window.confirm(
        'Delete this education bulletin permanently?'
      )
    ) {
      return;
    }

    try {
      await api.deleteArticle(id);

      if (selectedArticleId === id) {
        setSelectedArticleId(null);
      }

      await loadArticles();
    } catch (err) {
      console.error('Failed to delete article:', err);
      setError('Could not delete the article.');
    }
  };

  const selectedArticle = articles.find(
    (article) => article.id === selectedArticleId
  );

  /*
   * Your Article interface does not currently define "views".
   * The backend may still return it at runtime, so this helper
   * safely reads it when available and otherwise returns 0.
   */
  const getArticleViews = (article: Article): number => {
    if (
      'views' in article &&
      typeof article.views === 'number'
    ) {
      return article.views;
    }

    return 0;
  };

  return (
    <div
      id="awareness-hub-root"
      className="space-y-6 text-left animate-in fade-in duration-200"
    >
      {/* Detail Article View */}
      {selectedArticle ? (
        <div
          id="article-detail-view"
          className="bg-cyber-card border border-cyber-border rounded-xl p-8 shadow-neon space-y-6 max-w-3xl mx-auto"
        >
          <button
            id="article-back-to-hub"
            onClick={() => setSelectedArticleId(null)}
            className="text-xs font-mono text-slate-500 hover:text-cyber-green transition-colors flex items-center space-x-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>RETURN TO HUB INDEX</span>
          </button>

          <div className="space-y-3">
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="bg-cyber-green/10 text-cyber-green border border-cyber-green/20 px-2 py-0.5 rounded uppercase">
                {selectedArticle.category}
              </span>

              <span className="text-slate-500 flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{selectedArticle.readTime}</span>
              </span>

              <span className="text-slate-500 flex items-center space-x-1">
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {getArticleViews(selectedArticle)} Views
                </span>
              </span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-wide leading-tight">
              {selectedArticle.title}
            </h2>

            <p className="text-sm text-slate-400 font-mono italic">
              {selectedArticle.description}
            </p>
          </div>

          <div className="border-t border-slate-800/60 pt-6 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap space-y-4">
            {selectedArticle.content}
          </div>
        </div>
      ) : showPublishForm ? (
        /* Publish Form */
        <div
          id="article-publish-form-card"
          className="bg-cyber-card border border-cyber-border rounded-xl p-8 shadow-neon space-y-6 max-w-2xl mx-auto"
        >
          <button
            id="publish-cancel-btn"
            onClick={() => setShowPublishForm(false)}
            className="text-xs font-mono text-slate-500 hover:text-white transition-colors flex items-center space-x-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>

          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-white">
              Publish Cybersecurity Bulletin
            </h3>

            <span className="text-[10px] text-slate-500 font-mono block uppercase">
              Publishing node authorization active
            </span>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-xs font-mono text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <form
            onSubmit={handlePublishSubmit}
            className="space-y-5 text-xs font-mono"
          >
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Bulletin Title
              </label>

              <input
                id="publish-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Identifying DNS Spoofing Signatures"
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green py-2.5 px-3.5 rounded-lg text-white placeholder-slate-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  Section Tag
                </label>

                <select
                  id="publish-tag"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green py-2.5 px-3 rounded-lg text-slate-300 focus:outline-none"
                >
                  <option value="Phishing">Phishing</option>
                  <option value="Network">Network</option>
                  <option value="Credentials">Credentials</option>
                  <option value="Malware">Malware</option>
                  <option value="System Audit">
                    System Audit
                  </option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  Read Timeline
                </label>

                <input
                  id="publish-read-time"
                  type="text"
                  required
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="e.g., 5 min read"
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green py-2.5 px-3 rounded-lg text-white placeholder-slate-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Executive Summary
              </label>

              <input
                id="publish-summary"
                type="text"
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="A summary of the core threat vectors parsed..."
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green py-2.5 px-3.5 rounded-lg text-white placeholder-slate-600 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Full Content Body
              </label>

              <textarea
                id="publish-content"
                required
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write full article body text..."
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyber-green p-3.5 rounded-lg text-white placeholder-slate-600 focus:outline-none resize-y"
              />
            </div>

            <button
              id="publish-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-sm transition-colors shadow-neon disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  COMMITTING ARTICLE...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  PUBLISH EDUCATION ARTICLE
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* Main Articles List */
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-neon flex items-center justify-between">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="font-display font-extrabold text-xl text-white">
                Cybersecurity Awareness Education Hub
              </h2>

              <p className="text-xs text-slate-400 font-mono leading-relaxed">
                Harden your human firewalls. Browse our digital defense
                reports, read active mitigation procedures, and learn how
                hackers bypass modern security frameworks.
              </p>
            </div>

            {userRole === 'admin' && (
              <button
                id="hub-publish-article-btn"
                onClick={() => setShowPublishForm(true)}
                className="bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 font-display font-bold text-xs px-4 py-2.5 rounded-lg flex items-center space-x-1.5 transition-colors shadow-neon cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Bulletin</span>
              </button>
            )}
          </div>

          {/* Articles List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((art) => (
              <div
                id={`article-card-${art.id}`}
                key={art.id}
                onClick={() => setSelectedArticleId(art.id)}
                className="bg-cyber-card/85 border border-cyber-border hover:border-cyber-green/45 rounded-xl p-6 transition-all duration-200 hover:-translate-y-1 shadow-neon flex flex-col justify-between text-left cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="bg-cyber-green/10 text-cyber-green border border-cyber-green/15 px-2 py-0.5 rounded uppercase font-bold">
                      {art.category}
                    </span>

                    <span className="text-slate-500 flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{art.readTime}</span>
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-white group-hover:text-cyber-green transition-colors leading-snug">
                    {art.title}
                  </h3>

                  <p className="text-xs text-slate-400 font-mono leading-relaxed line-clamp-3">
                    {art.description}
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-800/50 mt-6 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-500 flex items-center space-x-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{getArticleViews(art)} views</span>
                  </span>

                  <div className="flex items-center space-x-3">
                    {userRole === 'admin' && (
                      <button
                        onClick={(e) =>
                          handleDeleteArticle(art.id, e)
                        }
                        className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                        title="Delete article"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <span className="text-cyber-green font-bold group-hover:translate-x-1 transition-transform inline-flex items-center space-x-1">
                      <span>Read Bulletin</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {articles.length === 0 && (
            <div className="bg-cyber-card border border-cyber-border rounded-xl p-10 text-center">
              <div className="flex justify-center mb-3">
                <Play className="w-8 h-8 text-slate-600" />
              </div>

              <p className="text-sm text-slate-500 font-mono">
                No cybersecurity awareness bulletins available.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}