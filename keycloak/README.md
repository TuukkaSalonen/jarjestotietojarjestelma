# Keycloak Configuration Guide

This README provides instructions on how to manage realms and themes in the Keycloak development container. Follow the steps below to make your configurations effective.

## Table of Contents

1. [Realm Configuration](#realm-configuration)
1. [Theme Configuration](#theme-configuration)

---

## Realm Configuration

### Overview

The `realms` folder contains a JSON file named `test_realm.json`. This file is auto-loaded into the Keycloak development container upon build. Any changes made to this file will take effect the next time you build the container.

### How to Export a New Realm File

To export a new realm configuration file, execute the following command while inside the `/opt/keycloak/` directory of the Docker container:

```bash
bin/kc.sh export --file test_realm.json --realm jtj_dev_keycloak
```

Then you can copy this to the realms folder.

or you can run

```bash
npm run update-realm
```

in the project root to do this automatically.

### Further Reading

For more details on importing and exporting realms, refer to the official [Keycloak Documentation](https://www.keycloak.org/server/importExport).

---

## Theme Configuration

### Overview

Any theme placed in the `theme` folder will be automatically applied to the realm when you build the container. Simply add your custom themes to this folder and rebuild the container to see the changes.

---

Feel free to update or add new configurations as needed. Remember to rebuild the container for any changes to take effect.
