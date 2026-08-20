import re
import math
from collections import Counter
from urllib.parse import urlparse

def calculate_entropy(text: str) -> float:
    """Calculate Shannon entropy of a string to measure randomness."""
    if not text:
        return 0.0
    counter = Counter(text)
    length = len(text)
    return -sum((count / length) * math.log2(count / length) for count in counter.values())

def extract_url_features(url: str) -> dict:
    """
    Extract a comprehensive dictionary of lexical and structural features from a URL.
    Returns features compatible with the training and prediction pipeline.
    """
    # Clean the input
    url = url.strip()
    if not re.match(r'^https?://', url, re.IGNORECASE):
        # Default to http for parsing structure if not specified
        parsed = urlparse('http://' + url)
    else:
        parsed = urlparse(url)

    domain = parsed.netloc
    path = parsed.path

    # Length
    url_len = len(url)
    domain_len = len(domain)

    # Character counts
    dots = url.count('.')
    hyphens = url.count('-')
    special_chars = sum(1 for c in url if c in ['@', '?', '=', '&', '%', '_', '+', ';', '$'])

    # Protocol
    is_https = 1 if parsed.scheme.lower() == 'https' else 0

    # Presence of IP Address in domain
    ip_pattern = r'^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$'
    has_ip = 1 if re.match(ip_pattern, domain) else 0

    # Subdomains (splitting by dots, subtracting main domain & top-level domain)
    domain_parts = [part for part in domain.split('.') if part]
    subdomains_count = max(0, len(domain_parts) - 2) if len(domain_parts) >= 2 else 0

    # Entropy
    entropy = calculate_entropy(url)

    # Suspicious keywords
    keywords = ['login', 'secure', 'verify', 'update', 'bank', 'account', 'free', 'gift', 'paypal', 'signin', 'admin', 'credential']
    has_keyword = sum(1 for kw in keywords if kw in url.lower())

    return {
        'length': url_len,
        'domain_length': domain_len,
        'dots_count': dots,
        'hyphens_count': hyphens,
        'special_chars_count': special_chars,
        'is_https': is_https,
        'has_ip': has_ip,
        'subdomains_count': subdomains_count,
        'entropy': entropy,
        'keywords_count': has_keyword
    }
