### Route protection:

```
// Unprotected route.
userRoutes.get("/", userController.getUsers);

// Protected route. Requesting user must be authenticated.
userRoutes.get("/", checkAuthentication(), userController.getUsers);

// Protected route. Requesting user must be authenticated AND has to have one of these roles.
userRoutes.get("/", checkAuthentication(["union_admin", "president"]), userController.getUsers);  // Or like this.
```

### Run locally:

```
yarn install

yarn run build

yarn run start
```

#### Update:

- 17.10. Added tsx with nodemon so you can (run) bare typescript code with hot reload.

```
yarn install

yarn run watch
```

- (Doesn't always reload when it should but 100% faster than rebuild + start)

### Docker:

See README.md in project root.


## USING BACKEND ENDPOINTS

- Some of the routes can be used without authentication. Other routes might need only authenticated user and others require additional roles from the user. 
- The required authentication can be checked from Swagger UI or the route files (see top).
- The protected routes should be available after logging in to the app.
- Needed env variables:
  - REALM_NAME
  - KEYCLOAK_URL
  - CLIENT_ID
  - CLIENT_SECRET
  - UNION_ADMIN

## Auto-formatting with Prettier

If using VSCode install the [prettier extension](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode).

Then format files by Shift + Alt + F while coding. No need to run the "format" script every time you want to auto-format.

Files can also be formatted with the "format" -script described in package.json.

The pipeline doesn't pass if code isn't formatted by Prettier specs so that should always be done.

## Testing

Backend testing is set up with Vitest.

See [the guide](https://vitest.dev/guide/) when adding new tests.

Backend tests should test basic functionality. API request tests should be done from the frontend.

#### Run tests locally:
```
yarn run test
yarn run test-watch
yarn run test-with-ui
```
#### Run tests in container:

See README in project root.


## TODOS:

- Add a database connection. - DONE
- Add a table to write/read additional user/association data - DONE
- All API endpoints.
- Setup Prettier properly. - DONE
- Add user role and realm validation to endpoints:
  - applicationRoutes: GET :realm/associations (association applications of an union) - DONE
- Setup testing. - Done
- Change the other database tables to use UUID for the id column for more security? (similiar to registration_applications)