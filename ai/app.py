import os
import sys
import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

# Insert root path to make local imports work
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

# Import prediction functions
from ai.predict.predict_url import predict_url_safety
from ai.predict.predict_email import predict_email_safety
from ai.predict.predict_password import predict_password_strength
from ai.predict.predict_malware import predict_malware_safety
from ai.predict.predict_pdf import predict_pdf_safety
from ai.predict.predict_qr import predict_qr_safety

# Import MongoDB logging utility
from ai.utils.db import save_prediction_log

app = Flask(__name__)
# Enable CORS so our Node.js server can securely fetch prediction payloads
CORS(app)

# Default model versioning
MODEL_VERSION = "1.0.0"

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
        "modelVersion": MODEL_VERSION,
        "featuresEnabled": ["url", "email", "password", "malware", "pdf", "qr"]
    })

@app.route('/scan/url', methods=['POST'])
def scan_url():
    data = request.get_json() or {}
    url = data.get('url')
    user_id = request.headers.get('X-User-Id') or data.get('userId')
    
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
        
    try:
        res = predict_url_safety(url)
        # Log prediction to MongoDB
        save_prediction_log(
            user_id=user_id,
            scan_type="url",
            prediction=res['prediction'],
            confidence=res['confidence'],
            risk_score=res['risk_score'],
            details=res['features'],
            model_version=MODEL_VERSION
        )
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": f"URL scan failed: {str(e)}"}), 500

@app.route('/scan/email', methods=['POST'])
def scan_email():
    data = request.get_json() or {}
    email_text = data.get('emailText') or data.get('email')
    user_id = request.headers.get('X-User-Id') or data.get('userId')
    
    if not email_text:
        return jsonify({"error": "Email text body is required"}), 400
        
    try:
        res = predict_email_safety(email_text)
        # Log prediction to MongoDB
        save_prediction_log(
            user_id=user_id,
            scan_type="email",
            prediction=res['prediction'],
            confidence=res['confidence'],
            risk_score=res['risk_score'],
            details=res['metadata'],
            model_version=MODEL_VERSION
        )
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": f"Email scan failed: {str(e)}"}), 500

@app.route('/scan/password', methods=['POST'])
def scan_password():
    data = request.get_json() or {}
    password = data.get('password')
    user_id = request.headers.get('X-User-Id') or data.get('userId')
    
    if not password:
        return jsonify({"error": "Password input parameter is required"}), 400
        
    try:
        res = predict_password_strength(password)
        # Log prediction to MongoDB
        save_prediction_log(
            user_id=user_id,
            scan_type="password",
            prediction=res['prediction'],
            confidence=res['confidence'],
            risk_score=res['risk_score'],
            details=res['features'],
            model_version=MODEL_VERSION
        )
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": f"Password strength verification failed: {str(e)}"}), 500

@app.route('/scan/file', methods=['POST'])
def scan_file():
    user_id = request.headers.get('X-User-Id') or request.form.get('userId')
    
    # Check if a physical file was uploaded via multipart/form-data
    if 'file' in request.files:
        uploaded_file = request.files['file']
        # Secure the file and save temporary metadata
        filename = uploaded_file.filename
        temp_path = os.path.join('/tmp', filename)
        uploaded_file.save(temp_path)
        
        try:
            res = predict_malware_safety(file_path=temp_path)
            # Remove temp file
            if os.path.exists(temp_path):
                os.remove(temp_path)
        except Exception as e:
            if os.path.exists(temp_path):
                os.remove(temp_path)
            return jsonify({"error": f"File static analysis error: {str(e)}"}), 500
            
    else:
        # Otherwise fallback to parsing standard JSON metadata
        data = request.get_json() or {}
        filename = data.get('fileName')
        file_size = data.get('fileSize', '500')
        mime_type = data.get('mimeType', 'application/octet-stream')
        
        if not filename:
            return jsonify({"error": "No file uploaded and no fileName metadata provided"}), 400
            
        res = predict_malware_safety(file_path="", virtual_meta={"fileName": filename, "fileSize": file_size, "mimeType": mime_type})
        
    try:
        # Log prediction to MongoDB
        save_prediction_log(
            user_id=user_id,
            scan_type="malware",
            prediction=res['prediction'],
            confidence=res['confidence'],
            risk_score=res['risk_score'],
            details=res['features'],
            model_version=MODEL_VERSION
        )
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": f"Malware scanner failed: {str(e)}"}), 500

@app.route('/scan/pdf', methods=['POST'])
def scan_pdf():
    user_id = request.headers.get('X-User-Id') or request.form.get('userId')
    
    # Check if physical PDF file uploaded
    if 'file' in request.files:
        uploaded_file = request.files['file']
        filename = uploaded_file.filename
        temp_path = os.path.join('/tmp', filename)
        uploaded_file.save(temp_path)
        
        try:
            res = predict_pdf_safety(file_path=temp_path)
            if os.path.exists(temp_path):
                os.remove(temp_path)
        except Exception as e:
            if os.path.exists(temp_path):
                os.remove(temp_path)
            return jsonify({"error": f"PDF static parsing error: {str(e)}"}), 500
    else:
        # Fallback to JSON metadata scan
        data = request.get_json() or {}
        filename = data.get('fileName')
        file_size = data.get('fileSize', '200')
        
        if not filename:
            return jsonify({"error": "No PDF file uploaded and no fileName metadata provided"}), 400
            
        res = predict_pdf_safety(file_path="", virtual_meta={"fileName": filename, "fileSize": file_size})

    try:
        # Log prediction to MongoDB
        save_prediction_log(
            user_id=user_id,
            scan_type="pdf",
            prediction=res['prediction'],
            confidence=res['confidence'],
            risk_score=res['risk_score'],
            details=res['features'],
            model_version=MODEL_VERSION
        )
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": f"PDF scanner failed: {str(e)}"}), 500

@app.route('/scan/qr', methods=['POST'])
def scan_qr():
    data = request.get_json() or {}
    decoded_url = data.get('decodedUrl') or data.get('payload')
    user_id = request.headers.get('X-User-Id') or data.get('userId')
    
    if not decoded_url:
        return jsonify({"error": "Decoded QR string payload is required"}), 400
        
    try:
        res = predict_qr_safety(decoded_url)
        # Log prediction to MongoDB
        save_prediction_log(
            user_id=user_id,
            scan_type="qr",
            prediction=res['prediction'],
            confidence=res['confidence'],
            risk_score=res['risk_score'],
            details=res['features'] if 'features' in res else res.get('details', {}),
            model_version=MODEL_VERSION
        )
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": f"QR scanner failed: {str(e)}"}), 500

if __name__ == '__main__':
    # Flask runs on an internal port (e.g. 5000), Express proxies to it or integrates with it!
    # Binds to localhost only for secure internal containment
    app.run(host='127.0.0.1', port=5000, debug=True)
