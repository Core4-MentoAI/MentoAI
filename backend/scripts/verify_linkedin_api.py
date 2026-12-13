"""Verify the imported opportunity listing over loopback HTTP against configured DB."""
import os
import socket
import subprocess
import sys
import time
from pathlib import Path
import httpx

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    command = [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(port)]
    process = subprocess.Popen(command, cwd=ROOT, env=os.environ.copy(), stdout=subprocess.PIPE,
                               stderr=subprocess.STDOUT, text=True)
    base = f"http://127.0.0.1:{port}"
    try:
        last_error = None
        for _ in range(100):
            if process.poll() is not None:
                break
            try:
                with httpx.Client(trust_env=False, timeout=10) as client:
                    response = client.get(base + "/api/v1/internships", params={"work_type": "INTERNSHIP", "limit": 2})
                if response.status_code == 200:
                    rows = response.json()
                    if not any(row.get("source_dataset") == "linkedin_job_postings_2024" and row.get("is_historical") for row in rows):
                        raise RuntimeError("No imported historical internship was returned on the first page")
                    print(f"HTTP {response.status_code}; filtered internship total={response.headers.get('X-Total-Count')}; page rows={len(rows)}")
                    print("Imported historical listing is retrievable over HTTP.")
                    return 0
                last_error = f"HTTP {response.status_code}: {response.text[:300]}"
            except (httpx.HTTPError, RuntimeError) as exc:
                last_error = str(exc)
            time.sleep(0.2)
        logs = process.stdout.read() if process.stdout else ""
        print(f"Dataset API verification failed: {last_error}\n{logs}", file=sys.stderr)
        return 1
    finally:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


if __name__ == "__main__":
    raise SystemExit(main())
