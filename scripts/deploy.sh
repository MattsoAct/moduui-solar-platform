#!/bin/bash

# Deployment script for Citizen Solar Investment Platform
set -e

# Configuration
ENVIRONMENT=${1:-production}
IMAGE_TAG=${2:-latest}
COMPOSE_FILE="docker-compose.prod.yml"

echo "🚀 Starting deployment to $ENVIRONMENT environment..."

# Check if required files exist
if [ ! -f "$COMPOSE_FILE" ]; then
    echo "❌ Error: $COMPOSE_FILE not found"
    exit 1
fi

if [ ! -f ".env.$ENVIRONMENT" ]; then
    echo "❌ Error: .env.$ENVIRONMENT not found"
    exit 1
fi

# Load environment variables
export $(cat .env.$ENVIRONMENT | xargs)

echo "📋 Environment: $ENVIRONMENT"
echo "🏷️  Image tag: $IMAGE_TAG"

# Pre-deployment checks
echo "🔍 Running pre-deployment checks..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running"
    exit 1
fi

# Check if required environment variables are set
required_vars=("DATABASE_URL" "JWT_SECRET" "ENCRYPTION_KEY")
for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Error: Required environment variable $var is not set"
        exit 1
    fi
done

echo "✅ Pre-deployment checks passed"

# Backup database (production only)
if [ "$ENVIRONMENT" = "production" ]; then
    echo "💾 Creating database backup..."
    timestamp=$(date +%Y%m%d_%H%M%S)
    backup_file="backup_${timestamp}.sql"
    
    docker-compose -f $COMPOSE_FILE exec -T db pg_dump -U $POSTGRES_USER $POSTGRES_DB > "backups/$backup_file"
    echo "✅ Database backup created: backups/$backup_file"
fi

# Pull latest images
echo "📥 Pulling latest Docker images..."
docker-compose -f $COMPOSE_FILE pull

# Stop existing services gracefully
echo "🛑 Stopping existing services..."
docker-compose -f $COMPOSE_FILE down --timeout 30

# Start database and cache services first
echo "🗄️  Starting database and cache services..."
docker-compose -f $COMPOSE_FILE up -d db redis

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
timeout=60
counter=0
while ! docker-compose -f $COMPOSE_FILE exec -T db pg_isready -U $POSTGRES_USER -d $POSTGRES_DB; do
    sleep 2
    counter=$((counter + 2))
    if [ $counter -ge $timeout ]; then
        echo "❌ Error: Database failed to start within $timeout seconds"
        exit 1
    fi
done

echo "✅ Database is ready"

# Run database migrations
echo "🔄 Running database migrations..."
docker-compose -f $COMPOSE_FILE run --rm app npx prisma migrate deploy

# Start application services
echo "🚀 Starting application services..."
docker-compose -f $COMPOSE_FILE up -d app nginx

# Start monitoring services
echo "📊 Starting monitoring services..."
docker-compose -f $COMPOSE_FILE up -d prometheus grafana loki promtail

# Wait for application to be ready
echo "⏳ Waiting for application to be ready..."
timeout=120
counter=0
while ! curl -f http://localhost/health > /dev/null 2>&1; do
    sleep 5
    counter=$((counter + 5))
    if [ $counter -ge $timeout ]; then
        echo "❌ Error: Application failed to start within $timeout seconds"
        docker-compose -f $COMPOSE_FILE logs app
        exit 1
    fi
done

echo "✅ Application is ready"

# Run health checks
echo "🏥 Running health checks..."
health_response=$(curl -s http://localhost/api/health)
health_status=$(echo $health_response | jq -r '.status')

if [ "$health_status" != "healthy" ]; then
    echo "❌ Error: Health check failed"
    echo $health_response | jq .
    exit 1
fi

echo "✅ Health checks passed"

# Run smoke tests
echo "🧪 Running smoke tests..."
if [ -f "scripts/smoke-tests.sh" ]; then
    bash scripts/smoke-tests.sh
else
    echo "⚠️  No smoke tests found, skipping..."
fi

# Clean up old images and containers
echo "🧹 Cleaning up old Docker resources..."
docker system prune -f
docker image prune -f

# Display deployment summary
echo ""
echo "🎉 Deployment completed successfully!"
echo "📊 Monitoring dashboard: http://localhost:3001"
echo "📈 Metrics: http://localhost:9090"
echo "🏥 Health check: http://localhost/api/health"
echo ""

# Show running services
echo "🔍 Running services:"
docker-compose -f $COMPOSE_FILE ps

# Show logs for the last few minutes
echo ""
echo "📝 Recent application logs:"
docker-compose -f $COMPOSE_FILE logs --tail=20 app

echo ""
echo "✅ Deployment to $ENVIRONMENT completed successfully!"