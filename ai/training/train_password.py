import os
import sys
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report, confusion_matrix

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.password_features import extract_password_features

def generate_synthetic_password_dataset():
    """
    Synthesize password candidates and classify them into 4 strength classes:
    0: Weak, 1: Medium, 2: Strong, 3: Very Strong
    """
    passwords = [
        # Weak (Class 0)
        ("123456", 0), ("password", 0), ("admin", 0), ("welcome", 0), ("letmein", 0),
        ("securai", 0), ("qwerty", 0), ("love", 0), ("soccer", 0), ("abc123", 0),
        ("hunter", 0), ("monkey", 0), ("shadow", 0), ("princess", 0), ("winter", 0),
        
        # Medium (Class 1)
        ("Pass123", 1), ("Hunter22", 1), ("Welcome@2026", 1), ("SeCuRaI_99", 1), ("G00gLe_321", 1),
        ("JohnSmith77", 1), ("Winter2025!", 1), ("SuperSec1", 1), ("LetMeIn!!", 1), ("Shadow88", 1),
        ("AdminSecure9", 1), ("SummerDay15", 1), ("DragonFly3", 1), ("SweetPeach7", 1), ("LaptopCode4", 1),
        
        # Strong (Class 2)
        ("P@ssw0rd_9876", 2), ("XyZ_981!qAz", 2), ("SecurePassword#2026", 2), ("CyberSec*Expert#1", 2), ("K3rnel_P@nic_99", 2),
        ("B1ue_Skies_Always!", 2), ("@ntigravity_9461", 2), ("Drizzle_Postgres_3000", 2), ("F1re_Wa11_Active!", 2), ("Malware_Buster_9", 2),
        ("Hacker_Stopper_2026", 2), ("Shadow_Broker_11!!", 2), ("Zero_Day_Blocked_!", 2), ("Phishing_Alert_99#", 2), ("Data_Shield_Active", 2),
        
        # Very Strong (Class 3)
        ("Correct-Horse-Battery-Staple-2026", 3), ("S3cur1ty_N3tw0rk_C0rt3x_G3m1n1!", 3), ("Crypto-Graphy-SecurAI-9461-Alpha", 3),
        ("Sky-Blue-Ocean-Sunset-25-November!", 3), ("Zero_Trust_Architecture_SecurAI_3.5", 3), ("Vulnerabilities-Audited-Successfully-MFA", 3),
        ("Antigravity-Cortex-Model-Gemini-Deploy", 3), ("Digital-Signatures-Valid-Certificates-2026", 3), ("Threat-Intel-Synthesized-Scenarios-OK", 3),
        ("Phishing-Protection-Active-Headers-Secure", 3), ("Database-Schemas-Secured-Encrypted-Fields", 3), ("Quantum-Cryptography-Keys-Generated-2026", 3)
    ]
    
    records = []
    for pwd, label in passwords:
        features = extract_password_features(pwd)
        features['label'] = label
        records.append(features)
        
    return pd.DataFrame(records)

def train_and_save():
    print("====================================================")
    print("MODULE 3: TRAINING PASSWORD POSTURE CLASSIFIER")
    print("====================================================")
    
    # 1. Load Data
    print("[1/5] Synthesizing password metrics and extracting features...")
    df = generate_synthetic_password_dataset()
    print(f"Dataset generated. Size: {df.shape}")
    
    X = df.drop(columns=['label'])
    y = df['label']
    
    # 2. Split (80% / 20%)
    print("[2/5] Creating 80/20 train-test split partitions...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)
    
    # 3. Model Training & Comparison
    print("[3/5] Compiling and scoring Decision Tree vs Random Forest...")
    
    # Model A: Decision Tree
    dt_clf = DecisionTreeClassifier(max_depth=5, random_state=42)
    dt_clf.fit(X_train, y_train)
    dt_preds = dt_clf.predict(X_test)
    dt_acc = accuracy_score(y_test, dt_preds)
    
    # Model B: Random Forest
    rf_clf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_clf.fit(X_train, y_train)
    rf_preds = rf_clf.predict(X_test)
    rf_acc = accuracy_score(y_test, rf_preds)
    
    print(f"Decision Tree Classifier Accuracy: {dt_acc:.4f}")
    print(f"Random Forest Classifier Accuracy: {rf_acc:.4f}")
    
    if rf_acc >= dt_acc:
        best_model = rf_clf
        best_preds = rf_preds
        model_name = "Random Forest Classifier"
    else:
        best_model = dt_clf
        best_preds = dt_preds
        model_name = "Decision Tree Classifier"
        
    print(f"Selected Champion Password Model: {model_name}")
    
    # 4. Evaluation
    print("[4/5] Executing performance diagnostics report...")
    acc = accuracy_score(y_test, best_preds)
    prec = precision_score(y_test, best_preds, average='weighted', zero_division=0)
    rec = recall_score(y_test, best_preds, average='weighted', zero_division=0)
    f1 = f1_score(y_test, best_preds, average='weighted', zero_division=0)
    
    print("\n--- MODEL METRICS ---")
    print(f"Accuracy:  {acc*100:.2f}%")
    print(f"Precision: {prec*100:.2f}%")
    print(f"Recall:    {rec*100:.2f}%")
    print(f"F1 Score:  {f1*100:.2f}%")
    
    print("\n--- CONFUSION MATRIX ---")
    print(confusion_matrix(y_test, best_preds))
    
    print("\n--- CLASSIFICATION REPORT (0: Weak, 1: Medium, 2: Strong, 3: Very Strong) ---")
    print(classification_report(y_test, best_preds, zero_division=0))
    
    # 5. Save Model
    print("\n[5/5] Exporting password classifier to disk...")
    os.makedirs(os.path.abspath(os.path.join(os.path.dirname(__file__), '../models')), exist_ok=True)
    model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/password_model.joblib'))
    joblib.dump(best_model, model_path)
    print(f"Saved successfully to: {model_path}")
    print("====================================================\n")

if __name__ == '__main__':
    train_and_save()
