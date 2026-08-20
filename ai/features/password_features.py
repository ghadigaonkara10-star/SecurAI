import re
import math
from collections import Counter

# Set of top common/predictable password components or dictionary words
COMMON_DICTIONARY_WORDS = {
    'password', 'qwerty', 'admin', 'welcome', 'login', 'security', 'letmein', 
    'securai', 'secret', 'master', 'shadow', 'cyber', 'hunter', 'football',
    'monkey', 'dragon', 'baseball', 'princess', 'spring', 'summer', 'autumn', 'winter'
}

def calculate_entropy(password: str) -> float:
    """Calculate the theoretical character set entropy of the password."""
    if not password:
        return 0.0
    
    # Determine the pool size based on character variety
    pool_size = 0
    if re.search(r'[a-z]', password):
        pool_size += 26
    if re.search(r'[A-Z]', password):
        pool_size += 26
    if re.search(r'[0-9]', password):
        pool_size += 10
    if re.search(r'[^A-Za-z0-9]', password):
        pool_size += 32 # Standard special chars list
        
    if pool_size == 0:
        return 0.0
        
    # Calculate Shannon Entropy
    # length * log2(pool_size)
    return len(password) * math.log2(pool_size)

def extract_password_features(password: str) -> dict:
    """
    Extract key features for password strength prediction.
    """
    if not password:
        password = ""

    length = len(password)
    
    # Character classes
    uppercase_count = sum(1 for c in password if c.isupper())
    lowercase_count = sum(1 for c in password if c.islower())
    numeric_count = sum(1 for c in password if c.isdigit())
    symbol_count = sum(1 for c in password if not c.isalnum())

    # Repeated characters (consecutive duplicates or absolute frequency)
    consecutive_repeats = sum(1 for i in range(len(password) - 1) if password[i] == password[i+1])
    char_distribution = Counter(password)
    max_duplicate_frequency = max(char_distribution.values()) if char_distribution else 0

    # Presence of dictionary words (substring scan)
    has_dictionary_word = 0
    for word in COMMON_DICTIONARY_WORDS:
        if word in password.lower():
            has_dictionary_word = 1
            break

    # Shannon Character Entropy
    entropy = calculate_entropy(password)

    return {
        'length': length,
        'uppercase_count': uppercase_count,
        'lowercase_count': lowercase_count,
        'numeric_count': numeric_count,
        'symbol_count': symbol_count,
        'consecutive_repeats': consecutive_repeats,
        'max_duplicate_frequency': max_duplicate_frequency,
        'has_dictionary_word': has_dictionary_word,
        'entropy': entropy
    }
