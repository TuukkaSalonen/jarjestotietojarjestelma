#!/bin/bash

docker cp ./keycloak/realms/dev_realm.json jtj_dev_keycloak:/opt/keycloak/data/import/dev_realm.json || exit 1 "Couldn't copy realm export to container."
sleep 1
echo "Slept 1"
docker exec jtj_dev_keycloak /opt/keycloak/bin/kc.sh import --file /opt/keycloak/data/import/dev_realm.json || exit 1 "Import failed"
docker compose stop keycloak && docker compose up -d --build keycloak