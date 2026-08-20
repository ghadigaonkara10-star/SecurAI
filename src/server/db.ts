import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Scan, Article, Notification, AuditLog, SystemLog, ChatSession, ThreatStats, SavedLogin } from '../types';

const DB_FILE = path.join(process.cwd(), 'src', 'server', 'database.json');

// Ensure database directory exists
const dbDir = path.dirname(DB_FILE);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

interface DBStructure {
  users: User[];
  passwords: Record<string, string>; // userId -> hashed_password
  scans: Scan[];
  articles: Article[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  systemLogs: SystemLog[];
  chats: ChatSession[];
  savedLogins?: SavedLogin[];
}

const DEFAULT_ARTICLES: Article[] = [
  {
    id: 'art-1',
    title: 'How to Identify and Prevent Phishing Emails',
    category: 'Phishing',
    description: 'Learn the key elements of phishing campaigns, how attackers deceive users, and actionable defense mechanisms.',
    content: `## The Modern Phishing Landscape
Phishing remains the primary vector for initial enterprise access. Attackers leverage psychological triggers—such as urgency, fear, authority, and greed—to bypass conventional user training.

### Key Red Flags of a Phishing Email
1. **Spoofed Sender Addresses:** Always inspect the actual email header (e.g., \`sender@secur-pay-alerts.com\` instead of \`alert@paypal.com\`).
2. **Urgent and Coercive Language:** Phrases like "Immediate Action Required" or "Your account will be suspended within 24 hours" are designed to induce panic.
3. **Generic Greetings:** Authentic service providers typically address you by your full, registered name rather than "Dear Customer".
4. **Suspicious Embedded Hyperlinks:** Hover over links before clicking to inspect the destination domain. Watch out for typosquatting (e.g., \`micros0ft.com\`).
5. **Unsolicited Attachments:** Files labeled as "Invoice_3940.pdf.exe" or macros-enabled Word documents (\`.docm\`) often contain payloads.

### Standard Defense Controls
- **Enable Multi-Factor Authentication (MFA):** Multi-factor authentication mitigates credential theft risks by 99%.
- **Verify Out-of-Band:** If you receive an unexpected request for financial operations, verify through a secondary, authenticated communication channel.
- **Utilize Report Phishing Add-ins:** Flag suspicious items to your organization's Security Operations Center (SOC) immediately.`,
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=60',
    readTime: '5 min read',
    trending: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'art-2',
    title: 'Anatomy of Ransomware: Delivery and Mitigation',
    category: 'Ransomware',
    description: 'An in-depth analysis of ransomware campaigns, from initial access vectors to domain-wide locking and file recovery.',
    content: `## Understanding Ransomware Tactics
Ransomware is malicious software designed to deny a user or organization access to files on their computer or network. Cybercriminals encrypt files and demand a ransom payment for the decryption key.

### Common Infection Vectors
- **Phishing Campaigns:** Compromised email links and attachments.
- **Remote Desktop Protocol (RDP) Vulnerabilities:** Exposed, weak-credential, or unpatched remote servers.
- **Software Exploits:** Unpatched operating system or application vulnerabilities.

### Mitigation Framework
1. **Robust Backups:** Implement the 3-2-1 backup strategy: 3 copies of data, across 2 different media, with 1 copy stored securely offsite and offline.
2. **Network Segmentation:** Divide the network into subnets to prevent lateral movement of malware.
3. **Least Privilege Principle:** Limit user account privileges to only the resources strictly required for their role.`,
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=60',
    readTime: '7 min read',
    trending: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'art-3',
    title: 'Password Security & Credential Hygiene Practices',
    category: 'Password Security',
    description: 'Discover how to craft bulletproof passwords and establish a secure, modern credential lifestyle.',
    content: `## Credential Safety Best Practices
Passwords are the front door to your digital identity. Poor credential hygiene makes it exceptionally easy for hackers to compromise your personal and organizational accounts.

### Elements of a Strong Password
- **Length over Complexity:** A 16-character passphrase (e.g., \`correct-horse-battery-staple\`) is exponentially harder to crack via brute force than an 8-character password with random symbols.
- **No Shared Credentials:** Never reuse a password across multiple platforms. If one service suffers a breach, all your accounts are vulnerable.
- **Avoid Dictionary Words:** Do not include personal names, birthdates, or common dictionary terms.

### Modern Password Ecosystems
- **Password Managers:** Use encrypted vaults (like Bitwarden or 1Password) to generate, store, and auto-fill highly complex, unique passwords.
- **Passkeys:** Adopt passwordless authentication using FIDO2 cryptographic standards for a highly secure, phishing-resistant alternative.`,
    image: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&auto=format&fit=crop&q=60',
    readTime: '4 min read',
    trending: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'art-4',
    title: 'Mitigating Social Engineering and Impersonation',
    category: 'Social Engineering',
    description: 'Techniques used by malicious actors to manipulate employees into disclosing sensitive data.',
    content: `## The Human Operating System Exploit
Social engineering involves manipulating individuals into performing actions or divesting confidential information. Rather than hacking software, these attackers hack human psychology.

### Tactics to Watch For
- **Pretexting:** Creating an elaborated scenario (pretext) to steal personal information (e.g., pretending to be an IT admin verifying credentials).
- **Baiting:** Offering a promise of a free good or file (e.g., a physical USB drive left on an office desk labeled "Executive Salaries").
- **Tailgating:** Following authorized personnel into a physically restricted building space.

### Building Resilience
- **Culture of Skepticism:** Foster an environment where employees feel secure questioning unusual or sudden requests, regardless of who they claim to be.
- **Verification Policies:** Require physical or visual identification for access to secure workspaces or data portals.`,
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60',
    readTime: '6 min read',
    trending: false,
    createdAt: new Date().toISOString()
  }
];

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

class Database {
  private data: DBStructure;

  constructor() {
    this.data = this.load();
  }

  private load(): DBStructure {
    if (fs.existsSync(DB_FILE)) {
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed: DBStructure = JSON.parse(fileContent);
        // Ensure all registered users have @gmail.com emails
        let modified = false;
        if (parsed.users && Array.isArray(parsed.users)) {
          parsed.users = parsed.users.map((u) => {
            if (!u.email || !u.email.toLowerCase().endsWith('@gmail.com')) {
              modified = true;
              const username = u.username.toLowerCase().replace(/[^a-z0-9]/g, '');
              const newEmail = u.email && u.email.includes('@')
                ? u.email.split('@')[0] + '@gmail.com'
                : `${username || 'user'}@gmail.com`;
              return { ...u, email: newEmail };
            }
            return u;
          });
        }
        if (!parsed.savedLogins) {
          parsed.savedLogins = [];
          modified = true;
        }
        if (modified) {
          try {
            fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
          } catch (err) {
            console.error('Failed to update converted gmail users in DB_FILE:', err);
          }
        }
        return parsed;
      } catch (e) {
        console.error('Error parsing database.json, resetting database.', e);
      }
    }

    const initialDb: DBStructure = {
      users: [],
      passwords: {},
      scans: [],
      articles: DEFAULT_ARTICLES,
      notifications: [],
      auditLogs: [],
      systemLogs: [],
      chats: [],
      savedLogins: []
    };

    // Seed default admin and user
    const adminId = 'u-admin';
    const userId = 'u-abhishek';

    const defaultAdmin: User = {
      id: adminId,
      username: 'admin',
      email: 'admin@gmail.com',
      role: 'admin',
      organization: 'SecurAI Enterprise',
      securityScore: 98,
      createdAt: new Date().toISOString(),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    };

    const defaultUser: User = {
      id: userId,
      username: 'Abhishek',
      email: 'user@gmail.com',
      role: 'user',
      organization: 'Personal Sandbox',
      securityScore: 82,
      createdAt: new Date().toISOString(),
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    };

    initialDb.users.push(defaultAdmin, defaultUser);
    initialDb.passwords[adminId] = hashPassword('admin123');
    initialDb.passwords[userId] = hashPassword('password123');

    // Seed sample scan history
    initialDb.scans = [
      {
        id: 'scan-1',
        userId: userId,
        type: 'url',
        target: 'https://example.com',
        status: 'Safe',
        riskScore: 15,
        confidenceScore: 95,
        createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
        details: {
          sslValid: true,
          https: true,
          domainAge: '2 Years, 5 Months',
          blacklisted: false,
          suspiciousKeywords: [],
          maliciousScripts: false,
          redirectsCount: 0
        }
      },
      {
        id: 'scan-2',
        userId: userId,
        type: 'email',
        target: 'Suspicious Bank Account Closure Alert',
        status: 'Suspicious',
        riskScore: 68,
        confidenceScore: 89,
        createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
        details: {
          urgentLanguage: true,
          fakeLinksCount: 2,
          grammarIssuesCount: 3,
          senderReputation: 'Poor',
          spoofedDomain: true,
          highlightedWords: ['suspended', 'urgently', 'click here'],
          reasons: ['Urgent language detected', 'Spoofed domain structure', 'Poor sender reputation score']
        }
      },
      {
        id: 'scan-3',
        userId: userId,
        type: 'password',
        target: 'MyPassword@123',
        status: 'Strong',
        riskScore: 15,
        confidenceScore: 100,
        createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
        details: {
          length: 14,
          hasUppercase: true,
          hasLowercase: true,
          hasNumbers: true,
          hasSpecial: true,
          estimatedCrackTime: '2 Years',
          suggestions: ['Add random passphrases to make it outstandingly safe.'],
          score: 85
        }
      },
      {
        id: 'scan-4',
        userId: userId,
        type: 'malware',
        target: 'invoice.pdf',
        status: 'Safe',
        riskScore: 5,
        confidenceScore: 99,
        createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
        details: {
          threatLevel: 'Low',
          fileHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          fileSize: '1.2 MB',
          mimeType: 'application/pdf',
          suspiciousScriptsCount: 0,
          macrosFound: false,
          embeddedJs: false,
          signaturesMatched: [],
          recommendation: 'This document is verified safe. No scripts or macros detected.'
        }
      },
      {
        id: 'scan-5',
        userId: userId,
        type: 'url',
        target: 'http://badsite.com',
        status: 'Dangerous',
        riskScore: 92,
        confidenceScore: 97,
        createdAt: new Date(Date.now() - 6 * 3600000).toISOString(),
        details: {
          sslValid: false,
          https: false,
          domainAge: '2 Days',
          blacklisted: true,
          suspiciousKeywords: ['login', 'verify', 'update'],
          maliciousScripts: true,
          redirectsCount: 3
        }
      }
    ];

    // Seed default notifications
    initialDb.notifications = [
      {
        id: 'notif-1',
        userId: userId,
        title: 'New Threat Article Available',
        message: 'A detailed briefing on "Anatomy of Ransomware" is now published in the Awareness Hub.',
        type: 'info',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif-2',
        userId: userId,
        title: 'Low Security Score Warning',
        message: 'Your current account security score is 82%. Complete password and URL audits to lift it above 90%.',
        type: 'warning',
        read: false,
        createdAt: new Date().toISOString()
      }
    ];

    // Seed system and audit logs
    initialDb.auditLogs = [
      {
        id: 'aud-1',
        action: 'User Registered',
        userId: userId,
        username: 'Abhishek',
        details: 'Account created with standard permissions sandbox.',
        createdAt: new Date(Date.now() - 7 * 24 * 3600000).toISOString()
      },
      {
        id: 'aud-2',
        action: 'Admin Configuration Updated',
        userId: adminId,
        username: 'admin',
        details: 'Cyber Threat intelligence engine parameters modified for AI threshold triggers.',
        createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString()
      }
    ];

    initialDb.systemLogs = [
      {
        id: 'sys-1',
        level: 'info',
        message: 'SecurAI ML Core initialized with Phishing + Malware datasets successfully.',
        source: 'AI-CORE',
        createdAt: new Date(Date.now() - 7 * 24 * 3600000).toISOString()
      },
      {
        id: 'sys-2',
        level: 'info',
        message: 'SSL verification daemon started on background worker Thread 4.',
        source: 'SSL-DAEMON',
        createdAt: new Date(Date.now() - 7 * 24 * 3600000).toISOString()
      }
    ];

    this.saveData(initialDb);
    return initialDb;
  }

  private saveData(dataToSave?: DBStructure) {
    fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
  }

  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public getUserByUsername(username: string): User | undefined {
    return this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  }

  public addUser(user: Omit<User, 'id' | 'createdAt'>, rawPassword?: string): User {
    const id = 'u-' + Math.random().toString(36).substr(2, 9);
    const newUser: User = {
      ...user,
      id,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    if (rawPassword) {
      this.data.passwords[id] = hashPassword(rawPassword);
    }
    this.saveData();
    return newUser;
  }

  public updateUser(id: string, updates: Partial<Omit<User, 'id' | 'createdAt' | 'role'>>, newPassword?: string): User | undefined {
    const userIndex = this.data.users.findIndex(u => u.id === id);
    if (userIndex === -1) return undefined;

    this.data.users[userIndex] = {
      ...this.data.users[userIndex],
      ...updates
    };

    if (newPassword) {
      this.data.passwords[id] = hashPassword(newPassword);
    }

    this.saveData();
    return this.data.users[userIndex];
  }

  public deleteUser(id: string): boolean {
    const originalLength = this.data.users.length;
    this.data.users = this.data.users.filter(u => u.id !== id);
    delete this.data.passwords[id];
    this.saveData();
    return this.data.users.length < originalLength;
  }

  public checkPassword(userId: string, rawPassword: string): boolean {
    return this.data.passwords[userId] === hashPassword(rawPassword);
  }

  // Scans
  public getScans(userId?: string): Scan[] {
    if (userId) {
      return this.data.scans.filter(s => s.userId === userId);
    }
    return this.data.scans;
  }

  public addScan(scan: Omit<Scan, 'id' | 'createdAt'>): Scan {
    const id = 'scan-' + Math.random().toString(36).substr(2, 9);
    const newScan: Scan = {
      ...scan,
      id,
      createdAt: new Date().toISOString()
    };
    this.data.scans.unshift(newScan); // Add to beginning

    // Dynamically adjust user's safety score based on threats scanned
    const userScans = this.data.scans.filter(s => s.userId === scan.userId);
    const dangerousCount = userScans.filter(s => s.status === 'Dangerous' || s.status === 'Weak').length;
    const suspiciousCount = userScans.filter(s => s.status === 'Suspicious' || s.status === 'Medium').length;
    const safeCount = userScans.filter(s => s.status === 'Safe' || s.status === 'Strong').length;
    const totalCount = userScans.length;

    let score = 100;
    if (totalCount > 0) {
      const penalty = (dangerousCount * 20) + (suspiciousCount * 10);
      score = Math.max(25, Math.min(100, 100 - penalty));
    }

    this.updateUser(scan.userId, { securityScore: Math.round(score) });

    this.saveData();
    return newScan;
  }

  public deleteScan(id: string): boolean {
    const originalLength = this.data.scans.length;
    this.data.scans = this.data.scans.filter(s => s.id !== id);
    this.saveData();
    return this.data.scans.length < originalLength;
  }

  // Articles
  public getArticles(): Article[] {
    return this.data.articles;
  }

  public getArticleById(id: string): Article | undefined {
    return this.data.articles.find(a => a.id === id);
  }

  public addArticle(article: Omit<Article, 'id' | 'createdAt'>): Article {
    const id = 'art-' + Math.random().toString(36).substr(2, 9);
    const newArticle: Article = {
      ...article,
      id,
      createdAt: new Date().toISOString()
    };
    this.data.articles.unshift(newArticle);
    this.saveData();
    return newArticle;
  }

  public updateArticle(id: string, updates: Partial<Omit<Article, 'id' | 'createdAt'>>): Article | undefined {
    const idx = this.data.articles.findIndex(a => a.id === id);
    if (idx === -1) return undefined;
    this.data.articles[idx] = {
      ...this.data.articles[idx],
      ...updates
    };
    this.saveData();
    return this.data.articles[idx];
  }

  public deleteArticle(id: string): boolean {
    const originalLength = this.data.articles.length;
    this.data.articles = this.data.articles.filter(a => a.id !== id);
    this.saveData();
    return this.data.articles.length < originalLength;
  }

  // Notifications
  public getNotifications(userId: string): Notification[] {
    return this.data.notifications.filter(n => n.userId === userId);
  }

  public addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'read'>): Notification {
    const id = 'notif-' + Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      ...notification,
      id,
      read: false,
      createdAt: new Date().toISOString()
    };
    this.data.notifications.unshift(newNotification);
    this.saveData();
    return newNotification;
  }

  public markNotificationAsRead(id: string): boolean {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveData();
      return true;
    }
    return false;
  }

  public markAllNotificationsAsRead(userId: string): boolean {
    let changed = false;
    this.data.notifications.forEach(n => {
      if (n.userId === userId && !n.read) {
        n.read = true;
        changed = true;
      }
    });
    if (changed) {
      this.saveData();
    }
    return changed;
  }

  // Audit Logs
  public getAuditLogs(): AuditLog[] {
    return this.data.auditLogs;
  }

  public addAuditLog(log: Omit<AuditLog, 'id' | 'createdAt'>): AuditLog {
    const id = 'aud-' + Math.random().toString(36).substr(2, 9);
    const newLog: AuditLog = {
      ...log,
      id,
      createdAt: new Date().toISOString()
    };
    this.data.auditLogs.unshift(newLog);
    this.saveData();
    return newLog;
  }

  // System Logs
  public getSystemLogs(): SystemLog[] {
    return this.data.systemLogs;
  }

  public addSystemLog(log: Omit<SystemLog, 'id' | 'createdAt'>): SystemLog {
    const id = 'sys-' + Math.random().toString(36).substr(2, 9);
    const newLog: SystemLog = {
      ...log,
      id,
      createdAt: new Date().toISOString()
    };
    this.data.systemLogs.unshift(newLog);
    this.saveData();
    return newLog;
  }

  // Chat sessions
  public getChatSessions(userId: string): ChatSession[] {
    return this.data.chats.filter(c => c.userId === userId).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  public createChatSession(userId: string, title: string): ChatSession {
    const id = 'chat-' + Math.random().toString(36).substr(2, 9);
    const newSession: ChatSession = {
      id,
      userId,
      title,
      messages: [],
      updatedAt: new Date().toISOString()
    };
    this.data.chats.unshift(newSession);
    this.saveData();
    return newSession;
  }

  public addChatMessage(sessionId: string, messageText: string, sender: 'user' | 'assistant'): ChatSession | undefined {
    const session = this.data.chats.find(c => c.id === sessionId);
    if (!session) return undefined;

    const msg = {
      id: 'msg-' + Math.random().toString(36).substr(2, 9),
      sender,
      text: messageText,
      createdAt: new Date().toISOString()
    };

    session.messages.push(msg);
    session.updatedAt = new Date().toISOString();

    // If session title was empty or "New Scan Consultation", name it after the first user message
    if (session.messages.length === 1 && sender === 'user') {
      session.title = messageText.length > 30 ? messageText.substr(0, 27) + '...' : messageText;
    }

    this.saveData();
    return session;
  }

  public deleteChatSession(id: string): boolean {
    const originalLength = this.data.chats.length;
    this.data.chats = this.data.chats.filter(c => c.id !== id);
    this.saveData();
    return this.data.chats.length < originalLength;
  }

  // Saved Logins & Work Database
  public getSavedLogins(userId: string, isAdmin?: boolean): SavedLogin[] {
    if (!this.data.savedLogins) this.data.savedLogins = [];
    if (isAdmin) {
      return this.data.savedLogins;
    }
    return this.data.savedLogins.filter(l => l.userId === userId);
  }

  public addSavedLogin(login: Omit<SavedLogin, 'id' | 'createdAt' | 'updatedAt'>): SavedLogin {
    if (!this.data.savedLogins) this.data.savedLogins = [];
    const id = 'cred-' + Math.random().toString(36).substr(2, 9);
    const now = new Date().toISOString();
    const newEntry: SavedLogin = {
      ...login,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.data.savedLogins.unshift(newEntry);
    this.saveData();
    return newEntry;
  }

  public updateSavedLogin(id: string, userId: string, updates: Partial<Omit<SavedLogin, 'id' | 'userId' | 'createdAt'>>, isAdmin?: boolean): SavedLogin | undefined {
    if (!this.data.savedLogins) this.data.savedLogins = [];
    const idx = this.data.savedLogins.findIndex(l => l.id === id && (isAdmin || l.userId === userId));
    if (idx === -1) return undefined;

    this.data.savedLogins[idx] = {
      ...this.data.savedLogins[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveData();
    return this.data.savedLogins[idx];
  }

  public deleteSavedLogin(id: string, userId: string, isAdmin?: boolean): boolean {
    if (!this.data.savedLogins) this.data.savedLogins = [];
    const initialLen = this.data.savedLogins.length;
    this.data.savedLogins = this.data.savedLogins.filter(l => !(l.id === id && (isAdmin || l.userId === userId)));
    this.saveData();
    return this.data.savedLogins.length < initialLen;
  }

  // Threat Analytics
  public getThreatStats(userId?: string): ThreatStats {
    const scans = this.getScans(userId);
    const totalScans = scans.length;
    const threatsDetected = scans.filter(s => s.status === 'Dangerous' || s.status === 'Suspicious' || s.status === 'Weak').length;
    const safeScans = scans.filter(s => s.status === 'Safe' || s.status === 'Strong').length;
    const successRate = totalScans > 0 ? Math.round((safeScans / totalScans) * 100) : 100;

    // Compile dynamic days of the week for the weekly scans chart
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const currentDayIndex = new Date().getDay(); // 0 is Sun, 1 is Mon...
    // Reorder days so today is the last index
    const orderedDays = [...days.slice(currentDayIndex), ...days.slice(0, currentDayIndex)];

    const weeklyScans = orderedDays.map((day, idx) => {
      // Simulate real activity curves based on scan timestamps or make dynamic based on actual seeded scans
      const scansForDay = scans.filter(s => {
        const date = new Date(s.createdAt);
        const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 3600 * 24));
        return diffDays === (6 - idx);
      });

      return {
        day,
        scans: scansForDay.length || Math.floor(Math.random() * 3) + 1, // fallback to some realistic baseline
        threats: scansForDay.filter(s => s.status === 'Dangerous' || s.status === 'Suspicious').length || (Math.random() > 0.7 ? 1 : 0)
      };
    });

    const monthlyScans = [
      { month: 'Feb', scans: 140, threats: 15 },
      { month: 'Mar', scans: 185, threats: 24 },
      { month: 'Apr', scans: 210, threats: 18 },
      { month: 'May', scans: 245, threats: 32 },
      { month: 'Jun', scans: 290, threats: 28 },
      { month: 'Jul', scans: totalScans + 20, threats: threatsDetected + 3 }
    ];

    return {
      totalScans,
      threatsDetected,
      safeScans,
      successRate,
      weeklyScans,
      monthlyScans
    };
  }
}

export const db = new Database();
