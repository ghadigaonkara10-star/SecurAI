import os
import sys
import joblib

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.url_features import extract_url_features

# Path to the saved model
MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/url_model.joblib'))

def predict_url_safety(url: str) -> dict:
    """
    Predict whether a URL is Safe, Suspicious, or Malicious/Phishing.
    Returns prediction, risk score, confidence, and feature explanations.
    """
    # 1. Extract features
    features = extract_url_features(url)
    
    # 2. Check if model exists, if not use a high-fidelity heuristic fallback
    if not os.path.exists(MODEL_PATH):
        # Fallback Heuristics
        score = 0
        reasons = []
        if features['is_https'] == 0:
            score += 25
            reasons.append("Insecure connection protocol (HTTP)")
        if features['keywords_count'] > 0:
            score += 30
            reasons.append("Suspicious keyword match detected")
        if features['dots_count'] >= 3:
            score += 15
            reasons.append("High number of subdomains or dots")
        if features['entropy'] > 4.5:
            score += 15
            reasons.append("High URL entropy (possible randomness)")
        if features['length'] > 75:
            score += 15
            reasons.append("Abnormally long URL string")
            
        status = "Safe"
        if score >= 60:
            status = "Dangerous"
        elif score >= 25:
            status = "Suspicious"
            
        return {
            'prediction': status,
            'risk_score': min(100, score),
            'confidence': 85.0,
            'explanation': reasons if reasons else ["Standard structural properties. No risk markers triggered."],
            'features': features,
            'model_source': 'Heuristic Fallback Engine (Model compiling)'
        }

    try:
        # Load scikit-learn model
        model = joblib.load(MODEL_PATH)
        
        # Prepare feature vector
        feature_names = ['length', 'domain_length', 'dots_count', 'hyphens_count', 
                         'special_chars_count', 'is_https', 'has_ip', 'subdomains_count', 
                         'entropy', 'keywords_count']
        
        vector = [[features[col] for col in feature_names]]
        
        # Predict
        pred_class = int(model.predict(vector)[0])
        
        # Estimate probability/confidence
        if hasattr(model, "predict_proba"):
            proba = model.predict_proba(vector)[0]
            confidence = float(proba[pred_class] * 100)
            # Risk score is probability of being malicious (class 1)
            risk_score = float(proba[1] * 100)
        else:
            confidence = 90.0
            risk_score = 100.0 if pred_class == 1 else 0.0

        # Map prediction status
        status = "Dangerous" if pred_class == 1 else "Safe"
        if 20 <= risk_score < 60:
            status = "Suspicious"

        # Generate explanatory metrics
        reasons = []
        if features['is_https'] == 0:
            reasons.append("Missing HTTPS encryption protocol")
        if features['keywords_count'] > 0:
            reasons.append(f"Contains suspicious keywords (matched: {features['keywords_count']})")
        if features['dots_count'] >= 3:
            reasons.append("Unusual number of dots/subdomains")
        if features['entropy'] > 4.2:
            reasons.append("High textual entropy indicates randomized path names")
        if features['length'] > 70:
            reasons.append("Long URL string might attempt to mask hostnames")

        if not reasons:
            reasons = ["Structural metrics within acceptable limits."]

        return {
            'prediction': status,
            'risk_score': round(risk_score, 1),
            'confidence': round(confidence, 1),
            'explanation': reasons,
            'features': features,
            'model_source': 'Scikit-Learn Random Forest'
        }
    except Exception as e:
        print(f"Exception during URL model inference: {e}")
        return {
            'prediction': "Error",
            'risk_score': 50.0,
            'confidence': 0.0,
            'explanation': [f"Inference exception: {str(e)}"],
            'features': features,
            'model_source': 'Error'
        }
