import os
import sys
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report, confusion_matrix

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.url_features import extract_url_features

def generate_synthetic_url_dataset():
    """Programmatically generate a balanced dataset of safe and malicious URLs."""
    safe_urls = [
        "https://www.google.com", "https://www.github.com/profile", "https://news.ycombinator.com",
        "https://www.wikipedia.org/wiki/Computer_science", "https://www.amazon.com/gp/cart",
        "https://www.nytimes.com", "https://www.linkedin.com/feed", "https://www.microsoft.com/en-us",
        "https://stackoverflow.com/questions", "https://www.netflix.com/browse", "https://medium.com",
        "https://www.reddit.com/r/technology", "https://www.apple.com/macbook", "https://www.spotify.com",
        "https://www.zoom.us/join", "https://www.dropbox.com/home", "https://www.slack.com",
        "https://www.canva.com/templates", "https://www.nike.com", "https://www.adobe.com"
    ]
    
    suspicious_phishing_urls = [
        "http://paypal-verify-secure-update.com/login", "http://login.secure-bank-login.com",
        "http://verify-account-security-alert.xyz", "http://free-gift-card-reward-portal.info",
        "http://net-flix-signin-verification.top", "http://amazon-prime-refund-assistance.net",
        "http://verification-support-microsoft.org", "http://unauthorized-google-sign-in.cn",
        "http://facebook-security-recovery-center.cc", "http://chase-bank-verify-access.club",
        "http://wells-fargo-card-activation.online", "http://steam-community-free-game.tech",
        "http://secure-login-assist.biz", "http://credential-renewal-portal.ru",
        "http://apple-id-suspended-verify.co", "http://blockchain-wallet-login-recovery.space",
        "http://dhl-package-delivery-tracking-update.xyz", "http://office365-login-exchange-mail.com",
        "http://meta-mask-seed-recovery.net", "http://dropbox-shared-document-viewer.org"
    ]
    
    records = []
    # Class labels: 0 for Safe, 1 for Suspicious/Phishing
    for url in safe_urls:
        features = extract_url_features(url)
        features['label'] = 0
        records.append(features)
        
    for url in suspicious_phishing_urls:
        features = extract_url_features(url)
        features['label'] = 1
        records.append(features)
        
    return pd.DataFrame(records)

def train_and_save():
    print("====================================================")
    print("MODULE 1: TRAINING URL SCANNER MACHINE LEARNING MODEL")
    print("====================================================")
    
    # 1. Generate / Process dataset
    print("[1/5] Synthesizing URL security training dataset...")
    df = generate_synthetic_url_dataset()
    print(f"Dataset generated successfully. Dimensions: {df.shape}")
    
    X = df.drop(columns=['label'])
    y = df['label']
    
    # 2. Train-Test Split (80% / 20%)
    print("[2/5] Performing 80/20 train-test split...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)
    
    # 3. Model Training & Comparison
    print("[3/5] Instantiating and comparing classifiers...")
    
    # Model A: Random Forest
    rf_clf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_clf.fit(X_train, y_train)
    rf_preds = rf_clf.predict(X_test)
    rf_acc = accuracy_score(y_test, rf_preds)
    
    # Model B: Gradient Boosting
    gb_clf = GradientBoostingClassifier(n_estimators=100, random_state=42)
    gb_clf.fit(X_train, y_train)
    gb_preds = gb_clf.predict(X_test)
    gb_acc = accuracy_score(y_test, gb_preds)
    
    print(f"Random Forest Accuracy: {rf_acc:.4f}")
    print(f"Gradient Boosting Accuracy: {gb_acc:.4f}")
    
    # Select best model
    if rf_acc >= gb_acc:
        best_model = rf_clf
        best_preds = rf_preds
        model_name = "Random Forest Classifier"
    else:
        best_model = gb_clf
        best_preds = gb_preds
        model_name = "Gradient Boosting Classifier"
        
    print(f"Selected Champion Model: {model_name}")
    
    # 4. Evaluation Metrics
    print("[4/5] Computing diagnostic performance evaluation...")
    acc = accuracy_score(y_test, best_preds)
    prec = precision_score(y_test, best_preds)
    rec = recall_score(y_test, best_preds)
    f1 = f1_score(y_test, best_preds)
    
    print("\n--- MODEL METRICS ---")
    print(f"Accuracy:  {acc*100:.2f}%")
    print(f"Precision: {prec*100:.2f}%")
    print(f"Recall:    {rec*100:.2f}%")
    print(f"F1 Score:  {f1*100:.2f}%")
    
    print("\n--- CONFUSION MATRIX ---")
    print(confusion_matrix(y_test, best_preds))
    
    print("\n--- CLASSIFICATION REPORT ---")
    print(classification_report(y_test, best_preds))
    
    # Print feature importances
    if hasattr(best_model, 'feature_importances_'):
        importances = best_model.feature_importances_
        indices = np.argsort(importances)[::-1]
        print("--- FEATURE IMPORTANCE ANALYSIS ---")
        for i, idx in enumerate(indices):
            print(f"{i+1}. {X.columns[idx]}: {importances[idx]:.4f}")
            
    # 5. Save Model
    print("\n[5/5] Exporting trained champion model to disk...")
    os.makedirs(os.path.abspath(os.path.join(os.path.dirname(__file__), '../models')), exist_ok=True)
    model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/url_model.joblib'))
    joblib.dump(best_model, model_path)
    print(f"Saved successfully to: {model_path}")
    print("====================================================\n")

if __name__ == '__main__':
    train_and_save()
