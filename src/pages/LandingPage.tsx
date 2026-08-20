import React from 'react';
import { Shield, ShieldAlert, Globe, Mail, Lock, FileCode, MessageSquareCode, ArrowRight, Play, Eye, Users, Zap, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLoginClick: () => void;
}

export default function LandingPage({ onGetStarted, onLoginClick }: LandingPageProps) {
  const features = [
    {
      id: 'url',
      title: 'AI URL Scanner',
      desc: 'Detect fraudulent redirects, malicious domains, typosquatting brand replicas, and blacklisted phishing links in real-time.',
      icon: Globe,
      color: 'text-cyber-green bg-cyber-green/5'
    },
    {
      id: 'email',
      title: 'Email Checker',
      desc: 'Inspect emails for credential harvesting lures, coercive urgency language, hidden links, and sender spoofing indicators.',
      icon: Mail,
      color: 'text-blue-400 bg-blue-400/5'
    },
    {
      id: 'password',
      title: 'Password Auditor',
      desc: 'Real-time entropy analyzer checking estimated brute-force crack times, length, case, and complex dictionary keywords.',
      icon: Lock,
      color: 'text-purple-400 bg-purple-400/5'
    },
    {
      id: 'malware',
      title: 'Malware Detector',
      desc: 'Inspect raw file metadata, binary hashes, macros, and auto-open actions for files like PDFs, EXE, ZIPs and DOCX.',
      icon: FileCode,
      color: 'text-red-400 bg-red-400/5'
    },
    {
      id: 'ai',
      title: 'NANO AI Assistant',
      desc: 'An interactive conversation chatbot giving structured enterprise security consultation and digital defense controls advice.',
      icon: MessageSquareCode,
      color: 'text-amber-400 bg-amber-400/5'
    }
  ];

  return (
    <div id="landing-page-root" className="min-h-screen bg-cyber-dark text-slate-100 flex flex-col font-sans relative overflow-hidden">
      
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35" />

      {/* Landing Navbar */}
      <nav className="h-20 max-w-7xl mx-auto w-full flex items-center justify-between px-6 md:px-12 z-10 border-b border-slate-900 bg-cyber-dark/80 backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <div className="bg-cyber-green/10 p-2 rounded-lg border border-cyber-green/30">
            <Shield className="w-6 h-6 text-cyber-green text-glow" />
          </div>
          <span className="font-display font-bold text-2xl tracking-wider text-white">Secur<span className="text-cyber-green text-glow">AI</span></span>
        </div>

        <div className="hidden md:flex items-center space-x-8 text-sm font-display text-slate-300">
          <a href="#features" className="hover:text-cyber-green transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-cyber-green transition-colors">How It Works</a>
          <a href="#about" className="hover:text-cyber-green transition-colors">Enterprise</a>
        </div>

        <div className="flex items-center space-x-4">
          <button
            id="landing-login-btn"
            onClick={onLoginClick}
            className="text-slate-300 hover:text-white font-display text-sm font-medium px-4 py-2 transition-colors"
          >
            Sign In
          </button>
          <button
            id="landing-signup-btn"
            onClick={onGetStarted}
            className="bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 font-display font-bold text-sm px-5 py-2.5 rounded-lg transition-colors shadow-neon"
          >
            Get Started Free
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto w-full px-6 md:px-12 pt-16 pb-24 md:py-32 flex flex-col lg:flex-row items-center gap-16 z-10">
        {/* Left copy */}
        <div className="flex-1 text-center lg:text-left space-y-8 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-cyber-green/10 border border-cyber-green/20 px-3 py-1 rounded-full text-xs font-mono text-cyber-green">
            <Zap className="w-3.5 h-3.5 animate-pulse" />
            <span className="font-bold uppercase tracking-wider">SecurAI Threat Defense Core Active</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl text-white leading-tight tracking-tight">
            AI POWERED <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-green via-teal-300 to-emerald-400 text-glow">
              CYBER THREAT
            </span> <br />
            DETECTION
          </h1>

          <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-xl">
            Protect yourself from phishing attacks, malicious websites, malware payloads, suspicious PDFs, and password vulnerabilities using advanced Artificial Intelligence and machine learning models.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
            <button
              id="hero-get-started-btn"
              onClick={onGetStarted}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 font-display font-bold text-base px-8 py-4 rounded-xl transition-all duration-200 transform hover:-translate-y-0.5 shadow-neon-lg"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
            <button
              id="hero-watch-demo-btn"
              onClick={onLoginClick}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-slate-900 border border-slate-800 hover:border-cyber-green/40 hover:bg-slate-800/60 font-display font-semibold text-base text-slate-300 hover:text-white px-8 py-4 rounded-xl transition-all duration-200"
            >
              <Play className="w-4.5 h-4.5 text-cyber-green" />
              <span>Watch Live Demo</span>
            </button>
          </div>

          {/* Social Proof metrics */}
          <div className="flex items-center justify-center lg:justify-start space-x-6 pt-6 border-t border-slate-900">
            <div className="flex -space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-cyber-dark flex items-center justify-center text-[10px] font-bold text-cyber-green font-mono">JD</div>
              <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-cyber-dark flex items-center justify-center text-[10px] font-bold text-sky-400 font-mono">AL</div>
              <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-cyber-dark flex items-center justify-center text-[10px] font-bold text-amber-400 font-mono">SOC</div>
            </div>
            <div className="text-left font-mono text-xs text-slate-500">
              <span className="text-white font-bold block text-sm">Trusted by 1000+ Users</span>
              Enterprise SecOps & Sandbox Environments
            </div>
          </div>
        </div>

        {/* Right Illustration: Neon Cyber Shield Vector structure */}
        <div className="flex-1 w-full max-w-lg lg:max-w-none flex items-center justify-center relative">
          <div className="absolute w-72 h-72 bg-cyber-green/10 rounded-full blur-3xl" />
          <div className="relative bg-slate-950/65 border border-cyber-green/20 rounded-2xl p-8 shadow-neon-lg w-full max-w-md backdrop-blur-md flex flex-col items-center justify-center border-t-cyber-green/40">
            {/* Cybersecurity Radar/Scan graphics */}
            <div className="w-48 h-48 rounded-full border border-cyber-border/30 flex items-center justify-center radar-sweep">
              <div className="w-36 h-36 rounded-full border-2 border-dashed border-cyber-green/20 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-cyber-green/5 border border-cyber-green/40 flex items-center justify-center shadow-neon">
                  <Shield className="w-12 h-12 text-cyber-green text-glow animate-pulse" />
                </div>
              </div>
            </div>
            
            {/* Dummy threat panel */}
            <div className="w-full bg-slate-900/80 rounded-xl p-4 mt-8 border border-slate-800 space-y-2.5 font-mono text-[10px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>INTEL_DEAMON:</span>
                <span className="text-cyber-green text-glow font-bold">ONLINE</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>ML_CLASSIFIER:</span>
                <span className="text-cyber-green text-glow">PHISHING_ACTIVE</span>
              </div>
              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <div className="w-4/5 h-full bg-cyber-green shadow-neon" />
              </div>
              <span className="text-slate-500 text-center block pt-1">SYS_DEATH_LOGS: SECURE (0x0F)</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE GRID SECTION */}
      <section id="features" className="max-w-7xl mx-auto w-full px-6 md:px-12 py-24 border-t border-slate-900 relative z-10 bg-slate-950/20">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-cyber-green uppercase">Comprehensive Threat Suite</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            Next-Gen Cybersecurity Modules
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            SecurAI deploys targeted Artificial Intelligence and localized signature scanners to map, audit, and analyze vulnerabilities before compromise can occur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                id={`feature-card-${feat.id}`}
                key={feat.id}
                className="bg-cyber-card/90 border border-cyber-border rounded-xl p-6 hover:-translate-y-1 transition-all duration-200 group flex flex-col text-left hover:border-cyber-green/45 shadow-neon hover:shadow-neon-lg cursor-pointer"
                onClick={onGetStarted}
              >
                <div className={`p-3.5 rounded-xl border border-slate-800 w-fit mb-6 ${feat.color}`}>
                  <Icon className="w-6 h-6 text-glow" />
                </div>
                <h3 className="font-display font-bold text-lg text-white mb-3 group-hover:text-cyber-green transition-colors">{feat.title}</h3>
                <p className="text-xs text-slate-400 font-mono leading-relaxed flex-1">{feat.desc}</p>
                <div className="mt-6 flex items-center space-x-2 text-xs font-mono text-cyber-green font-bold group-hover:translate-x-1.5 transition-transform">
                  <span>Activate Detector</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="max-w-7xl mx-auto w-full px-6 md:px-12 py-24 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-cyber-green uppercase">Security Workflow</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            How Threat Identification Operates
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left font-mono text-xs">
          <div className="relative bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-4">
            <span className="text-4xl font-extrabold text-cyber-green text-glow opacity-30 font-display">01</span>
            <h4 className="text-sm font-display font-bold text-white tracking-wide">Input Threat Factor</h4>
            <p className="text-slate-400 leading-relaxed">
              Paste suspicious URLs, raw phishing email scripts, test credentials, or upload macro-embedded PDFs into our modular interface.
            </p>
          </div>

          <div className="relative bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-4">
            <span className="text-4xl font-extrabold text-cyber-green text-glow opacity-30 font-display">02</span>
            <h4 className="text-sm font-display font-bold text-white tracking-wide">AI Engine Inspection</h4>
            <p className="text-slate-400 leading-relaxed">
              Our backend Express controller passes metadata and headers to Gemini models and signature directories to extract risk indicators.
            </p>
          </div>

          <div className="relative bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-4">
            <span className="text-4xl font-extrabold text-cyber-green text-glow opacity-30 font-display">03</span>
            <h4 className="text-sm font-display font-bold text-white tracking-wide">Render Forensic Logs</h4>
            <p className="text-slate-400 leading-relaxed">
              Receive comprehensive safety grades, SSL audits, brute-force timelines, risk ratings, and downloadable security reports.
            </p>
          </div>
        </div>
      </section>



      {/* Footer footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/60 py-12 px-6 md:px-12 text-center text-slate-600 font-mono text-xs z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2 text-slate-400">
            <Shield className="w-4 h-4 text-cyber-green text-glow" />
            <span className="font-display font-bold">SecurAI Threat Intelligence</span>
          </div>
          <div>
            &copy; 2026 SecurAI Inc. All military and enterprise cybersecurity grades applied.
          </div>
          <div className="flex space-x-4">
            <a href="#terms" className="hover:text-slate-400">Terms of Service</a>
            <a href="#privacy" className="hover:text-slate-400">Security Charter</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
