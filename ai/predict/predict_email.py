import os
import sys
import joblib

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.email_features import clean_and_tokenize, extract_email_metadata

# Path to the saved model
MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/email_model.joblib'))

# List of suspicious phrases to highlight in predictions
ALARM_PHRASES = [
    'immediate action', 'suspended due to', 'verify your account', 'unauthorized login',
    'reset your password', 'wire transfer', 'claim your prize', 'winner of a', 'click here to',
    'urgent security', 'compromised credentials', 'billing update', 'failure to respond'
]

def predict_email_safety(email_text: str) -> dict:
    """
    Predict whether an email is Safe, Spam, or Phishing.
    Returns prediction status, confidence score, and highlighted security alerts.
    """
    metadata = extract_email_metadata(email_text)
    
    # 1. Fallback heuristic if model doesn't exist
    if not os.path.exists(MODEL_PATH):
        score = 0
        status = "Safe"
        reasons = []
        
        if metadata['links_count'] > 2:
            score += 20
            reasons.append("High quantity of hyperlinks")
        if metadata['urgent_word_count'] > 0:
            score += 35
            reasons.append("Urgent time-sensitive tone")
        if metadata['spoof_indicators'] > 0:
            score += 30
            reasons.append("Pre-formed phishing structural phrases")
        if metadata['all_caps_count'] >= 3:
            score += 15
            reasons.append("Exaggerated capitalizations")

        if score >= 60:
            status = "Dangerous" # Phishing
        elif score >= 20:
            status = "Suspicious" # Spam
            
        highlighted = []
        for phrase in ALARM_PHRASES:
            if phrase in email_text.lower():
                highlighted.append(phrase)

        return {
            'prediction': status,
            'risk_score': min(100, score),
            'confidence': 80.0,
            'highlighted_text': highlighted if highlighted else ["None"],
            'explanation': reasons if reasons else ["Clear content. No email phishing vectors spotted."],
            'metadata': metadata,
            'model_source': 'Heuristic Fallback Engine'
        }

    try:
        # 2. Scikit-learn Pipeline Inference
        pipeline = joblib.load(MODEL_PATH)
        
        # Simple NLP cleanup
        clean_text = " ".join(clean_and_tokenize(email_text))
        
        # Predict class (0: Safe, 1: Spam, 2: Phishing)
        pred_class = int(pipeline.predict([clean_text])[0])
        
        # Probabilities
        if hasattr(pipeline, "predict_proba"):
            proba = pipeline.predict_proba([clean_text])[0]
            confidence = float(proba[pred_class] * 100)
            # Risk is a combination of spam (class 1) and phishing (class 2) probabilities
            risk_score = float((proba[1] * 0.3 + proba[2] * 1.0) * 100)
        else:
            confidence = 90.0
            risk_score = 100.0 if pred_class == 2 else (40.0 if pred_class == 1 else 0.0)

        # Status text mapping
        status = "Safe"
        if pred_class == 1:
            status = "Suspicious" # Spam
        elif pred_class == 2:
            status = "Dangerous" # Phishing

        # Locate highlighted alarm phrases present in email
        highlighted = []
        for phrase in ALARM_PHRASES:
            if phrase in email_text.lower():
                highlighted.append(phrase)

        # Build analysis list
        reasons = []
        if pred_class == 2:
            reasons.append("Classified as phishing due to highly deceptive language structures.")
        elif pred_class == 1:
            reasons.append("Spam markers detected (unsolicited commercial phrases).")
        else:
            reasons.append("Natural text flow consistent with safe business correspondence.")

        if metadata['links_count'] > 0:
            reasons.append(f"Contains {metadata['links_count']} embedded link(s).")
        if metadata['urgent_word_count'] > 0:
            reasons.append("Urgent language signatures were recognized.")

        return {
            'prediction': status,
            'risk_score': round(risk_score, 1),
            'confidence': round(confidence, 1),
            'highlighted_text': highlighted if highlighted else ["None"],
            'explanation': reasons,
            'metadata': metadata,
            'model_source': 'NLP TF-IDF Pipeline (Naive Bayes/Logistic)'
        }

    except Exception as e:
        print(f"Exception during email model inference: {e}")
        return {
            'prediction': "Error",
            'risk_score': 50.0,
            'confidence': 0.0,
            'highlighted_text': [],
            'explanation': [f"Inference exception: {str(e)}"],
            'metadata': metadata,
            'model_source': 'Error'
        }
