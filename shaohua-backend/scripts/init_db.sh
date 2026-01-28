
#!/bin/bash
cd "$(dirname "$0")/../server-api"
source venv/bin/activate

# Check if migrations folder exists, if not init
if [ ! -d "alembic/versions" ]; then
    mkdir -p alembic/versions
fi

# Run migrations
echo "Running database migrations..."
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head

echo "Database initialized."
