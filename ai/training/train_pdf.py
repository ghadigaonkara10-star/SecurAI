import os
import sys
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report, confusion_matrix

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.pdf_features import extract_pdf_features

def generate_synthetic_pdf_dataset():
    """
    Generate synthetic PDF metadata records:
    0: Safe, 1: Malicious
    """
    records = []

    # 1. Safe PDFs (Class 0)
    for i in range(25):
        records.append({
            'has_js': 0,
            'has_javascript': 0,
            'has_launch': 0,
            'has_openaction': 0,
            'has_aa_trigger': 0,
            'has_embedded_files': 0,
            'urls_count': i % 3, # Low URL counts
            'objects_count': 10 + (i * 3),
            'streams_count': 2 + (i % 4),
            'suspicious_keywords_count': 0,
            'label': 0
        })

    # 2. Malicious PDFs (Class 1)
    # Profiles: Javascript triggers, Launch actions, embedded executables, or auto actions
    for i in range(25):
        records.append({
            'has_js': 1 if (i % 2 == 0) else 0,
            'has_javascript': 1 if (i % 2 == 0 or i % 3 == 0) else 0,
            'has_launch': 1 if (i % 3 == 0) else 0,
            'has_openaction': 1 if (i % 4 == 0) else 0,
            'has_aa_trigger': 1 if (i % 5 == 0) else 0,
            'has_embedded_files': 1 if (i % 6 == 0) else 0,
            'urls_count': 3 + (i % 5),
            'objects_count': 25 + (i * 4),
            'streams_count': 8 + (i % 5),
            'suspicious_keywords_count': 1 + (i % 3),
            'label': 1
        })

    return pd.DataFrame(records)

def train_and_save():
    print("====================================================")
    print("MODULE 5: TRAINING PDF MALWARE CLASSIFIER")
    print("====================================================")
    
    # 1. Load Data
    print("[1/5] Synthesizing PDF security features...")
    df = generate_synthetic_pdf_dataset()
    print(f"Dataset generated. Size: {df.shape}")
    
    X = df.drop(columns=['label'])
    y = df['label']
    
    # 2. Split (80% / 20%)
    print("[2/5] Performing train-test splits...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)
    
    # 3. Model Training
    print("[3/5] Fitting Random Forest model on structural PDF parameters...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)
    preds = clf.predict(X_test)
    
    # 4. Evaluation
    print("[4/5] Executing diagnostics reports...")
    acc = accuracy_score(y_test, preds)
    prec = precision_score(y_test, preds)
    rec = recall_score(y_test, preds)
    f1 = f1_score(y_test, preds)
    
    print("\n--- MODEL METRICS ---")
    print(f"Accuracy:  {acc*100:.2f}%")
    print(f"Precision: {prec*100:.2f}%")
    print(f"Recall:    {rec*100:.2f}%")
    print(f"F1 Score:  {f1*100:.2f}%")
    
    print("\n--- CONFUSION MATRIX ---")
    print(confusion_matrix(y_test, preds))
    
    print("\n--- CLASSIFICATION REPORT (0: Safe, 1: Malicious) ---")
    print(classification_report(y_test, preds))
    
    # 5. Save Model
    print("\n[5/5] Exporting PDF classification model...")
    os.makedirs(os.path.abspath(os.path.join(os.path.dirname(__file__), '../models')), exist_ok=True)
    model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/pdf_model.joblib'))
    joblib.dump(clf, model_path)
    print(f"Saved successfully to: {model_path}")
    print("====================================================\n")

if __name__ == '__main__':
    train_and_save()
