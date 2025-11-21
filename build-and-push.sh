#!/bin/bash

# Script to build and push Docker image to registry
# Usage: ./build-and-push.sh [tag]
# Default tag: dev

set -e  # Exit on any error

# Get tag from command line argument or use default
TAG=${1:-dev}

# Registry URL
REGISTRY="registry.aetosky.com/aetos/cube/cube-app"

# Full image name with tag
IMAGE_NAME="${REGISTRY}:${TAG}"

echo "Building Docker image with tag: ${TAG}"
echo "Image: ${IMAGE_NAME}"

# Build the Docker image
docker build -t "${IMAGE_NAME}" .

echo "Build completed successfully!"
echo "Pushing image to registry..."

# Push the image to registry
docker push "${IMAGE_NAME}"

echo "Successfully pushed ${IMAGE_NAME} to registry!"

