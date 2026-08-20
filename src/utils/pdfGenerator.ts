import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Scan } from '../types';

/**
 * Generate PDF for a single Forensic Scan Report
 */
export function generateScanPDFReport(scan: Scan) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(7, 17, 31); // Dark Navy #07111f
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Brand Name
  doc.setTextColor(0, 255, 153); // Cyber Green
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SecurAI', 14, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Threat Intel Platform | Forensic Scan Audit Report', 14, 28);

  // Report Reference Metadata (Top Right)
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`AUDIT ID: ${scan.id.toUpperCase()}`, pageWidth - 14, 18, { align: 'right' });
  doc.text(`STAMP: ${new Date(scan.createdAt).toLocaleString()}`, pageWidth - 14, 25, { align: 'right' });

  let y = 50;

  // Verdict Summary Box
  const isSafe = scan.status === 'Safe' || scan.status === 'Strong';
  const isDangerous = scan.status === 'Dangerous' || scan.status === 'Weak';

  let verdictBgColor = [16, 185, 129]; // Green
  let verdictText = 'SECURE / VERIFIED SAFE';

  if (isDangerous) {
    verdictBgColor = [239, 68, 68]; // Red
    verdictText = 'CRITICAL THREAT DETECTED';
  } else if (!isSafe) {
    verdictBgColor = [245, 158, 11]; // Amber
    verdictText = 'SUSPICIOUS AUDIT WARNING';
  }

  // Draw Summary Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, pageWidth - 28, 35, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('SCAN TYPE', 20, y + 10);
  doc.text('RISK SCORE', 70, y + 10);
  doc.text('AI CONFIDENCE', 120, y + 10);
  doc.text('VERDICT STATUS', 160, y + 10);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(scan.type.toUpperCase(), 20, y + 20);

  // Risk score colored
  if (scan.riskScore > 60) doc.setTextColor(220, 38, 38);
  else if (scan.riskScore > 30) doc.setTextColor(217, 119, 6);
  else doc.setTextColor(16, 185, 129);
  doc.text(`${scan.riskScore} / 100`, 70, y + 20);

  doc.setTextColor(15, 23, 42);
  doc.text(`${scan.confidenceScore}%`, 120, y + 20);

  // Verdict badge
  doc.setFillColor(verdictBgColor[0], verdictBgColor[1], verdictBgColor[2]);
  doc.roundedRect(160, y + 13, 34, 10, 2, 2, 'F');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.text(verdictText, 177, y + 19.5, { align: 'center' });

  y += 45;

  // Target Information Section
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Target Information', 14, y);
  y += 5;

  autoTable(doc, {
    startY: y,
    head: [['Target Parameter', 'Target Value']],
    body: [
      ['Module Type', scan.type.toUpperCase()],
      ['Target Component', scan.target],
      ['Scan Audit ID', scan.id],
      ['Created Timestamp', new Date(scan.createdAt).toUTCString()]
    ],
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    styles: { fontSize: 9 }
  });

  // @ts-ignore
  y = (doc as any).lastAutoTable.finalY + 12;

  // Detailed Forensic Inspection
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Detailed Forensic Intelligence', 14, y);
  y += 5;

  const forensicRows: [string, string][] = [];

  if (scan.details) {
    if (scan.type === 'url') {
      forensicRows.push(['SSL Certificate Valid', scan.details.sslValid ? 'YES' : 'NO / INVALID']);
      forensicRows.push(['HTTPS Encryption', scan.details.https ? 'ENCRYPTED' : 'UNENCRYPTED']);
      forensicRows.push(['Domain Registration Age', scan.details.domainAge || 'Unknown']);
      forensicRows.push(['Malicious Scripts Detected', scan.details.maliciousScripts ? 'YES (HIGH RISK)' : 'NONE DETECTED']);
      forensicRows.push(['Redirect Hops Count', `${scan.details.redirectsCount || 0} hops`]);
      if (scan.details.suspiciousKeywords?.length > 0) {
        forensicRows.push(['Suspicious Keywords Flagged', scan.details.suspiciousKeywords.join(', ')]);
      }
    } else if (scan.type === 'email') {
      forensicRows.push(['Urgent Language Triggers', scan.details.urgentLanguage ? 'YES (SUSPICIOUS)' : 'NONE']);
      forensicRows.push(['Sender Domain Reputation', scan.details.senderReputation || 'Neutral']);
      if (scan.details.reasons?.length > 0) {
        forensicRows.push(['Audit Reasons', scan.details.reasons.join(' | ')]);
      }
      if (scan.details.highlightedWords?.length > 0) {
        forensicRows.push(['Phishing Trigger Terms', scan.details.highlightedWords.join(', ')]);
      }
    } else if (scan.type === 'password') {
      forensicRows.push(['Password Length', `${scan.details.length} characters`]);
      forensicRows.push(['Estimated Brute Force Time', scan.details.estimatedCrackTime || 'N/A']);
      forensicRows.push(['Character Sets', `Uppercase: ${scan.details.hasUppercase ? 'Yes' : 'No'} | Lowercase: ${scan.details.hasLowercase ? 'Yes' : 'No'} | Numbers: ${scan.details.hasNumbers ? 'Yes' : 'No'} | Special: ${scan.details.hasSpecial ? 'Yes' : 'No'}`]);
      if (scan.details.suggestions?.length > 0) {
        forensicRows.push(['Security Advice', scan.details.suggestions.join('. ')]);
      }
    } else if (scan.type === 'malware' || scan.type === 'pdf') {
      if (scan.details.mimeType) forensicRows.push(['File MIME Type', scan.details.mimeType]);
      if (scan.details.fileSize) forensicRows.push(['File Size', scan.details.fileSize]);
      if (scan.details.fileHash) forensicRows.push(['File Hash (MD5/SHA256)', scan.details.fileHash]);
      if (scan.details.macrosFound !== undefined) forensicRows.push(['Office Macros', scan.details.macrosFound ? 'FOUND (RISK)' : 'None']);
      if (scan.details.javascriptCount !== undefined) forensicRows.push(['Embedded JS Count', `${scan.details.javascriptCount}`]);
      if (scan.details.autoActionsFound !== undefined) forensicRows.push(['Auto-Open Triggers', scan.details.autoActionsFound ? 'YES' : 'None']);
      if (scan.details.recommendation) forensicRows.push(['Defense Recommendation', scan.details.recommendation]);
    }
  }

  if (forensicRows.length === 0) {
    forensicRows.push(['Scan Target', scan.target]);
    forensicRows.push(['Status Verdict', scan.status]);
  }

  autoTable(doc, {
    startY: y,
    head: [['Inspection Parameter', 'Forensic Audit Finding']],
    body: forensicRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255] },
    styles: { fontSize: 8.5 }
  });

  // Footer
  const pageCount = doc.internal.pages.length - 1;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'SecurAI Threat Intelligence Engine — Confidential Forensic Report',
      14,
      doc.internal.pageSize.getHeight() - 10
    );
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'right' }
    );
  }

  // Save PDF
  doc.save(`SecurAI_Forensic_Report_${scan.type}_${scan.id}.pdf`);
}

/**
 * Generate Executive Audit PDF for all scans
 */
export function generateExecutivePDFReport(
  scans: Scan[],
  stats: {
    total: number;
    safeCount: number;
    suspiciousCount: number;
    dangerousCount: number;
    typeCounts: Record<string, number>;
  }
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(7, 17, 31);
  doc.rect(0, 0, pageWidth, 42, 'F');

  doc.setTextColor(0, 255, 153);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SecurAI', 14, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Executive Cybersecurity Compliance & Audit Report', 14, 28);

  const docId = `SEC-EXEC-${Math.floor(Math.random() * 90000) + 10000}`;
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`DOC ID: ${docId}`, pageWidth - 14, 18, { align: 'right' });
  doc.text(`COMPILED: ${new Date().toLocaleString()}`, pageWidth - 14, 25, { align: 'right' });

  let y = 52;

  // Executive Ratios Summary
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Executive Compliance Ratios', 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [['Total Audits', 'Verified Safe', 'Suspicious Flags', 'Critical Threats', 'System Integrity Rate']],
    body: [
      [
        `${stats.total}`,
        `${stats.safeCount}`,
        `${stats.suspiciousCount}`,
        `${stats.dangerousCount}`,
        stats.total > 0 ? `${Math.round((stats.safeCount / stats.total) * 100)}%` : '100%'
      ]
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    styles: { fontSize: 9, halign: 'center' }
  });

  // @ts-ignore
  y = (doc as any).lastAutoTable.finalY + 12;

  // Scans Log Table
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Forensic Audit Repository Log', 14, y);
  y += 6;

  const tableData = scans.map((s, idx) => [
    `${idx + 1}`,
    s.id.toUpperCase(),
    s.type.toUpperCase(),
    s.target.length > 35 ? s.target.substring(0, 32) + '...' : s.target,
    s.status,
    `${s.riskScore}/100`,
    new Date(s.createdAt).toLocaleDateString()
  ]);

  autoTable(doc, {
    startY: y,
    head: [['#', 'Audit ID', 'Module', 'Target Component', 'Verdict', 'Risk Score', 'Date']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255] },
    styles: { fontSize: 8 },
    columnStyles: {
      3: { cellWidth: 55 },
      4: { fontStyle: 'bold' }
    }
  });

  // Footer
  const pageCount = doc.internal.pages.length - 1;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'SecurAI Cybersecurity Intelligence Engine — Official Compliance PDF Report',
      14,
      doc.internal.pageSize.getHeight() - 10
    );
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'right' }
    );
  }

  doc.save('SecurAI_Executive_Audit_Report.pdf');
}
