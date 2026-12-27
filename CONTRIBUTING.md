# Contributing

Contributions are welcome.

## Licensing

Contributions are licensed under the [MIT License](LICENSE).

## Guidelines

- Preserve existing contributor attribution.
- Follow the Model-View-Controller (MVC) design pattern.
- Use sample data rather than private or sensitive information.
- Keep dependencies minimal and current.
- Never commit credentials or `.env` files.
- Include automated tests for new functionality.

## Developer Command Reference

Open a terminal in the repository root.

### Task 1. Install Dependencies

```shell
npm ci
```

### Task 2. Configure and Run the Application

Copy `.env.example` to `.env` and configure local settings as needed.

```shell
npm run dev
```

Open <http://127.0.0.1:3004/>.

### Task 3. Validate

```shell
npm run lint
npm test
npm audit
npx markdownlint-cli2
```

### Task 4. Update Repository Infrastructure (As Needed)

```shell
uvx pup-up@latest

uvx gha-tools@latest autoupdate --pin=all -s specific --write .github/workflows

uvx zizmor@latest .github/
```

Review proposed template changes before applying them.

### Task 5. Git Add-Commit-Push

Update [CHANGELOG.md](CHANGELOG.md) for notable changes.

```shell
git add -A
git commit -m "Describe changes"
git push
```

## (As Needed) Verify and Repair MongoDB Demonstration Data

Verify MongoDB is configured in `.env`.
Check the database collection counts against the original demonstration data:

```shell
node --env-file=.env scripts/seed-data.js check
```

Repair a specific demonstration collection if needed:

```shell
node --env-file=.env scripts/seed-data.js repair orders
```

Repair replaces matching seed records and inserts missing seed records.
It does not delete additional records or modify other collections.

Repair is restricted to development mode and the
`node_express_mvc_demo_v3` demonstration database.

## (As Needed) Verify MongoDB HTTP Endpoints

REQ: MongoDB configured in `.env`.
REQ: Use a dedicated development demonstration database.

In the first terminal, start the application without watch mode:

```shell
npm start
```

In a second terminal, run the integration tests:

```shell
node --test scripts/check-endpoints.js
```

Verify the demonstration collection counts after testing:

```shell
node --env-file=.env scripts/seed-data.js check
```

The integration tests verify all 50 MongoDB endpoints.

| Operation | Tests |
| --------- | ----- |
| GET JSON  | 10    |
| GET views | 25    |
| Create    | 5     |
| Update    | 5     |
| Delete    | 5     |

OBS: Integration tests create, update, and delete temporary records.
OBS: Use `npm start` to prevent watch-mode restarts during testing.

Press Ctrl+C in the first terminal when finished.
