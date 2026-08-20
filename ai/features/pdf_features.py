import os
import re

def extract_pdf_features(file_path: str) -> dict:
    """
    Statically parses a PDF file's byte sequences for high-impact security indicators
    such as JavaScript payloads, dynamic open actions, nested streams, or launch hooks.
    """
    # Baseline defaults if file does not exist
    features = {
        'has_js': 0,
        'has_javascript': 0,
        'has_launch': 0,
        'has_openaction': 0,
        'has_aa_trigger': 0,
        'has_embedded_files': 0,
        'urls_count': 0,
        'objects_count': 0,
        'streams_count': 0,
        'suspicious_keywords_count': 0
    }

    if not os.path.exists(file_path):
        return features

    try:
        with open(file_path, 'rb') as f:
            content = f.read()

        # PDF syntax patterns (case-insensitive checks)
        # 1. Embedded JavaScript tags
        has_js = 1 if re.search(b'/JS\\b', content, re.IGNORECASE) else 0
        has_javascript = 1 if re.search(b'/JavaScript\\b', content, re.IGNORECASE) else 0

        # 2. Dynamic execution hooks
        has_launch = 1 if re.search(b'/Launch\\b', content, re.IGNORECASE) else 0
        has_openaction = 1 if re.search(b'/OpenAction\\b', content, re.IGNORECASE) else 0
        has_aa_trigger = 1 if re.search(b'/AA\\b', content, re.IGNORECASE) else 0 # Auto Action

        # 3. Embedded attachment structures
        has_embedded_files = 1 if re.search(b'/EmbeddedFiles\\b', content, re.IGNORECASE) else 0

        # 4. Count external URI redirections
        urls_count = len(re.findall(b'/URI\\b', content, re.IGNORECASE))

        # 5. Total structural objects count
        objects_count = len(re.findall(b'\\b\\d+\\s+\\d+\\s+obj\\b', content, re.IGNORECASE))

        # 6. Encrypted or compressed stream count
        streams_count = len(re.findall(b'\\bstream\\b', content, re.IGNORECASE))

        # 7. Scan for other high-risk indicators like vulnerabilities
        suspicious_keywords = [b'/AcroForm', b'/XFA', b'/Colors > 2^24', b'/RichMedia']
        suspicious_keywords_count = sum(1 for kw in suspicious_keywords if kw in content)

        return {
            'has_js': has_js,
            'has_javascript': has_javascript,
            'has_launch': has_launch,
            'has_openaction': has_openaction,
            'has_aa_trigger': has_aa_trigger,
            'has_embedded_files': has_embedded_files,
            'urls_count': urls_count,
            'objects_count': objects_count,
            'streams_count': streams_count,
            'suspicious_keywords_count': suspicious_keywords_count
        }

    except Exception as e:
        print(f"PDF static analyzer exception: {e}")
        return features
