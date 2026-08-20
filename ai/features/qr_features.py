import re
from urllib.parse import urlparse

SUSPICIOUS_TEXT_KEYWORDS = [
    'bitcoin', 'crypto', 'giftcard', 'free offer', 'claim now', 'login to bank',
    'sudo rm', 'passwd', 'cmd.exe', 'powershell', 'download malware'
]

def extract_qr_features(payload: str) -> dict:
    """
    Analyzes the decoded payload of a QR code and extracts features
    for security classification.
    """
    if not payload:
        payload = ""

    payload_len = len(payload)
    is_url = 0
    suspicious_keywords_count = 0

    # Check if payload is a URL
    if re.match(r'^https?://', payload, re.IGNORECASE) or re.match(r'^www\.', payload, re.IGNORECASE):
        is_url = 1
    
    # Search for phishing/suspicious indicators in text
    for kw in SUSPICIOUS_TEXT_KEYWORDS:
        if kw in payload.lower():
            suspicious_keywords_count += 1

    # Check for prompt injection or executable shell patterns
    has_shell_patterns = 0
    shell_regexes = [
        r'(\bsh\b|\bbash\b|\bcmd\b|\bpowershell\b)\s',
        r'(\bsudo\b|\bapt-get\b|\bcurl\s+-s\b|\bwget\b)',
        r'(<script|javascript:)'
    ]
    for pattern in shell_regexes:
        if re.search(pattern, payload, re.IGNORECASE):
            has_shell_patterns = 1
            break

    # Characters distribution
    special_chars_count = sum(1 for c in payload if not c.isalnum() and c not in [' ', '.', ':', '/'])

    return {
        'length': payload_len,
        'is_url': is_url,
        'suspicious_keywords_count': suspicious_keywords_count,
        'has_shell_patterns': has_shell_patterns,
        'special_chars_count': special_chars_count
    }
