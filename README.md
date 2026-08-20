# SecurAI

### Intelligent AI-Powered Phishing & Cyber Threat Detection Platform

SecurAI is an AI-powered cybersecurity platform designed to detect and analyze different types of cyber threats such as phishing URLs, suspicious emails, malicious files, unsafe passwords, QR-code threats, and PDF-based threats.

The project combines a modern React frontend with Python-based machine learning modules to provide security analysis through a centralized dashboard.

---

## Features

###  URL Scanner
Analyze URLs and detect suspicious or phishing websites using machine learning and URL-based security features.

###  Email Threat Detection
Analyze email content and identify potential phishing or malicious messages.

###  Password Security
Evaluate password characteristics and identify weak or potentially unsafe passwords.

###  PDF Scanner
Analyze PDF files for suspicious or potentially malicious characteristics.

###  Malware Detection
Use machine learning-based analysis to identify potentially malicious files.

###  QR Code Detection
Analyze QR-code content and identify suspicious destinations.

###  AI Assistant
Integrated AI assistant for cybersecurity-related questions and security guidance.

###  Security Dashboard
Provides an overview of scans, threat levels, security activity, and system information.

###  Admin Panel
Administrative interface for viewing audit logs and system telemetry.

###  Security Awareness Hub
Provides cybersecurity awareness information and educational articles.

###  Scan History
Stores and displays previous security scan results.

SecurAI uses Python and machine learning components for threat analysis.

The AI modules include:

- URL threat detection
- Email phishing detection
- Password security analysis
- Malware detection
- PDF threat analysis
- QR-code threat detection

Machine-learning models are stored separately from the application logic and are loaded by the prediction modules when required.

SecurAI/
│
├── ai/
│   ├── features/
│   ├── models/
│   ├── predict/
│   ├── training/
│   ├── utils/
│   ├── app.py
│   └── README.md
│
├── assets/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── server/
│   ├── services/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── index.html
├── server.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
└── README.md