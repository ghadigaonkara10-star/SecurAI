import re

# Simple set of common English stopwords to keep the code lightweight, robust, and dependency-free
STOPWORDS = set([
    'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're", "you've", "you'll", "you'd",
    'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', "she's", 'her', 'hers',
    'herself', 'it', "it's", 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which',
    'who', 'whom', 'this', 'that', "that'll", 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but',
    'if', 'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against',
    'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down',
    'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once'
])

URGENT_WORDS = [
    'urgent', 'immediate', 'action required', 'suspend', 'verify', 'attention', 'security alert', 
    'unauthorized', 'expire', 'blocked', 'winner', 'claim', 'refund', 'wire transfer', 'password reset'
]

def clean_and_tokenize(text: str) -> list:
    """Preprocess text: tokenization, lowercasing, and stopword removal."""
    if not text:
        return []
    # Lowercase and keep only alphanumeric words
    words = re.findall(r'\b[a-z0-9]+\b', text.lower())
    # Filter stopwords
    filtered_words = [w for w in words if w not in STOPWORDS]
    return filtered_words

def extract_email_metadata(email_text: str, reply_to: str = None, sender: str = None) -> dict:
    """
    Extract structural and lexical features from the raw email.
    """
    if not email_text:
        email_text = ""

    # Count links (URLs starting with http/https/www)
    links_count = len(re.findall(r'https?://[^\s<>"]+|www\.[^\s<>"]+', email_text, re.IGNORECASE))

    # Mismatch between sender domain and reply-to if provided
    reply_to_mismatch = 0
    if sender and reply_to:
        sender_domain = sender.split('@')[-1].strip().lower() if '@' in sender else ''
        reply_to_domain = reply_to.split('@')[-1].strip().lower() if '@' in reply_to else ''
        if sender_domain and reply_to_domain and sender_domain != reply_to_domain:
            reply_to_mismatch = 1

    # Search for urgent threat indicators
    urgent_word_count = sum(1 for word in URGENT_WORDS if word in email_text.lower())

    # Check if HTML tags exist (indicating rich HTML email)
    is_html = 1 if re.search(r'<html|<div|<p|<br|<a\s+href', email_text, re.IGNORECASE) else 0

    # Presence of spoofing phrasing patterns
    spoof_indicators = 0
    spoof_phrases = ['dear customer', 'verify your account', 'security update required', 'click here to secure']
    for phrase in spoof_phrases:
        if phrase in email_text.lower():
            spoof_indicators += 1

    # Basic punctuation/grammar score (ratio of uppercase letters, spam exclamation frequency)
    exclamations = email_text.count('!')
    questions = email_text.count('?')
    all_caps_words = len([w for w in email_text.split() if w.isupper() and len(w) > 1])

    # Attachment indicator (simulate from content headers if any, or general indicator)
    has_attachment_indicator = 1 if 'attachment' in email_text.lower() or 'attached file' in email_text.lower() else 0

    return {
        'links_count': links_count,
        'reply_to_mismatch': reply_to_mismatch,
        'urgent_word_count': urgent_word_count,
        'is_html': is_html,
        'spoof_indicators': spoof_indicators,
        'exclamation_count': exclamations,
        'question_count': questions,
        'all_caps_count': all_caps_words,
        'has_attachment': has_attachment_indicator
    }
