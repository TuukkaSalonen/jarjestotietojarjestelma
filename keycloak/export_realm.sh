docker exec jtj_dev_keycloak /opt/keycloak/bin/kc.sh export --dir /opt/keycloak/data/export --realm jtj_dev_keycloak --users realm_file
docker cp jtj_dev_keycloak:/opt/keycloak/data/export/jtj_dev_keycloak-realm.json ./keycloak/realms/dev_realm.json

