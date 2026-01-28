
#!/bin/bash
cd "$(dirname "$0")/../server-api"
source venv/bin/activate

echo "Starting FastAPI Server..."
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
