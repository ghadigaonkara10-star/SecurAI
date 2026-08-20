import os
import json
import datetime
from urllib.parse import urlparse

# Optional fallback to SQLite/Local JSON file if MongoDB is unreachable
class LocalFallbackDB:
    def __init__(self, backup_filepath=None):
        if backup_filepath is None:
            # Save in datasets folder
            self.backup_filepath = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../datasets/predictions_log.jsonl'))
        else:
            self.backup_filepath = backup_filepath
        
        os.makedirs(os.path.dirname(self.backup_filepath), exist_ok=True)

    def log_prediction(self, document):
        try:
            with open(self.backup_filepath, 'a') as f:
                f.write(json.dumps(document, default=str) + '\n')
            print(f"[Local Fallback DB] Saved prediction log to local file: {self.backup_filepath}")
        except Exception as e:
            print(f"[Local Fallback DB] Failed to write backup: {e}")

    def log_version(self, document):
        try:
            versions_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../datasets/model_versions_log.jsonl'))
            with open(versions_path, 'a') as f:
                f.write(json.dumps(document, default=str) + '\n')
            print(f"[Local Fallback DB] Saved model version to local file: {versions_path}")
        except Exception as e:
            print(f"[Local Fallback DB] Failed to write backup: {e}")


# Initialize Mongo Client
MONGO_URI = os.getenv("MONGO_URI") or os.getenv("MONGODB_URI")
db_client = None
mongo_db = None
fallback_db = LocalFallbackDB()

if MONGO_URI:
    try:
        from pymongo import MongoClient
        print(f"[MongoDB] Connecting to instance...")
        db_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
        # Verify connection
        db_client.server_info()
        mongo_db = db_client.get_database("securai")
        print("[MongoDB] Successfully connected and initialized database 'securai'.")
    except Exception as e:
        print(f"[MongoDB] Connection failed: {e}. Defaulting to backup logger.")
        mongo_db = None
else:
    print("[MongoDB] No MONGO_URI provided in environment. Defaulting to backup logger.")


def save_prediction_log(user_id: str, scan_type: str, prediction: str, confidence: float, risk_score: float, details: dict, model_version: str = "1.0.0"):
    """
    Persist prediction records inside MongoDB collection 'predictions'.
    Saves: User ID, Prediction, Confidence, Risk Score, Time, Model Version.
    """
    document = {
        "userId": user_id or "anonymous_sandbox_user",
        "scanType": scan_type,
        "prediction": prediction,
        "confidence": confidence,
        "riskScore": risk_score,
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
        "modelVersion": model_version,
        "details": details
    }

    if mongo_db is not None:
        try:
            collection = mongo_db.get_collection("predictions")
            collection.insert_one(document)
            print(f"[MongoDB] Successfully recorded {scan_type} scan prediction.")
        except Exception as e:
            print(f"[MongoDB] Failed to write to collection: {e}. Saving to backup.")
            fallback_db.log_prediction(document)
    else:
        fallback_db.log_prediction(document)


def save_model_version_log(model_name: str, accuracy: float, precision: float, recall: float, f1: float, dataset_version: str = "v1.0.0", model_version: str = "1.0.0"):
    """
    Log model performance metrics and versions to 'model_versions' collection in MongoDB.
    """
    document = {
        "modelName": model_name,
        "modelVersion": model_version,
        "datasetVersion": dataset_version,
        "trainingDate": datetime.datetime.utcnow().isoformat() + "Z",
        "metrics": {
            "accuracy": accuracy,
            "precision": precision,
            "recall": recall,
            "f1": f1
        }
    }

    if mongo_db is not None:
        try:
            collection = mongo_db.get_collection("model_versions")
            collection.insert_one(document)
            print(f"[MongoDB] Successfully recorded model versioning metadata for: {model_name}")
        except Exception as e:
            print(f"[MongoDB] Failed to write model version metadata: {e}. Saving to backup.")
            fallback_db.log_version(document)
    else:
        fallback_db.log_version(document)
