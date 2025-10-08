#!/bin/bash

# PsiZero Deployment Script for Linode Kubernetes Engine (LKE)

set -e

# --- Configuration ---
LINODE_REGION="us-central"
K8S_VERSION="1.33"
NODE_TYPE="g6-standard-2"
NODE_COUNT=2
DB_TYPE="g6-nanode-1"

CLUSTER_LABEL="psizero-cluster"
DB_LABEL="psizero-db"
DOCKER_USERNAME="linuxdroid"
DOMAIN="nphardsolver.com"

# --- Colors and Logging ---
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# --- Prerequisite Check ---
check_prerequisites() {
    log_info "Checking prerequisites..."
    command -v linode-cli >/dev/null 2>&1 || log_error "linode-cli not found."
    command -v docker >/dev/null 2>&1 || log_error "Docker not found."
    command -v kubectl >/dev/null 2>&1 || log_error "kubectl not found."
    log_success "All prerequisites are installed."
}

# --- Infrastructure Provisioning and Health Checks ---
provision_infrastructure() {
    log_info "Checking for LKE cluster: ${CLUSTER_LABEL}..."
    CLUSTER_ID=$(linode-cli lke clusters-list --label "${CLUSTER_LABEL}" --json | jq -r '.[0].id // ""')

    if [ -z "$CLUSTER_ID" ]; then
        log_info "Provisioning new LKE cluster..."
        CLUSTER_ID=$(linode-cli lke cluster-create \
            --label "${CLUSTER_LABEL}" \
            --region "${LINODE_REGION}" \
            --k8s_version "${K8S_VERSION}" \
            --node_pools.type "${NODE_TYPE}" \
            --node_pools.count "${NODE_COUNT}" \
            --tags "psizero" --json | jq -r '.[0].id')
        log_info "Cluster provisioning started with ID: ${CLUSTER_ID}."
    else
        log_info "Found existing LKE cluster with ID: ${CLUSTER_ID}."
    fi

    # Wait for LKE cluster to be ready by polling for the kubeconfig
    log_info "Waiting for kubeconfig to become available..."
    while true; do
        KUBECONFIG_B64=$(linode-cli lke kubeconfig-view "${CLUSTER_ID}" --json | jq -r '.[0].kubeconfig // ""')
        if [ -n "$KUBECONFIG_B64" ]; then
            log_success "Kubeconfig is available. LKE cluster is ready."
            break
        fi
        log_info "Kubeconfig not yet available. Waiting..."
        sleep 30
    done

    log_info "Checking for PostgreSQL database: ${DB_LABEL}..."
    DB_ID=$(linode-cli databases postgresql-list --label "${DB_LABEL}" --json | jq -r '.[0].id // ""')

    if [ -z "$DB_ID" ]; then
        log_info "Provisioning new PostgreSQL database..."
        DB_ID=$(linode-cli databases postgresql-create \
            --label "${DB_LABEL}" \
            --region "${LINODE_REGION}" \
            --engine "postgresql/14" \
            --type "${DB_TYPE}" \
            --allow_list "0.0.0.0/0" --json | jq -r '.[0].id')
        log_info "Database provisioning started with ID: ${DB_ID}."
    else
        log_info "Found existing PostgreSQL database with ID: ${DB_ID}."
    fi

    # Wait for Database to be running
    log_info "Waiting for database to become active..."
    while true; do
        DB_STATUS=$(linode-cli databases postgresql-view "${DB_ID}" --json | jq -r '.[0].status')
        if [ "$DB_STATUS" == "active" ]; then
            log_success "PostgreSQL database is active."
            break
        fi
        log_info "Database status is '${DB_STATUS}'. Waiting..."
        sleep 30
    done
}

# --- Deployment ---
deploy_application() {
    log_info "Starting deployment process..."

    # Build and Push Images
    log_info "Building and pushing Docker images..."
    docker build --platform linux/amd64 -t "${DOCKER_USERNAME}/psizero-api:latest" -f api/Dockerfile.prod ./api
    docker push "${DOCKER_USERNAME}/psizero-api:latest"
    docker build --platform linux/amd64 -t "${DOCKER_USERNAME}/psizero-frontend:latest" -f Dockerfile.prod .
    docker push "${DOCKER_USERNAME}/psizero-frontend:latest"
    log_success "Docker images built and pushed."

    # Get Kubeconfig
    log_info "Fetching kubeconfig for cluster ${CLUSTER_LABEL}..."
    CLUSTER_ID=$(linode-cli lke clusters-list --label "${CLUSTER_LABEL}" --json | jq -r '.[0].id')
    linode-cli lke kubeconfig-view "${CLUSTER_ID}" --json | jq -r '.[0].kubeconfig' | base64 -d > kubeconfig.yaml
    export KUBECONFIG=$(pwd)/kubeconfig.yaml

    # Get Database Credentials
    log_info "Fetching database credentials..."
    DB_ID=$(linode-cli databases postgresql-list --label "${DB_LABEL}" --json | jq -r '.[0].id')
    DB_HOST=$(linode-cli databases postgresql-view "${DB_ID}" --json | jq -r '.[0].hosts.primary')
    DB_PORT=$(linode-cli databases postgresql-view "${DB_ID}" --json | jq -r '.[0].port')
    DB_PASSWORD=$(linode-cli databases postgresql-creds-view "${DB_ID}" --json | jq -r '.[0].password')
    DATABASE_URL="postgres://akmadmin:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/defaultdb?sslmode=require"

    # Generate Secrets
    JWT_SECRET=$(openssl rand -hex 32)
    INITIAL_SETUP_USER="admin@example.com"
    INITIAL_SETUP_PASS=$(openssl rand -hex 16)

    # Install Nginx Ingress Controller
    log_info "Installing/updating Nginx Ingress Controller..."
    kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.11.1/deploy/static/provider/cloud/deploy.yaml
    
    log_info "Waiting 30s for Ingress Controller to initialize..."
    sleep 30
    
    log_info "Nginx Ingress Controller is ready."

    # Create secrets with actual values
    log_info "Creating secrets..."
    kubectl create secret generic psizero-secrets \
        --from-literal=DATABASE_URL="${DATABASE_URL}" \
        --from-literal=JWT_SECRET="${JWT_SECRET}" \
        --from-literal=INITIAL_SETUP_USERNAME="${INITIAL_SETUP_USER}" \
        --from-literal=INITIAL_SETUP_PASSWORD="${INITIAL_SETUP_PASS}" \
        --namespace=default \
        --dry-run=client -o yaml | kubectl apply -f -

    # Deploy application manifests
    log_info "Deploying PsiZero application..."
    kubectl apply -f k8s/api-service.yaml
    kubectl apply -f k8s/frontend-service.yaml
    kubectl apply -f k8s/api-deployment.yaml
    kubectl apply -f k8s/frontend-deployment.yaml
    kubectl apply -f k8s/ingress.yaml

    # Wait for deployments
    log_info "Waiting for deployments to be ready..."
    kubectl wait --for=condition=available --timeout=10m deployment/psizero-api -n default
    kubectl wait --for=condition=available --timeout=10m deployment/psizero-frontend -n default

    log_success "Deployment complete."

    # Run Database Migrations
    log_info "Waiting for API pod to be ready to run migrations..."
    sleep 10
    API_POD_NAME=$(kubectl get pods -l app=psizero-api -n default -o jsonpath='{.items[0].metadata.name}')
    kubectl wait --for=condition=Ready pod/${API_POD_NAME} -n default --timeout=5m
    log_info "API pod is ready. Running migrations..."
    kubectl exec "${API_POD_NAME}" -n default -- /psizero-api migrate

    log_success "Database migrations complete."
    log_info "Initial Sysadmin User: ${INITIAL_SETUP_USER}"
    log_info "Initial Sysadmin Password: ${INITIAL_SETUP_PASS}"

    # Get Load Balancer IP
    log_info "Fetching Load Balancer IP address..."
    LOAD_BALANCER_IP=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
    log_success "Load Balancer IP: ${LOAD_BALANCER_IP}"
    log_warning "Please update your DNS A record for ${DOMAIN} to point to this IP address."
}

# --- Main Function ---
main() {
    check_prerequisites
    
    case "${1:-}" in
        "infra")
            provision_infrastructure
            ;;
        "deploy")
            deploy_application
            ;;
        "all")
            provision_infrastructure
            deploy_application
            ;;
        *)
            echo "Usage: $0 {infra|deploy|all}"
            exit 1
            ;;
    esac

    log_success "Operation completed."
}

main "$@"