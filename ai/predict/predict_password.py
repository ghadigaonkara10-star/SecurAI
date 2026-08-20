import os
import sys
import joblib

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.password_features import extract_password_features

# Path to saved model
MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/password_model.joblib'))

def estimate_brute_force_time(length: int, entropy: float) -> str:
    """Provide a highly intuitive estimate of cryptographic cracking complexity."""
    if length < 6:
        return "Instantaneous"
    elif length < 8:
        return "3 Seconds"
    elif length < 10:
        if entropy < 40:
            return "4 Minutes"
        return "12 Hours"
    elif length < 12:
        if entropy < 50:
            return "3 Weeks"
        return "4 Months"
    elif length < 15:
        if entropy < 65:
            return "15 Years"
        return "2,500 Years"
    else:
        return "Exponential Trillions of Years"

def predict_password_strength(password: str) -> dict:
    """
    Predict password safety class (Weak, Medium, Strong, Very Strong).
    Returns class prediction, numeric score, crack time estimate, and layout suggestions.
    """
    features = extract_password_features(password)
    
    # 1. Heuristic fallbacks if model is not generated yet
    if not os.path.exists(MODEL_PATH):
        score = 0
        if features['length'] >= 8: score += 20
        if features['length'] >= 12: score += 20
        if features['uppercase_count'] > 0: score += 15
        if features['lowercase_count'] > 0: score += 15
        if features['numeric_count'] > 0: score += 15
        if features['symbol_count'] > 0: score += 15
        if features['has_dictionary_word'] == 1: score -= 30
        
        score = max(0, min(100, score))
        
        status = "Weak"
        if score >= 80:
            status = "Very Strong"
        elif score >= 60:
            status = "Strong"
        elif score >= 35:
            status = "Medium"
            
        suggestions = []
        if features['length'] < 12:
            suggestions.append("Lengthen password beyond 12 characters.")
        if features['symbol_count'] == 0:
            suggestions.append("Insert special symbols (e.g., @, !, #).")
        if features['has_dictionary_word'] == 1:
            suggestions.append("Avoid common dictionary words.")

        return {
            'prediction': status,
            'risk_score': round(100 - score, 1),
            'confidence': 80.0,
            'estimated_crack_time': estimate_brute_force_time(features['length'], features['entropy']),
            'suggestions': suggestions if suggestions else ["Outstanding. Secure posture."],
            'features': features,
            'model_source': 'Heuristic Fallback Engine'
        }

    try:
        # 2. Decision Tree / Random Forest Classification
        model = joblib.load(MODEL_PATH)
        
        feature_names = ['length', 'uppercase_count', 'lowercase_count', 'numeric_count', 
                         'symbol_count', 'consecutive_repeats', 'max_duplicate_frequency', 
                         'has_dictionary_word', 'entropy']
        
        vector = [[features[col] for col in feature_names]]
        
        # Predict Class (0: Weak, 1: Medium, 2: Strong, 3: Very Strong)
        pred_class = int(model.predict(vector)[0])
        
        # Estimate Confidence
        if hasattr(model, "predict_proba"):
            proba = model.predict_proba(vector)[0]
            confidence = float(proba[pred_class] * 100)
        else:
            confidence = 90.0

        classes_map = {
            0: "Weak",
            1: "Medium",
            2: "Strong",
            3: "Very Strong"
        }
        
        status = classes_map.get(pred_class, "Weak")
        
        # Risk score calculation
        # 0: 95% risk, 1: 65% risk, 2: 25% risk, 3: 1% risk
        risk_map = {0: 95.0, 1: 65.0, 2: 25.0, 3: 1.0}
        risk_score = risk_map[pred_class]

        suggestions = []
        if features['length'] < 12:
            suggestions.append("Increase character length to at least 12 characters.")
        if features['symbol_count'] == 0:
            suggestions.append("Incorporate symbols such as !, $, ?, #.")
        if features['numeric_count'] == 0:
            suggestions.append("Incorporate numeric sequences.")
        if features['has_dictionary_word'] == 1:
            suggestions.append("Replace common vocab words with randomized blocks.")

        if not suggestions:
            suggestions = ["Password posture conforms to strong enterprise standards."]

        return {
            'prediction': status,
            'risk_score': risk_score,
            'confidence': round(confidence, 1),
            'estimated_crack_time': estimate_brute_force_time(features['length'], features['entropy']),
            'suggestions': suggestions,
            'features': features,
            'model_source': 'Supervised Machine Learning Classifier'
        }

    except Exception as e:
        print(f"Exception during password model inference: {e}")
        return {
            'prediction': "Weak",
            'risk_score': 90.0,
            'confidence': 50.0,
            'estimated_crack_time': "Instant",
            'suggestions': [f"Inference error: {str(e)}"],
            'features': features,
            'model_source': 'Error'
        }
