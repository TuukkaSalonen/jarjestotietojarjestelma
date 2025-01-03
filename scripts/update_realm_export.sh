#!/bin/bash

# Exit the script as soon as a command fails
set -e

# Define the project name
PROJECT_NAME=jtj_dev

# Dynamically get the Keycloak container ID
KEYCLOAK_CONTAINER=$(docker ps --filter "name=${PROJECT_NAME}_keycloak" --format "{{.ID}}")

# If the Keycloak container is not found, then exit
if [ -z "$KEYCLOAK_CONTAINER" ]; then
  echo "Error: Could not find Keycloak container."
  exit 1
fi

# Define the paths for the exported realm
TEMP_KEYCLOAK_EXPORT_PATH="/opt/keycloak/data/export"
PROJECT_FOLDER_PATH="./keycloak/realms/dev_realm.json"

# Step 1: Export realm from Keycloak container to a temporary location
docker exec $KEYCLOAK_CONTAINER /opt/keycloak/bin/kc.sh export --dir=$TEMP_KEYCLOAK_EXPORT_PATH --realm=jtj_dev_keycloak --users realm_file

# Step 2: Copy the exported realm to the host project folder
docker cp $KEYCLOAK_CONTAINER:$TEMP_KEYCLOAK_EXPORT_PATH $PROJECT_FOLDER_PATH

echo "Export and copy process completed."
