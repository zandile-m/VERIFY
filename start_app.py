import subprocess
import sys
import time
import os
import signal

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = root_dir
    frontend_dir = os.path.join(root_dir, "frontend")

    print("=" * 60)
    print("  VERIFY - AI Digital Safety & Fraud Prevention Platform")
    print("  Tagline: Verify before you trust.")
    print("  Principle: STOP. CHECK. VERIFY.")
    print("=" * 60)
    print("\nStarting Backend FastAPI Server on http://localhost:8000 ...")

    backend_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
        cwd=backend_dir
    )

    time.sleep(2)

    print("Starting Frontend Vite Dev Server on http://localhost:5173 ...\n")
    frontend_proc = subprocess.Popen(
        ["npm", "run", "dev", "--", "--host"],
        cwd=frontend_dir,
        shell=True
    )

    print("\n[OK] VERIFY is live!")
    print("  -> Web Application: http://localhost:5173")
    print("  -> API Documentation: http://localhost:8000/docs")
    print("\nPress Ctrl+C to terminate both servers.\n")

    try:
        backend_proc.wait()
        frontend_proc.wait()
    except KeyboardInterrupt:
        print("\nShutting down VERIFY services...")
        backend_proc.terminate()
        frontend_proc.terminate()
        sys.exit(0)

if __name__ == "__main__":
    main()
