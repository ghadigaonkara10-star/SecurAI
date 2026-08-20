export type Role = 'user' | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
  organization?: string;
  securityScore: number; // 0 to 100
  createdAt: string;
  avatar?: string;
}

export type ScanType = 'url' | 'email' | 'password' | 'malware' | 'pdf' | 'image';
export type ScanStatus = 'Safe' | 'Suspicious' | 'Dangerous' | 'Strong' | 'Weak' | 'Medium';

export interface Scan {
  id: string;
  userId: string;
  type: ScanType;
  target: string; // The URL, Email text, Password, or File name scanned
  status: ScanStatus;
  riskScore: number; // 0 to 100
  confidenceScore: number; // 0 to 100 (for AI prediction)
  createdAt: string;
  details: any; // Type-specific scan result details
}

export interface AiImageScanDetails {
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  verdict: 'AI Generated' | 'Likely AI' | 'Synthetic / Manipulated' | 'Authentic / Human Created' | 'Uncertain';
  aiProbability: number; // 0 to 100
  detectedGenerator?: string; // e.g., Midjourney v6, DALL-E 3, Stable Diffusion, Deepfake Face Swap, Human Camera
  imageDimensions?: string;
  fileSize?: string;
  mimeType?: string;
  hasExifData: boolean;
  exifCameraModel?: string;
  artifactsFound: {
    category: 'Anatomy' | 'Lighting' | 'Texture & Noise' | 'Metadata & Compression' | 'Background';
    description: string;
    severity: 'Low' | 'Medium' | 'High';
  }[];
  inspectionZones: {
    title: string;
    status: 'Pass' | 'Flagged' | 'Warning';
    details: string;
  }[];
  synthIdDetected: boolean;
  recommendations: string[];
}

export interface UrlScanDetails {
  sslValid: boolean;
  https: boolean;
  domainAge: string;
  blacklisted: boolean;
  suspiciousKeywords: string[];
  maliciousScripts: boolean;
  redirectsCount: number;
}

export interface EmailScanDetails {
  urgentLanguage: boolean;
  fakeLinksCount: number;
  grammarIssuesCount: number;
  senderReputation: 'Good' | 'Neutral' | 'Poor';
  spoofedDomain: boolean;
  highlightedWords: string[];
  reasons: string[];
}

export interface PasswordScanDetails {
  length: number;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumbers: boolean;
  hasSpecial: boolean;
  estimatedCrackTime: string;
  suggestions: string[];
  score: number; // 0 to 100
}

export interface MalwareScanDetails {
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  fileHash: string;
  fileSize: string;
  mimeType: string;
  suspiciousScriptsCount: number;
  macrosFound: boolean;
  embeddedJs: boolean;
  signaturesMatched: string[];
  recommendation: string;
}

export interface PdfScanDetails {
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  fileHash: string;
  fileSize: string;
  javascriptCount: number;
  autoActionsFound: boolean;
  embeddedFilesCount: number;
  hiddenUrls: string[];
  riskScore: number;
  recommendation: string;
}

export interface Article {
  id: string;
  title: string;
  category: 'Phishing' | 'Malware' | 'Password Security' | 'Social Engineering' | 'Data Privacy' | 'Ransomware';
  description: string;
  content: string;
  image: string;
  readTime: string;
  trending: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  userId: string;
  username: string;
  details: string;
  createdAt: string;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  source: string;
  createdAt: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  messages: Message[];
  updatedAt: string;
}

export interface SavedLogin {
  id: string;
  userId: string;
  title: string;
  emailOrUsername: string;
  password: string;
  websiteUrl?: string;
  category: 'Platform Login' | 'Email Account' | 'Work / Project' | 'Social & Banking' | 'Server & API' | 'Other';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ThreatStats {
  totalScans: number;
  threatsDetected: number;
  safeScans: number;
  successRate: number;
  weeklyScans: { day: string; scans: number; threats: number }[];
  monthlyScans: { month: string; scans: number; threats: number }[];
}
