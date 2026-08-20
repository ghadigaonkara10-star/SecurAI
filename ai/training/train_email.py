import os
import sys
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report, confusion_matrix

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from ai.features.email_features import clean_and_tokenize, extract_email_metadata

def generate_synthetic_email_dataset():
    """Generate a balanced, high-fidelity dataset of Safe, Spam, and Phishing emails."""
    # Class labels: 0 for Safe, 1 for Spam, 2 for Phishing
    emails = [
        # Safe emails (0)
        ("Hey, are we still meeting for lunch at 12:30 today? Let me know.", 0),
        ("The project roadmap has been updated. Please review the architecture changes before the demo.", 0),
        ("Hi John, could you send over the Q2 financial slides by the end of the day? Thanks!", 0),
        ("Weekly team sync starting in 10 minutes in the main conference room.", 0),
        ("Here is the feedback from the client on the new UI designs. Overall, they really liked the dark theme.", 0),
        ("Happy birthday, Sarah! Hope you have a wonderful day and enjoy the cake.", 0),
        ("Thank you for subscribing to our newsletter. Your account is now active.", 0),
        ("The server maintenance was completed successfully last night. No downtime reported.", 0),
        ("Your reservation at Bistro Central is confirmed for Friday, July 24th at 7:00 PM.", 0),
        ("Your monthly electricity statement is now ready to view in your online account.", 0),
        
        # Spam emails (1)
        ("CONGRATULATIONS! You have been selected as our lucky winner of a $1000 Walmart Gift Card! Claim now!", 1),
        ("Get cheap rates on medications! No prescription needed! Safe and fast overnight shipping. BUY NOW!", 1),
        ("Earn $5000 a week working from home in your spare time! No experience required. Click to apply!", 1),
        ("Enlarge your confidence today! Special offer on wellness boosters. Limited inventory, buy online.", 1),
        ("Unlock your credit potential! Instant approvals on unsecured credit cards with zero interest rates.", 1),
        ("Lowest mortgage rates in a decade! Lock in your low payments today before interest rates spike.", 1),
        ("Hot stock alert! This penny stock is set to skyrocket 500% this week. Do not miss out on this deal.", 1),
        ("Reduce your debt by up to 60%! Free consultation with certified debt consolidation experts.", 1),
        ("Amazing travel packages to Bahamas starting at only $99! Exclusive limited time promo.", 1),
        ("Dear friend, make millions in digital currency! Secure passive income loops with our autopilot system.", 1),
        
        # Phishing emails (2)
        ("URGENT: Your Chase bank account has been suspended due to suspicious activity. Verify your identity immediately.", 2),
        ("Security Alert: Unauthorized login attempt detected from IP 192.168.1.1. Click here to secure your account.", 2),
        ("Your password for Microsoft Office 365 expires today. Please reset your password immediately here.", 2),
        ("ATTENTION: Wire transfer of $4500.00 is pending your approval. Confirm the transaction details to release funds.", 2),
        ("Verify your PayPal login details immediately to avoid permanent account termination. Complete validation form.", 2),
        ("Dear customer, your parcel delivery failed. Update your credit card details to schedule a new delivery.", 2),
        ("Google Account Recovery: Your gmail account has been compromised. Verify your security credentials now.", 2),
        ("Netflix Update: Your subscription payment failed. Click here to update your billing credentials.", 2),
        ("HR Alert: Action required on your employee benefits registration. Log in to the HR portal to confirm.", 2),
        ("Internal Security: A suspicious virus payload was detected on your machine. Install this security patch.", 2)
    ]
    
    texts, labels = zip(*emails)
    
    # Simple preprocessing of texts using tokenizer
    preprocessed_texts = [" ".join(clean_and_tokenize(t)) for t in texts]
    
    return pd.DataFrame({
        'raw_text': texts,
        'clean_text': preprocessed_texts,
        'label': labels
    })

def train_and_save():
    print("====================================================")
    print("MODULE 2: TRAINING EMAIL PHISHING CLASSIFICATION MODEL")
    print("====================================================")
    
    # 1. Load Data
    print("[1/5] Compiling and tokenizing NLP email dataset...")
    df = generate_synthetic_email_dataset()
    print(f"Dataset generated. Size: {df.shape}")
    
    X = df['clean_text']
    y = df['label']
    
    # 2. Split (80% / 20%)
    print("[2/5] Creating 80/20 train-test splits...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)
    
    # 3. Pipelines & Training
    print("[3/5] Instantiating TF-IDF NLP vectorizer and testing candidate models...")
    
    # Model A: Naive Bayes Pipeline
    nb_pipe = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2))),
        ('clf', MultinomialNB())
    ])
    nb_pipe.fit(X_train, y_train)
    nb_preds = nb_pipe.predict(X_test)
    nb_acc = accuracy_score(y_test, nb_preds)
    
    # Model B: Logistic Regression Pipeline
    lr_pipe = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2))),
        ('clf', LogisticRegression(random_state=42))
    ])
    lr_pipe.fit(X_train, y_train)
    lr_preds = lr_pipe.predict(X_test)
    lr_acc = accuracy_score(y_test, lr_preds)
    
    # Model C: Random Forest Pipeline
    rf_pipe = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2))),
        ('clf', RandomForestClassifier(n_estimators=100, random_state=42))
    ])
    rf_pipe.fit(X_train, y_train)
    rf_preds = rf_pipe.predict(X_test)
    rf_acc = accuracy_score(y_test, rf_preds)
    
    print(f"Naive Bayes Pipeline Accuracy:       {nb_acc:.4f}")
    print(f"Logistic Regression Pipeline Accuracy: {lr_acc:.4f}")
    print(f"Random Forest Pipeline Accuracy:       {rf_acc:.4f}")
    
    # Choose champion
    scores = {'Naive Bayes': (nb_pipe, nb_preds, nb_acc), 
              'Logistic Regression': (lr_pipe, lr_preds, lr_acc), 
              'Random Forest': (rf_pipe, rf_preds, rf_acc)}
    
    best_name = max(scores, key=lambda k: scores[k][2])
    best_pipe, best_preds, best_acc = scores[best_name]
    
    print(f"Selected Champion NLP Pipeline: {best_name}")
    
    # 4. Evaluation
    print("[4/5] Running model analytics metrics...")
    acc = accuracy_score(y_test, best_preds)
    prec = precision_score(y_test, best_preds, average='weighted')
    rec = recall_score(y_test, best_preds, average='weighted')
    f1 = f1_score(y_test, best_preds, average='weighted')
    
    print("\n--- MODEL METRICS (Weighted) ---")
    print(f"Accuracy:  {acc*100:.2f}%")
    print(f"Precision: {prec*100:.2f}%")
    print(f"Recall:    {rec*100:.2f}%")
    print(f"F1 Score:  {f1*100:.2f}%")
    
    print("\n--- CONFUSION MATRIX ---")
    print(confusion_matrix(y_test, best_preds))
    
    print("\n--- CLASSIFICATION REPORT (0: Safe, 1: Spam, 2: Phishing) ---")
    print(classification_report(y_test, best_preds))
    
    # 5. Save model pipeline
    print("\n[5/5] Exporting trained NLP pipeline to disk...")
    os.makedirs(os.path.abspath(os.path.join(os.path.dirname(__file__), '../models')), exist_ok=True)
    model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../models/email_model.joblib'))
    joblib.dump(best_pipe, model_path)
    print(f"Saved successfully to: {model_path}")
    print("====================================================\n")

if __name__ == '__main__':
    train_and_save()
