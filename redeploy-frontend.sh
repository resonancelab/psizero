#!/bin/bash

# Redeploy Frontend Script
set -e

echo "🔨 Building production frontend..."
npm run build

echo "🐳 Building Docker image..."
docker build -t linuxdroid/psizero-frontend:latest -f Dockerfile.prod .

echo "📤 Pushing to Docker Hub..."
docker push linuxdroid/psizero-frontend:latest

echo "🔄 Forcing Kubernetes rollout restart..."
kubectl rollout restart deployment/psizero-frontend -n default

echo "⏳ Waiting for rollout to complete..."
kubectl rollout status deployment/psizero-frontend -n default

echo "✅ Frontend redeployed successfully!"
echo ""
echo "🌐 Site should be updated at: https://nphardsolver.com"
echo "📊 Check pods: kubectl get pods -n default | grep frontend"