import React from 'react';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

interface ThreatScoreRingProps {
  score: number; // 0 to 100
}

export default function ThreatScoreRing({ score }: ThreatScoreRingProps) {
  // SVG Calculations for progress ring
  const radius = 60;
  const strokeWidth = 8;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Color mapping based on security health level
  let strokeColor = '#00FF99'; // Cyber Green
  let textColor = 'text-cyber-green';
  let glowColor = 'rgba(0, 255, 153, 0.4)';
  let rating = 'EXCELLENT';
  let recommendation = 'Your core controls are highly hardened. Continue scanning external sources.';
  let Icon = ShieldCheck;

  if (score < 50) {
    strokeColor = '#EF4444'; // Red
    textColor = 'text-red-500';
    glowColor = 'rgba(239, 68, 68, 0.4)';
    rating = 'CRITICAL RISK';
    recommendation = 'Major exposures located. Audit suspicious passwords, URLs, or file history logs urgently.';
    Icon = ShieldAlert;
  } else if (score < 85) {
    strokeColor = '#F59E0B'; // Amber/Yellow
    textColor = 'text-amber-500';
    glowColor = 'rgba(245, 158, 11, 0.4)';
    rating = 'WARNING';
    recommendation = 'Moderate vulnerability exposures. Run passive email and password strength checkers to harden.';
    Icon = Shield;
  }

  return (
    <div id="threat-score-ring-card" className="bg-[#101827] rounded-xl border border-slate-800 p-6 shadow-neon flex items-center space-x-6">
      {/* Dynamic SVG Ring */}
      <div className="relative flex items-center justify-center">
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90"
        >
          {/* Back Ring Track */}
          <circle
            stroke="#1e293b"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Neon Glow Circle Filter definition */}
          <defs>
            <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Main Progress Ring */}
          <circle
            stroke={strokeColor}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.8s ease-in-out' }}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            strokeLinecap="round"
            filter="url(#neon-glow)"
          />
        </svg>
        {/* Core Inside Percentage */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-3xl font-display font-bold text-white tracking-tight text-glow`}>
            {score}%
          </span>
          <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase">Health</span>
        </div>
      </div>

      {/* Info labels */}
      <div className="flex-1 text-left">
        <div className="flex items-center space-x-2">
          <Icon className={`w-4 h-4 ${textColor}`} />
          <span className={`text-xs font-mono font-bold tracking-widest uppercase ${textColor}`}>
            {rating}
          </span>
        </div>
        <h3 className="font-display font-bold text-xl text-white tracking-wide mt-1.5">
          Your Security Score
        </h3>
        <p className="text-xs text-slate-400 font-mono mt-2 leading-relaxed">
          {recommendation}
        </p>
      </div>
    </div>
  );
}
