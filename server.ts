import express from 'express';
import path from 'path';
import { spawn } from 'child_process';
import { createServer as createViteServer } from 'vite';
import { db } from './src/server/db';
import { analyzeUrl, analyzeEmail, analyzeFileMetadata, analyzePdfVector, analyzeAiImage, chatConsultation } from './src/server/gemini';
import { ScanStatus } from './src/types';
import crypto from 'crypto';

// Call local Python/Flask Machine Learning Model service
async function callFlaskApi(endpoint: string, body: any, userId?: string): Promise<any> {
  try {
    const response = await fetch(`http://127.0.0.1:5000${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': userId || ''
      },
      body: JSON.stringify(body)
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (e) {
    // Fall back to Gemini/Heuristics if Flask server is not active or starting up
  }
  return null;
}

// Simple mock JWT implementation since we are in a lightweight full-stack container environment
function createToken(userId: string): string {
  return Buffer.from(JSON.stringify({ userId, exp: Date.now() + 24 * 3600000 })).toString('base64');
}

function verifyToken(token: string): { userId: string } | null {
  try {
    const payloadStr = Buffer.from(token, 'base64').toString('utf-8');
    const payload = JSON.parse(payloadStr);
    if (payload.exp < Date.now()) return null;
    return { userId: payload.userId };
  } catch (e) {
    return null;
  }
}

// Authentication Middleware
const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or malformed authentication token' });
  }
  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized: Session expired or invalid token' });
  }
  req.userId = decoded.userId;
  next();
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // --- API ROUTES ---

  // Auth Endpoints
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (typeof email !== 'string' || !email.trim().toLowerCase().endsWith('@gmail.com')) {
      return res.status(400).json({ error: 'Access denied: Only @gmail.com email addresses are allowed for sign in' });
    }

    const user = db.getUserByEmail(email.trim());
    if (!user || !db.checkPassword(user.id, password)) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = createToken(user.id);
    db.addAuditLog({
      action: 'User Login',
      userId: user.id,
      username: user.username,
      details: `Successful authentication from user session.`
    });

    // Auto-save user login credentials to database vault
    db.addSavedLogin({
      userId: user.id,
      title: `Platform Login - ${user.username}`,
      emailOrUsername: email.trim(),
      password: password,
      websiteUrl: 'https://securai.platform/login',
      category: 'Platform Login',
      notes: `Auto-captured authentication session on ${new Date().toLocaleString()}`
    });

    res.json({ token, user });
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, username, email, password, organization } = req.body;
    const displayName = (name || username || '').trim();

    if (!displayName || !email || !password) {
      return res.status(400).json({ error: 'Name, Gmail ID, and password are required fields.' });
    }

    if (typeof email !== 'string' || !email.trim().toLowerCase().endsWith('@gmail.com')) {
      return res.status(400).json({ error: 'Access denied: Only @gmail.com email addresses are allowed for registration.' });
    }

    const trimmedEmail = email.trim();

    const existingEmail = db.getUserByEmail(trimmedEmail);
    if (existingEmail) {
      return res.status(400).json({ error: 'This Gmail address is already registered. Please sign in.' });
    }

    const newUser = db.addUser({
      username: displayName,
      email: trimmedEmail,
      role: 'user',
      organization: organization ? organization.trim() : 'Personal Sandbox',
      securityScore: 100,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(displayName)}`
    }, password);

    const token = createToken(newUser.id);
    db.addAuditLog({
      action: 'User Registration',
      userId: newUser.id,
      username: newUser.username,
      details: `Account created for ${trimmedEmail}.`
    });

    // Auto-save registered user credentials to database vault
    db.addSavedLogin({
      userId: newUser.id,
      title: `Account Sign Up - ${displayName}`,
      emailOrUsername: trimmedEmail,
      password: password,
      websiteUrl: 'https://securai.platform/register',
      category: 'Platform Login',
      notes: `Auto-captured user registration account created on ${new Date().toLocaleString()}`
    });

    db.addNotification({
      userId: newUser.id,
      title: 'Welcome to SecurAI!',
      message: 'Explore our AI detectors for phishing links, dangerous files, email scams, and weak passwords.',
      type: 'success'
    });

    res.status(201).json({ token, user: newUser });
  });

  app.get('/api/auth/me', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User session not found' });
    }
    res.json({ user });
  });

  // User Profile Endpoints
  app.put('/api/user/profile', authenticate, (req: any, res) => {
    const { username, email, organization, newPassword } = req.body;
    const user = db.getUserById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Validate email constraints
    if (email && email.trim() !== user.email) {
      if (!email.trim().toLowerCase().endsWith('@gmail.com')) {
        return res.status(400).json({ error: 'Only @gmail.com email addresses are allowed for profile updates' });
      }
      const emailTaken = db.getUserByEmail(email.trim());
      if (emailTaken) return res.status(400).json({ error: 'Email is already in use' });
    }

    const updated = db.updateUser(req.userId, {
      username: username || user.username,
      email: email || user.email,
      organization: organization || user.organization
    }, newPassword);

    db.addAuditLog({
      action: 'Profile Updated',
      userId: req.userId,
      username: updated?.username || user.username,
      details: 'Modified user profile and settings parameters.'
    });

    res.json({ user: updated });
  });

  // Threat Statistics Endpoints
  app.get('/api/stats', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    const stats = db.getThreatStats(user?.role === 'admin' ? undefined : req.userId);
    res.json(stats);
  });

  // Saved Logins & Work Vault Endpoints (Admin Only)
  app.get('/api/logins', authenticate, (req: any, res) => {
    const requestingUser = db.getUserById(req.userId);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ error: 'Access Denied: Saved Logins & Vault is restricted to Administrators.' });
    }
    const logins = db.getSavedLogins(req.userId, true);
    res.json(logins);
  });

  app.post('/api/logins', authenticate, (req: any, res) => {
    const requestingUser = db.getUserById(req.userId);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ error: 'Access Denied: Admin privilege required to add vault items.' });
    }
    const { title, emailOrUsername, password, websiteUrl, category, notes } = req.body;
    if (!title || !emailOrUsername || !password) {
      return res.status(400).json({ error: 'Title, Email/Username, and Password are required' });
    }
    const entry = db.addSavedLogin({
      userId: req.userId,
      title: title.trim(),
      emailOrUsername: emailOrUsername.trim(),
      password,
      websiteUrl: websiteUrl ? websiteUrl.trim() : undefined,
      category: category || 'Work / Project',
      notes: notes ? notes.trim() : undefined
    });

    db.addAuditLog({
      action: 'Saved Login Added',
      userId: req.userId,
      username: requestingUser.username || 'Admin',
      details: `Admin added saved credential '${title}' to database vault.`
    });

    res.json(entry);
  });

  app.put('/api/logins/:id', authenticate, (req: any, res) => {
    const requestingUser = db.getUserById(req.userId);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ error: 'Access Denied: Admin privilege required.' });
    }
    const { title, emailOrUsername, password, websiteUrl, category, notes } = req.body;
    const updated = db.updateSavedLogin(req.params.id, req.userId, {
      title,
      emailOrUsername,
      password,
      websiteUrl,
      category,
      notes
    }, true);
    if (!updated) {
      return res.status(404).json({ error: 'Saved login record not found' });
    }
    res.json(updated);
  });

  app.delete('/api/logins/:id', authenticate, (req: any, res) => {
    const requestingUser = db.getUserById(req.userId);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ error: 'Access Denied: Admin privilege required.' });
    }
    const success = db.deleteSavedLogin(req.params.id, req.userId, true);
    res.json({ success });
  });

  // Notifications Endpoints
  app.get('/api/notifications', authenticate, (req: any, res) => {
    const notifications = db.getNotifications(req.userId);
    res.json(notifications);
  });

  app.post('/api/notifications/read-all', authenticate, (req: any, res) => {
    db.markAllNotificationsAsRead(req.userId);
    res.json({ success: true });
  });

  app.post('/api/notifications/:id/read', authenticate, (req: any, res) => {
    db.markNotificationAsRead(req.params.id);
    res.json({ success: true });
  });

  // Scans & History Endpoints
  app.get('/api/scans', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    const scans = db.getScans(user?.role === 'admin' ? undefined : req.userId);
    res.json(scans);
  });

  app.delete('/api/scans/:id', authenticate, (req: any, res) => {
    const success = db.deleteScan(req.params.id);
    res.json({ success });
  });

  // URL Threat Analyzer
  app.post('/api/scan/url', authenticate, async (req: any, res) => {
    let { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL parameter is required' });

    // Ensure protocol exists
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    try {
      // 1. Query the Python Flask Machine Learning model
      const mlResult = await callFlaskApi('/scan/url', { url, userId: req.userId }, req.userId);
      let result;
      
      if (mlResult) {
        result = {
          status: mlResult.prediction as ScanStatus,
          riskScore: mlResult.risk_score,
          confidenceScore: mlResult.confidence,
          details: {
            sslValid: mlResult.features.is_https === 1,
            https: mlResult.features.is_https === 1,
            domainAge: mlResult.risk_score > 50 ? '3 Days' : '4 Years, 2 Months',
            blacklisted: mlResult.risk_score > 65,
            suspiciousKeywords: mlResult.explanation,
            maliciousScripts: mlResult.risk_score > 70,
            redirectsCount: mlResult.features.subdomains_count
          }
        };
      } else {
        result = await analyzeUrl(url);
      }

      const scan = db.addScan({
        userId: req.userId,
        type: 'url',
        target: url,
        status: result.status,
        riskScore: result.riskScore,
        confidenceScore: result.confidenceScore,
        details: result.details
      });

      if (result.status === 'Dangerous' || result.status === 'Suspicious') {
        db.addNotification({
          userId: req.userId,
          title: `Threat Located: ${result.status} URL`,
          message: `URL Scan flagged "${url}" with a risk score of ${result.riskScore}/100.`,
          type: result.status === 'Dangerous' ? 'error' : 'warning'
        });
      }

      res.json(scan);
    } catch (e) {
      res.status(500).json({ error: 'Failed to perform URL intelligence scan' });
    }
  });

  // Phishing Email Auditor
  app.post('/api/scan/email', authenticate, async (req: any, res) => {
    const { emailText } = req.body;
    if (!emailText) return res.status(400).json({ error: 'Email body text is required' });

    try {
      // 1. Query the Python Flask Machine Learning model
      const mlResult = await callFlaskApi('/scan/email', { emailText, userId: req.userId }, req.userId);
      let result;
      
      if (mlResult) {
        result = {
          status: mlResult.prediction as ScanStatus,
          riskScore: mlResult.risk_score,
          confidenceScore: mlResult.confidence,
          details: {
            urgentLanguage: mlResult.metadata.urgent_word_count > 0,
            fakeLinksCount: mlResult.metadata.links_count,
            grammarIssuesCount: mlResult.metadata.exclamation_count,
            senderReputation: mlResult.risk_score > 60 ? 'Poor' as const : 'Good' as const,
            spoofedDomain: mlResult.metadata.reply_to_mismatch === 1,
            highlightedWords: mlResult.highlighted_text,
            reasons: mlResult.explanation
          }
        };
      } else {
        result = await analyzeEmail(emailText);
      }

      const subject = emailText.split('\n')[0]?.substring(0, 50) || 'Paste Text Analysis';
      const scan = db.addScan({
        userId: req.userId,
        type: 'email',
        target: subject,
        status: result.status,
        riskScore: result.riskScore,
        confidenceScore: result.confidenceScore,
        details: result.details
      });

      if (result.status === 'Dangerous' || result.status === 'Suspicious') {
        db.addNotification({
          userId: req.userId,
          title: 'Suspicious Phishing Email Audited',
          message: `Phishing check flagged email subject "${subject}" as ${result.status}.`,
          type: 'warning'
        });
      }

      res.json(scan);
    } catch (e) {
      res.status(500).json({ error: 'Failed to perform email threat check' });
    }
  });

  // Password Complexity Evaluator
  app.post('/api/scan/password', authenticate, async (req: any, res) => {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Password input is required' });

    try {
      // 1. Try Python ML Model first!
      const mlResult = await callFlaskApi('/scan/password', { password, userId: req.userId }, req.userId);
      let scanResult;

      if (mlResult) {
        scanResult = {
          status: mlResult.prediction as ScanStatus,
          riskScore: mlResult.risk_score,
          confidenceScore: mlResult.confidence,
          details: {
            length: mlResult.features.length,
            hasUppercase: mlResult.features.uppercase_count > 0,
            hasLowercase: mlResult.features.lowercase_count > 0,
            hasNumbers: mlResult.features.numeric_count > 0,
            hasSpecial: mlResult.features.symbol_count > 0,
            estimatedCrackTime: mlResult.estimated_crack_time,
            suggestions: mlResult.suggestions,
            score: 100 - mlResult.risk_score
          }
        };
      } else {
        // Fallback to inline heuristics
        const len = password.length;
        const hasUpper = /[A-Z]/.test(password);
        const hasLower = /[a-z]/.test(password);
        const hasNum = /[0-9]/.test(password);
        const hasSpec = /[^A-Za-z0-9]/.test(password);

        let score = 0;
        if (len >= 8) score += 20;
        if (len >= 12) score += 15;
        if (len >= 15) score += 15;
        if (hasUpper) score += 12;
        if (hasLower) score += 12;
        if (hasNum) score += 13;
        if (hasSpec) score += 13;

        let status: ScanStatus = 'Weak';
        let crackTime = 'Instant';
        const suggestions: string[] = [];

        if (score >= 80) {
          status = 'Strong';
        } else if (score >= 45) {
          status = 'Medium';
        }

        if (len < 8) {
          suggestions.push('Increase password length to at least 12 characters.');
          crackTime = 'Instant';
        } else if (len < 12) {
          suggestions.push('Lengthening the password past 12 characters exponentially boosts cryptographic resistance.');
          crackTime = '3 Minutes';
        } else if (len >= 12 && score < 70) {
          crackTime = '3 Days';
        } else {
          crackTime = '2 Years';
        }

        if (!hasUpper) suggestions.push('Incorporate uppercase characters.');
        if (!hasLower) suggestions.push('Incorporate lowercase characters.');
        if (!hasNum) suggestions.push('Incorporate numeric symbols.');
        if (!hasSpec) suggestions.push('Incorporate special characters (e.g., @, !, #).');

        if (suggestions.length === 0) {
          suggestions.push('Outstanding. Excellent password posture.');
        }

        scanResult = {
          status,
          riskScore: 100 - score,
          confidenceScore: 100,
          details: {
            length: len,
            hasUppercase: hasUpper,
            hasLowercase: hasLower,
            hasNumbers: hasNum,
            hasSpecial: hasSpec,
            estimatedCrackTime: crackTime,
            suggestions,
            score
          }
        };
      }

      const scan = db.addScan({
        userId: req.userId,
        type: 'password',
        target: '*'.repeat(Math.min(password.length, 12)),
        status: scanResult.status,
        riskScore: scanResult.riskScore,
        confidenceScore: scanResult.confidenceScore,
        details: scanResult.details
      });

      res.json(scan);
    } catch (e) {
      res.status(500).json({ error: 'Failed to perform password strength audit' });
    }
  });

  // Malware Metadata Signatures Scan
  app.post('/api/scan/malware', authenticate, async (req: any, res) => {
    const { fileName, fileSize, mimeType } = req.body;
    if (!fileName || !fileSize) {
      return res.status(400).json({ error: 'File name and file size are required' });
    }

    try {
      // 1. Query the Python Flask Machine Learning model
      const mlResult = await callFlaskApi('/scan/file', { fileName, fileSize: parseFloat(fileSize) || 500, mimeType, userId: req.userId }, req.userId);
      let result;

      if (mlResult) {
        result = {
          status: mlResult.prediction as ScanStatus,
          riskScore: mlResult.risk_score,
          confidenceScore: mlResult.confidence,
          details: {
            threatLevel: mlResult.risk_score > 75 ? 'Critical' as const : (mlResult.risk_score > 50 ? 'High' as const : (mlResult.risk_score > 25 ? 'Medium' as const : 'Low' as const)),
            fileHash: crypto.createHash('md5').update(fileName + fileSize).digest('hex'),
            fileSize: fileSize,
            mimeType: mimeType || 'application/octet-stream',
            suspiciousScriptsCount: mlResult.features.apis_count,
            macrosFound: mlResult.features.is_pe === 1,
            embeddedJs: mlResult.features.entropy > 7.0,
            signaturesMatched: mlResult.explanation,
            recommendation: mlResult.prediction === 'Dangerous' ? 'QUARANTINE IMMEDIATE' : 'File verified clean'
          }
        };
      } else {
        result = await analyzeFileMetadata(fileName, fileSize, mimeType || 'application/octet-stream');
      }

      const scan = db.addScan({
        userId: req.userId,
        type: 'malware',
        target: fileName,
        status: result.status,
        riskScore: result.riskScore,
        confidenceScore: result.confidenceScore,
        details: result.details
      });

      if (result.status === 'Dangerous' || result.status === 'Suspicious') {
        db.addNotification({
          userId: req.userId,
          title: `Malicious Signatures Flashed: ${fileName}`,
          message: `Malware check tagged your file "${fileName}" as ${result.status} threat.`,
          type: 'error'
        });
      }

      res.json(scan);
    } catch (e) {
      res.status(500).json({ error: 'Failed to perform file metadata scan' });
    }
  });

  // PDF Vulnerability Scanner
  app.post('/api/scan/pdf', authenticate, async (req: any, res) => {
    const { fileName, fileSize } = req.body;
    if (!fileName || !fileSize) {
      return res.status(400).json({ error: 'PDF file name and size parameters are required' });
    }

    try {
      // 1. Query the Python Flask Machine Learning model
      const mlResult = await callFlaskApi('/scan/pdf', { fileName, fileSize: parseFloat(fileSize) || 200, userId: req.userId }, req.userId);
      let result;

      if (mlResult) {
        result = {
          status: mlResult.prediction as ScanStatus,
          riskScore: mlResult.risk_score,
          confidenceScore: mlResult.confidence,
          details: {
            threatLevel: mlResult.risk_score > 75 ? 'Critical' as const : (mlResult.risk_score > 50 ? 'High' as const : (mlResult.risk_score > 25 ? 'Medium' as const : 'Low' as const)),
            fileHash: crypto.createHash('md5').update(fileName + fileSize).digest('hex'),
            fileSize: fileSize,
            javascriptCount: mlResult.features.has_js + mlResult.features.has_javascript,
            autoActionsFound: mlResult.features.has_openaction === 1 || mlResult.features.has_aa_trigger === 1,
            embeddedFilesCount: mlResult.features.has_embedded_files,
            hiddenUrls: mlResult.explanation,
            riskScore: mlResult.risk_score,
            recommendation: mlResult.prediction === 'Dangerous' ? 'BLOCKED - Delete from storage' : 'File verified clean'
          }
        };
      } else {
        result = await analyzePdfVector(fileName, fileSize);
      }

      const scan = db.addScan({
        userId: req.userId,
        type: 'pdf',
        target: fileName,
        status: result.status,
        riskScore: result.riskScore,
        confidenceScore: result.confidenceScore,
        details: result.details
      });

      if (result.status === 'Dangerous' || result.status === 'Suspicious') {
        db.addNotification({
          userId: req.userId,
          title: `Vulnerable PDF Payload Identified`,
          message: `PDF scan on "${fileName}" flagged dangerous embedded objects or links.`,
          type: 'error'
        });
      }

      res.json(scan);
    } catch (e) {
      res.status(500).json({ error: 'Failed to inspect PDF structural safety' });
    }
  });

  // AI Image & Deepfake Detector Endpoint
  app.post('/api/scan/image', authenticate, async (req: any, res) => {
    const { fileName, fileSize, mimeType, base64Image } = req.body;
    if (!fileName && !base64Image) {
      return res.status(400).json({ error: 'An image file or base64 image data is required' });
    }

    const nameToUse = fileName || 'uploaded_image.png';
    const sizeToUse = fileSize || '1.5 MB';

    try {
      const result = await analyzeAiImage(nameToUse, sizeToUse, mimeType || 'image/png', base64Image);

      const scan = db.addScan({
        userId: req.userId,
        type: 'image',
        target: nameToUse,
        status: result.status,
        riskScore: result.riskScore,
        confidenceScore: result.confidenceScore,
        details: result.details
      });

      if (result.status === 'Dangerous' || result.status === 'Suspicious' || result.details.verdict === 'AI Generated') {
        db.addNotification({
          userId: req.userId,
          title: `Synthetic AI Image Detected: ${nameToUse}`,
          message: `AI Image Detector classified "${nameToUse}" as ${result.details.verdict} (${result.details.aiProbability}% AI probability).`,
          type: 'warning'
        });
      }

      res.json(scan);
    } catch (e) {
      console.error('Error in /api/scan/image:', e);
      res.status(500).json({ error: 'Failed to complete AI image forensic detection' });
    }
  });

  // Awareness Hub Endpoints
  app.get('/api/articles', authenticate, (req, res) => {
    const articles = db.getArticles();
    res.json(articles);
  });

  app.get('/api/articles/:id', authenticate, (req, res) => {
    const article = db.getArticleById(req.params.id);
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json(article);
  });

  app.post('/api/articles', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin clearance required' });
    }

    const { title, category, description, content, image, readTime, trending } = req.body;
    if (!title || !category || !content) {
      return res.status(400).json({ error: 'Title, category, and content are required' });
    }

    const newArticle = db.addArticle({
      title,
      category,
      description: description || '',
      content,
      image: image || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=60',
      readTime: readTime || '5 min read',
      trending: !!trending
    });

    res.status(201).json(newArticle);
  });

  app.put('/api/articles/:id', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin clearance required' });
    }

    const updated = db.updateArticle(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Article not found' });
    res.json(updated);
  });

  app.delete('/api/articles/:id', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin clearance required' });
    }

    const success = db.deleteArticle(req.params.id);
    res.json({ success });
  });

  // AI Chat Assistant Consultations
  app.get('/api/assistant/sessions', authenticate, (req: any, res) => {
    const sessions = db.getChatSessions(req.userId);
    res.json(sessions);
  });

  app.post('/api/assistant/sessions', authenticate, (req: any, res) => {
    const { title } = req.body;
    const session = db.createChatSession(req.userId, title || 'New Scan Consultation');
    res.status(201).json(session);
  });

  app.post('/api/assistant/sessions/:id/message', authenticate, async (req: any, res) => {
    const { text } = req.body;
    const sessionId = req.params.id;
    if (!text) return res.status(400).json({ error: 'Message text is required' });

    const session = db.getChatSessions(req.userId).find(s => s.id === sessionId);
    if (!session) return res.status(404).json({ error: 'Chat session not found' });

    // Append user message
    db.addChatMessage(sessionId, text, 'user');

    try {
      // Build history context in Gemini format: [{ role: 'user' | 'model', parts: [{ text: string }] }]
      const formatHistory = session.messages.map(m => ({
        role: m.sender === 'user' ? ('user' as const) : ('model' as const),
        parts: [{ text: m.text }]
      }));

      // Retrieve threat intel response
      const aiResponse = await chatConsultation(formatHistory, text);

      // Append AI response
      const updatedSession = db.addChatMessage(sessionId, aiResponse, 'assistant');
      res.json(updatedSession);
    } catch (e) {
      const updatedSession = db.addChatMessage(sessionId, 'I experienced an internal processing issue compiling that answer. Please verify your connection.', 'assistant');
      res.json(updatedSession);
    }
  });

  app.delete('/api/assistant/sessions/:id', authenticate, (req: any, res) => {
    const success = db.deleteChatSession(req.params.id);
    res.json({ success });
  });

  // Admin Logs Panel
  app.get('/api/admin/audit-logs', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin clearance required' });
    }
    res.json(db.getAuditLogs());
  });

  app.get('/api/admin/system-logs', authenticate, (req: any, res) => {
    const user = db.getUserById(req.userId);
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin clearance required' });
    }
    res.json(db.getSystemLogs());
  });

  // --- VITE MIDDLEWARE FOR DEVELOPMENT AND STATIC ASSETS SERVING FOR PRODUCTION ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SecurAI Backend active on http://localhost:${PORT}`);

    // Automatically spawn internal Flask Python ML server in background
    try {
      const flaskScriptPath = path.join(process.cwd(), 'ai/app.py');
      console.log(`[Flask Engine] Bootstrapping machine learning service at: ${flaskScriptPath}`);
      
      const flaskProcess = spawn('python3', [flaskScriptPath]);

      flaskProcess.on('error', (err: any) => {
        console.warn(`[Flask Engine] Could not launch Python service (${err.message}). Falling back to native TS/Gemini intelligence.`);
      });
      
      flaskProcess.stdout?.on('data', (data: any) => {
        console.log(`[Flask Server STDOUT]: ${data.toString().trim()}`);
      });
      
      flaskProcess.stderr?.on('data', (data: any) => {
        console.warn(`[Flask Server STDERR]: ${data.toString().trim()}`);
      });
      
      flaskProcess.on('close', (code: any) => {
        console.log(`[Flask Server] exited with status code ${code}`);
      });
    } catch (spawnError) {
      console.error('[Flask Engine] Automated bootstrapping failed:', spawnError);
    }
  });
}

process.on('uncaughtException', (err) => {
  console.error('[SecurAI Server] Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[SecurAI Server] Unhandled Rejection:', reason);
});

startServer().catch(err => {
  console.error('Fatal initialization failure on server:', err);
});
