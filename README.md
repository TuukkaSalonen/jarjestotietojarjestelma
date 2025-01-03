# Järjestötietojärjestelmä

## Group project for course Software Engineering Project 1 COMP.SE.610

## Table of Contents

- [Järjestötietojärjestelmä](#järjestötietojärjestelmä)
	- [Table of Contents](#table-of-contents)
	- [Note 24.11.23. Forwards -\>](#note-241123-forwards--)
	- [Note 10.11.23. Forwards -\>](#note-101123-forwards--)
		- [Docker Setup](#docker-setup)
		- [VS Code Extensions](#vs-code-extensions)
		- [For Frontend Devs](#for-frontend-devs)
	- [Git Guidelines](#git-guidelines)
		- [Commit Message Convention](#commit-message-convention)
		- [Branch Naming Convention](#branch-naming-convention)
	- [Running the Project](#running-the-project)
		- [Development Mode](#development-mode)
		- [4.2 Production Mode](#42-production-mode)
	- [Testing](#testing)
		- [Running Tests](#running-tests)
		- [Automated Testing](#automated-testing)
		- [Debugging Tests](#debugging-tests)
	- [Additional Tips](#additional-tips)
	- [Using test data for associations and users](#using-test-data-for-associations-and-users)
	- [Using Swagger API Docs](#using-swagger-api-docs)
	- [Exporting realm settings](#exporting-realm-settings)

## Note 24.11.23. Forwards ->

The Keycloak realm was reconfigured so that id tokens have roles attached. Role checks will not work in the backend if the new realm is not imported. Thankfully this is made very easy.

Just get the docker compose up and then run:

```bash
yarn run keycloak:import-realm
```
No need to delete realm or anything like that. That script copies the dev_realm to container, imports it into keycloak server and then restarts the keycloak service.

Client secret might have to be set up again depending on your environment.

See also the script dev:rebuild:backend if you make changes there. Lot faster than restarting the whole thing.

## Note 10.11.23. Forwards ->

The Keycloak realm was reconfigured to use only one client for both user authorization and accesssing the Keycloak Admin REST API. See [Using test data for associations and users](#using-test-data-for-associations-and-users) on how to get new realm configurations locally. This also means that docker compose needs only one client secrect instead of two, so update that also. **The new client secret is CLIENT_SECRET and you can find it in Keycloak admin from clients->jtj->credentials.**

### Docker Setup

- **Install Docker**: Use Homebrew if you're on Mac or Linux. Otherwise, download from Docker's official website.
- **Why Node.js?**: The project mostly runs in Docker containers, but having Node.js can be useful. Use NVM (Node Version Manager) for easy Node.js management.

To get started just run:

```bash
docker-compose up
```

### VS Code Extensions

- **Svelte Extension**: Install this for better coding with Svelte.
- **Prettier**: Keeps code clean. If it's not working, use the VS Code command `> Format Document`.

### For Frontend Devs

- **Frameworks**: This project uses SvelteKit and Skeleton UI Kit.
- **CSS**: Skeleton UI Kit employs TailwindCSS.

  [Read Skeleton Documentation](https://www.skeleton.dev/docs/introduction)

## Git Guidelines

- **Master Branch**: Don't push directly. Use `development` for all primary work.
- **New Features**: Work on a fork of `development`.
- **Releases**: Tino will use `yarn run release` for new versions.

### Commit Message Convention

Follow this guide for clean commit messages: [Git Commit Message Convention](https://dev.to/ishanmakadia/git-commit-message-convention-that-you-can-follow-1709)

### Branch Naming Convention

Create meaningful and consistent branch names via GitLab's issue feature.

## Running the Project

### Development Mode

1. Create a `.env` file for database credentials. Check the `docker-compose` file for guidance.

Run:

```bash
docker-compose up
```

Or

```bash
yarn run dev
```

To rebuild the app, you can use:

```bash
docker-compose up --build
```

Or

```bash
yarn run dev:build
```

To add new packages during development, run:

```bash
docker-compose exec <container_name> yarn install <additional_package>
```

**Access Points**:

- App: `https://localhost:5173/`
- Backend: `https://localhost:3000/`
- Database: `localhost:5432`
- Keycloak: `localhost:8080`
- Mailcatcher: `localhost:1080`

### 4.2 Production Mode

> **Note**: Currently not working correctly.

Run:

```bash
docker-compose -f docker-compose.yaml -f docker-compose.prod.yaml up
```

**Access Points**:

- App: `https://localhost:80/`
- Backend: `https://localhost:3001/`
- Keycloak: `http://localhost:8081` (http) and `https://localhost:8443` (https)

## Testing

### Running Tests

Here's how to run tests for this project.

1. **Frontend Tests**:

To run frontend tests, execute the following command:

```bash
yarn run test:frontend
```

For more specific frontend testing, you can use:

```bash
yarn run test:frontend:playwright
```

Or

```bash
yarn run test:frontend:vitest
```

1. **Backend Tests**:

To run backend tests, execute the following command:

```bash
yarn run test:backend
```
(or if you are not using docker desktop)
```bash
yarn run test:backend:wsl
```

See results in a sweet UI:

```bash
yarn run test:backend:ui
```
(or if you are not using docker desktop)
```bash
yarn run test:backend:wsl:ui
```

### Automated Testing

Automated tests will run on each pull request via CI/CD. Make sure your code passes all checks before merging.

### Debugging Tests

If any tests fail, logs will be generated. Review these logs to debug failing tests.

## Additional Tips

Browse through `package.json` for more commands. Your current `package.json` looks good and covers a variety of development and formatting tasks.

## Current Keycloak roles

- association_user: has authorization to view/send applications and view the association info of the association they are in.
- association_admin: Same as previous but also has authorization to edit their own association and the users in that association.
	- Currently 3 association_admin users added to jtj_dev_keycloak realm with each in different association.
		- Username: test, Password: test, Association: Association1
		- Username: test11, Password: test11, Association: Association2
		- Username: test14, Password: test14, Association: Association3
- union_admin: has authorization to view/edit all associations and the related users in those associations. Can view/accept/reject applications sent by the associations. Can view/accept/reject registration applications.
	- Currently one union_admin user added to jtj_dev_keycloak realm:
		- Username: admin, Password: admin

## Using test data for associations and users

- Association test data has been updated to include the associations/groups also in the keycloak realm.
- The test users have an association they belong to in db and in the keycloak realm. Association with id 1 and name 'Association1' has the most test users. 
- Users have same password as their username. User is assumed to be part of at most one association/group.
- The user with username 'test' has the role 'union_admin' to test the role-protected routes.

- Remember to import the new realm. See top.

- **Run the load_sql_test_data-script so the database associations and users reflect the groups and users in the keycloak realm** 

- Also, the client secret might have to be received again.

## Using Swagger API Docs

Docs for API routes can be found from: http://localhost:3000/api-docs. Routes have examples of requests and responses.
The methods can be tested in the Swagger UI with the "try it out"-button. Some of the routes can be used without authentication. Routes that require an authenticated user can be identified by the lock icon. Some of these routes need only authenticated user and others require extra roles from the user. 
The required authentication is described in the routes.

The protected routes should be available after logging in to the app.

## Exporting realm settings

Export realm settings only if there's breaking changes in the configurations. Switching realm can be a burden to other team members. The keycloak server has to be running during export.

```
yarn run update-realm-export 
```
or

```
bash ./keycloak/export_realm.sh
```
