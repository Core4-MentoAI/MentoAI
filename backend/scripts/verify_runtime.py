"""Launch Uvicorn and verify health, Swagger, and OpenAPI over real loopback HTTP."""
import os
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    port = int(os.getenv("CAREERBRIDGE_RUNTIME_PORT", "8010"))
    cors_origin = os.getenv("CAREERBRIDGE_RUNTIME_CORS_ORIGIN", "http://localhost:5173")
    with socket.socket() as sock:
        try:
            sock.bind(("127.0.0.1", port))
        except OSError as exc:
            print(f"Cannot verify runtime command: port {port} is occupied ({exc})", file=sys.stderr)
            return 2
    with tempfile.TemporaryDirectory(prefix="careerbridge-runtime-") as tmp:
        env = os.environ.copy()
        env["DATABASE_URL"] = f"sqlite:///{(Path(tmp) / 'runtime.db').as_posix()}"
        env["UPLOAD_DIR"] = str(Path(tmp) / "uploads")
        env["JWT_SECRET_KEY"] = "runtime-verification-only-secret"
        migration = subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=ROOT,
                                   env=env, capture_output=True, text=True, timeout=30)
        if migration.returncode:
            print(migration.stdout + migration.stderr, file=sys.stderr)
            return migration.returncode
        command = [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(port)]
        process = subprocess.Popen(command, cwd=ROOT, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        base = f"http://127.0.0.1:{port}"
        try:
            last_error = None
            for _ in range(100):
                if process.poll() is not None:
                    break
                try:
                    with httpx.Client(trust_env=False, timeout=1.5) as client:
                        health = client.get(base + "/health")
                        docs = client.get(base + "/docs")
                        schema = client.get(base + "/openapi.json")
                        preflight = client.options(base + "/api/v1/auth/register", headers={
                            "Origin": cors_origin,
                            "Access-Control-Request-Method": "POST",
                            "Access-Control-Request-Headers": "authorization,content-type",
                        })
                    if (health.status_code == 200 and docs.status_code == 200 and schema.status_code == 200
                            and preflight.status_code == 200
                            and preflight.headers.get("access-control-allow-origin") == cors_origin):
                        paths = schema.json().get("paths", {})
                        print(f"health: {health.status_code} {health.json()}")
                        print(f"swagger: {docs.status_code} {docs.url}")
                        print(f"openapi: {schema.status_code}, {len(paths)} paths")
                        print(f"cors preflight: {preflight.status_code}, allow-origin={preflight.headers.get('access-control-allow-origin')}")
                        return 0
                    last_error = f"Unexpected statuses: {health.status_code}, {docs.status_code}, {schema.status_code}, CORS {preflight.status_code}"
                except httpx.HTTPError as exc:
                    last_error = repr(exc)
                time.sleep(0.2)
            logs = process.stdout.read() if process.stdout else ""
            print(f"Runtime verification failed: {last_error}\n{logs}", file=sys.stderr)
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
