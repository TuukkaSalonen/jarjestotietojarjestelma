#!/bin/bash
# Copy the schema file to the Docker container. Create the schema using the schema file.
docker cp ./schemas/testdata.sql jtj_dev_database:/var/lib/postgresql/data/testdata.sql && docker exec -it jtj_dev_database psql -U user -d db -f /var/lib/postgresql/data/testdata.sql
