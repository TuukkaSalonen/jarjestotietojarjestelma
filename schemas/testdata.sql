CREATE SCHEMA IF NOT EXISTS development;

-- Data tables, which are also in the initdb file. Since initdb only runs when the database is first initialized, you would need to delete the database volume for it to update

DROP TABLE IF EXISTS development.registration_applications;
DROP TABLE IF EXISTS development.application_comments;
DROP TABLE IF EXISTS development.application_attachments;
DROP TABLE IF EXISTS development.applications;
DROP TABLE IF EXISTS development.users;
DROP TABLE IF EXISTS development.associations;
DROP TABLE IF EXISTS development.unions;

CREATE TABLE IF NOT EXISTS development.unions (
    id serial PRIMARY KEY,
    union_name varchar(255) UNIQUE NOT NULL,
    union_website_url varchar(255),
    chairperson varchar(255) NOT NULL,
    email varchar(255) NOT NULL,
    realm varchar(255) NOT NULL
);

CREATE TYPE statustype AS ENUM ('Pending', 'Accepted', 'Rejected', 'Returned');

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS development.registration_applications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    union_id INT NOT NULL REFERENCES development.unions(id) ON DELETE CASCADE,
    association_name varchar(255) NOT NULL,
    association_website_url varchar(255),
    contact_person varchar(255) NOT NULL,
    email varchar(255) NOT NULL,
    information text,
    send_date date DEFAULT CURRENT_DATE,
    status statustype DEFAULT 'Pending' NOT NULL --pending, approved, rejected, returned
);

CREATE TABLE IF NOT EXISTS development.associations (
    id serial PRIMARY KEY,
    union_id INT NOT NULL REFERENCES development.unions(id) ON DELETE CASCADE,
    name varchar(255) UNIQUE NOT NULL,
    description text,
    email varchar(255) NOT NULL,
    management JSON NOT NULL,
    address varchar(255) NOT NULL,
    website varchar(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS development.applications(
    id serial PRIMARY KEY,
    union_id INT REFERENCES development.unions(id) ON DELETE CASCADE,
    association_id INT REFERENCES development.associations(id) ON DELETE CASCADE,
    application_name VARCHAR(255) NOT NULL,
    application_data JSON NOT NULL,
    send_date date DEFAULT CURRENT_DATE,
    status statustype DEFAULT 'Pending' NOT NULL
);
CREATE TABLE IF NOT EXISTS development.application_comments(
    id serial PRIMARY KEY,
    application_id INT REFERENCES development.applications(id) ON DELETE CASCADE,
    comment text NOT NULL
);

CREATE TABLE IF NOT EXISTS development.application_attachments(
    id serial PRIMARY KEY,
    application_id INT REFERENCES development.applications(id) ON DELETE CASCADE,
    filename VARCHAR(250),
    filename_user VARCHAR(250)
);

CREATE TABLE IF NOT EXISTS development.users (
    id UUID NOT NULL PRIMARY KEY,
    union_id INT NOT NULL REFERENCES development.unions(id) ON DELETE CASCADE,
    association_id INT REFERENCES development.associations(id) ON DELETE CASCADE,
    disabled BOOLEAN DEFAULT false NOT NULL
);

CREATE TABLE IF NOT EXISTS development.applications (
    id serial PRIMARY KEY,
    union_id INT REFERENCES development.unions(id) ON DELETE CASCADE,
    association_id INT REFERENCES development.associations(id) ON DELETE CASCADE,
    application_name VARCHAR(255) NOT NULL,
    application_data JSON NOT NULL,
    attachment VARCHAR(255) DEFAULT 'None',
    send_date date DEFAULT CURRENT_DATE,
    status statustype DEFAULT 'Pending' NOT NULL
);

CREATE TABLE IF NOT EXISTS development.application_comments (
    id serial PRIMARY KEY,
    application_id INT REFERENCES development.applications(id) ON DELETE CASCADE,
    comment text NOT NULL
);

CREATE TABLE IF NOT EXISTS development.application_attachments(
    id serial PRIMARY KEY,
    application_id INT REFERENCES development.applications(id) ON DELETE CASCADE,
    filename VARCHAR(250),
    filename_user VARCHAR(250)
);

-- Test union data

INSERT INTO development.unions (union_name, union_website_url, chairperson, email, realm) VALUES
    ('Union1', 'http://union1.com', 'John Doe', 'john.doe@email.com', 'jtj_dev_keycloak'),
    ('Union2', 'http://union2.com', 'Jane Smith', 'jane.smith@email.com', 'jtj_dev_keycloak2'),
    ('Union3', 'http://union3.com', 'Bob Johnson', 'bob.johnson@email.com', 'jtj_dev_keycloak3'),
    ('Union4', 'http://union4.com', 'Alice Brown', 'alice.brown@email.com', 'jtj_dev_keycloak4'),
    ('Union5', 'http://union5.com', 'David Wilson', 'david.wilson@email.com', 'jtj_dev_keycloak5')
ON CONFLICT DO NOTHING;

-- Test registration application data

INSERT INTO development.registration_applications(union_id, association_name, association_website_url, contact_person, email, information) VALUES
    (1, 'Association 1', 'Association1.com', 'Tintti', 'Tintti@gmail.com', 'I want to apply for an association because...'),
    (1, 'Association 2', 'Association2.com', 'Taneli', 'Taneli@gmail.com', 'I want to apply for an association because...'),
    (1, 'Association 3', 'Association3.com', 'Postimies Pate', 'Pate@gmail.com', 'I want to apply for an association because...'),
    (2, 'Association 4', 'Association4.com', 'Palomies Sami', 'Sami@gmail.com', 'I want to apply for an association because...')
ON CONFLICT DO NOTHING;

-- Test association data

INSERT INTO development.associations(union_id, name, description, email, management, address, website)
VALUES
    (1, 'Association1', 'Description1', 'Association1@email.com', '[{"name": "Erkki Esimerkki", "email": "erkki@email.com", "role": "Chairperson"},
                                                                  {"name": "Teemu Testi", "email": "teemu@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Milla Malli", "email": "milla@email.com", "role": "Secretary"},
                                                                  {"name": "Anna Asiantuntija", "email": "anna@email.com", "role": "Treasurer"}]', 'Association 1 address', 'Association1.com'),
    (1, 'Association2', 'Description2', 'Association2@email.com', '[{"name": "Teemu Testi", "email": "teemu@email.com", "role": "Chairperson"},
                                                                  {"name": "Milla Malli", "email": "milla@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Anna Asiantuntija", "email": "anna@email.com", "role": "Secretary"},
                                                                  {"name": "Jari Jäsentunnus", "email": "jari@email.com", "role": "Treasurer"}]', 'Association 2 address', 'Association2.com'),
    (1, 'Association3', 'Description3', 'Association3@email.com', '[{"name": "Milla Malli", "email": "milla@email.com", "role": "Chairperson"},
                                                                  {"name": "Anna Asiantuntija", "email": "anna@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Jari Jäsentunnus", "email": "jari@email.com", "role": "Secretary"},
                                                                  {"name": "Eeva Esimerkki", "email": "eeva@email.com", "role": "Treasurer"}]', 'Association 3 address', 'Association3.com'),
    (1, 'Association4', 'Description4', 'Association4@email.com', '[{"name": "Anna Asiantuntija", "email": "anna@email.com", "role": "Chairperson"},
                                                                  {"name": "Jari Jäsentunnus", "email": "jari@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Eeva Esimerkki", "email": "eeva@email.com", "role": "Secretary"},
                                                                  {"name": "Tommi Testaaja", "email": "tommi@email.com", "role": "Treasurer"}]', 'Association 4 address', 'Association4.com'),
    (1, 'Association5', 'Description5', 'Association5@email.com', '[{"name": "Jari Jäsentunnus", "email": "jari@email.com", "role": "Chairperson"},
                                                                  {"name": "Eeva Esimerkki", "email": "eeva@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Tommi Testaaja", "email": "tommi@email.com", "role": "Secretary"},
                                                                  {"name": "Minna Mallisto", "email": "minna@email.com", "role": "Treasurer"}]', 'Association 5 address', 'Association5.com'),
    (1, 'Association6', 'Description6', 'Association6@email.com', '[{"name": "Eeva Esimerkki", "email": "eeva@email.com", "role": "Chairperson"},
                                                                  {"name": "Tommi Testaaja", "email": "tommi@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Minna Mallisto", "email": "minna@email.com", "role": "Secretary"},
                                                                  {"name": "Pekka Pääkäyttäjä", "email": "pekka@email.com", "role": "Treasurer"}]', 'Association 6 address', 'Association6.com'),
    (1, 'Association7', 'Description7', 'Association7@email.com', '[{"name": "Tommi Testaaja", "email": "tommi@email.com", "role": "Chairperson"},
                                                                  {"name": "Minna Mallisto", "email": "minna@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Pekka Pääkäyttäjä", "email": "pekka@email.com", "role": "Secretary"},
                                                                  {"name": "Sari Sisältö", "email": "sari@email.com", "role": "Treasurer"}]', 'Association 7 address', 'Association7.com'),
    (1, 'Association8', 'Description8', 'Association8@email.com', '[{"name": "Tommi Testaaja", "email": "tommi@email.com", "role": "Chairperson"},
                                                                  {"name": "Minna Mallisto", "email": "minna@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Pekka Pääkäyttäjä", "email": "pekka@email.com", "role": "Secretary"},
                                                                  {"name": "Sari Sisältö", "email": "sari@email.com", "role": "Treasurer"}]', 'Association 8 address', 'Association8.com'),
    (1, 'Association9', 'Description9', 'Association9@email.com', '[{"name": "Eeva Esimerkki", "email": "eeva@email.com", "role": "Chairperson"},
                                                                  {"name": "Tommi Testaaja", "email": "tommi@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Minna Mallisto", "email": "minna@email.com", "role": "Secretary"},
                                                                  {"name": "Pekka Pääkäyttäjä", "email": "pekka@email.com", "role": "Treasurer"}]', 'Association 9 address', 'Association9.com'),
    (1, 'Association10', 'Description10', 'Association10@email.com', '[{"name": "Teemu Testi", "email": "teemu@email.com", "role": "Chairperson"},
                                                                  {"name": "Milla Malli", "email": "milla@email.com", "role": "Vice chairperson"},
                                                                  {"name": "Anna Asiantuntija", "email": "anna@email.com", "role": "Secretary"},
                                                                  {"name": "Jari Jäsentunnus", "email": "jari@email.com", "role": "Treasurer"}]', 'Association 10 address', 'Association10.com')
ON CONFLICT DO NOTHING;
    
-- Test user data

INSERT INTO development.users (id, union_id, association_id, disabled) VALUES
    ('1a59742f-d3b8-4f44-badd-65dc53d56550', 1, 1, false),
    ('aec72d91-be46-4ea4-991a-b8804b546896', 1, 1, false),
    ('6f9ca001-d32a-4fac-a8e2-1b2ba578badd', 1, 1, false),
    ('b7bd93ff-df46-4630-99c4-97559c1ac958', 1, 1, false),
    ('4ec14aea-1fb3-49de-9feb-e363301a2cc1', 1, 1, false),
    ('8b06b618-b653-4eaa-bd0e-078e2e328d83', 1, 1, false),
    ('4ab69a60-9113-43a1-b906-2ff0b12f8e2a', 1, 1, false),
    ('4b4cb812-0228-4470-9118-edbd77ca2911', 1, 1, false),
    ('fd80e66e-8581-4aa6-a4dd-0d3f074a690f', 1, 1, false),
    ('09b33bc1-5106-4347-8ddb-dd4807e67af7', 1, 1, false),
    ('aaa7e1db-b5a5-492d-b122-0c2a3f69255f', 1, 2, false),
    ('2baf8d08-b764-47f0-8b3d-169ff9af5d82', 1, 2, false),
    ('2a22f455-e5fb-44d5-b16f-d30e32ac2932', 1, 2, false),
    ('4c26b46e-dfee-4a5d-a44d-b5401a2c05a0', 1, 3, false),
    ('8da539f1-3690-41ef-981f-72c8a29f6f16', 1, null, false)
ON CONFLICT DO NOTHING;

-- Test application data

INSERT INTO development.applications (union_id, association_id, application_name, application_data, status) VALUES 
(1, 1, 'Test application1', '{"free_word": "I am applying because..."}', 'Pending'),
(1, 1, 'Test application2', '{"free_word": "I am applying because..."}', 'Returned'),
(1, 1, 'Test application3', '{"free_word": "I am applying because..."}', 'Accepted'),
(1, 2, 'Test application4', '{"free_word": "I am applying because..."}', 'Pending'),
(1, 2, 'Test application5', '{"free_word": "I am applying because..."}', 'Rejected'),
(1, 3, 'Test application6', '{"free_word": "I am applying because..."}', 'Pending')
ON CONFLICT DO NOTHING;

-- Test comment data

INSERT INTO development.application_comments(application_id, comment) VALUES 
(2, 'Add attachments.'),
(5, 'Not suitable.')
ON CONFLICT DO NOTHING;