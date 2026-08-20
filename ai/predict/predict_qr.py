import os
import sys
import joblib

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.qr_features import extract_qr_features
from ai.predict.predict_url import predict_url_safety

# Path to the saved model
MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/qr_model.joblib'))

def predict_qr_safety(payload: str) -> dict:
    """
    Decodes and scans QR code payload for security threats.
    If the QR contains a URL, it automatically cascades and analyzes it 
    via the URL Scanner.
    """
    features = extract_qr_features(payload)
    is_url = features['is_url']
    
    # 1. CASCADE SCAN: If URL, run through our specialized URL scanner
    if is_url == 1:
        url_scan_result = predict_url_safety(payload)
        url_scan_result['qr_type'] = 'URL Redirect'
        url_scan_result['decoded_text'] = payload
        url_scan_result['cascade_triggered'] = True
        return url_scan_result

    # 2. Heuristic fallback for text QR payloads
    if not os.path.exists(MODEL_PATH):
        score = 0
        reasons = []
        status = "Safe"
        
        if features['suspicious_keywords_count'] > 0:
            score += 45
            reasons.append("Suspicious scam phrases or financial fraud terms matched")
        if features['has_shell_patterns'] == 1:
            score += 50
            reasons.append("Malicious command shell / terminal instructions identified")
            
        if score >= 60:
            status = "Dangerous"
        elif score >= 20:
            status = "Suspicious"
            
        return {
            'prediction': status,
            'risk_score': min(100, score),
            'confidence': 80.0,
            'qr_type': 'Plain Text / WIFI / System Command',
            'decoded_text': payload,
            'explanation': reasons if reasons else ["Text payload analyzed. No security warnings triggered."],
            'features': features,
            'model_source': 'Heuristic Fallback Engine',
            'cascade_triggered': False
        }

    try:
        # 3. Supervised classification model
        model = joblib.load(MODEL_PATH)
        
        feature_names = ['length', 'is_url', 'suspicious_keywords_count', 
                         'has_shell_patterns', 'special_chars_count']
        
        vector = [[features[col] for col in feature_names]]
        
        # Predict class (0: Safe, 1: Suspicious, 2: Malicious)
        pred_class = int(model.predict(vector)[0])
        
        if hasattr(model, "predict_proba"):
            proba = model.predict_proba(vector)[0]
            confidence = float(proba[pred_class] * 100)
            risk_score = float((proba[1] * 0.4 + proba[2] * 1.0) * 100)
        else:
            confidence = 90.0
            risk_score = 0.0 if pred_class == 0 else (50.0 if pred_class == 1 else 95.0)

        status = "Safe"
        if pred_class == 1:
            status = "Suspicious"
        elif pred_class == 2:
            status = "Dangerous"

        reasons = []
        if pred_class == 2:
            reasons.append("Critical threat detected. Text contains command terminal instructions or malicious exploits.")
        elif pred_class == 1:
            reasons.append("Suspicious phishing phrases, crypto spam, or high-risk keywords found.")
        else:
            reasons.append("Parsed textual QR metadata is benign and does not show malicious signatures.")

        if features['has_shell_patterns'] == 1:
            reasons.append("Identified dynamic command prompt syntax (e.g., sudo, bash, rm, cmd.exe).")
        if features['suspicious_keywords_count'] > 0:
            reasons.append("Found suspicious keyword triggers (possible financial fraud patterns).")

        return {
            'prediction': status,
            'risk_score': round(risk_score, 1),
            'confidence': round(confidence, 1),
            'qr_type': 'Plain Text Metadata / WIFI',
            'decoded_text': payload,
            'explanation': reasons,
            'features': features,
            'model_source': 'Supervised QR Text Random Forest',
            'cascade_triggered': False
        }

    except Exception as e:
        print(f"Exception during QR model inference: {e}")
        return {
            'prediction': "Dangerous",
            'risk_score': 80.0,
            'confidence': 50.0,
            'qr_type': 'Plain Text Metadata',
            'decoded_text': payload,
            'explanation': [f"Inference exception: {str(e)}"],
            'features': features,
            'model_source': 'Error',
            'cascade_triggered': False
        }
