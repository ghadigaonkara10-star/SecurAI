import os
import sys
import subprocess

def run_script(script_path):
    print(f"\n>>> Running: {script_path}...")
    abs_path = os.path.abspath(os.path.join(os.path.dirname(__file__), script_path))
    result = subprocess.run([sys.executable, abs_path], capture_output=True, text=True)
    if result.returncode == 0:
        print(result.stdout)
        print(f"[{script_path}] Completed successfully!\n")
    else:
        print(f"[{script_path}] Failed with code {result.returncode}")
        print("STDOUT:")
        print(result.stdout)
        print("STDERR:")
        print(result.stderr)

def main():
    print("====================================================")
    print("SECURAI - AI MACHINE LEARNING TRAINING SUITE ENGINE")
    print("====================================================")
    
    # List of training modules
    scripts = [
        'train_url.py',
        'train_email.py',
        'train_password.py',
        'train_malware.py',
        'train_pdf.py',
        'train_qr.py'
    ]
    
    for s in scripts:
        run_script(s)
        
    print("====================================================")
    print("SECURAI AI MODELS PREPARATION COMPLETELY DONE!")
    print("====================================================")

if __name__ == '__main__':
    main()
