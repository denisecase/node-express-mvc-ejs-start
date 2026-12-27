# Changelog

<!-- markdownlint-disable MD024 -->

All notable changes to this project will be documented in this file.

The format is based on **[Keep a Changelog](https://keepachangelog.com/en/1.1.0/)**
and this project adheres to **[Semantic Versioning](https://semver.org/spec/v2.0.0.html)**.

---

## [Unreleased]

---

## [3.0.0] - 2026-12-27

### Retained for Future Development

- Original SQLite user controller and Sequelize user model.
- Original Passport authentication configuration.
- User management routes remain disabled pending modernization
  of database access, password handling, and authentication.

### Added

- Automated tests using the native Node.js test runner.
- Integration tests covering all 50 MongoDB HTTP endpoints.
- Reusable demonstration database verification and repair script.
- Optional MongoDB Atlas configuration instructions.
- Cross-platform CI for Windows, macOS, and Linux.
- Automated dependency audits, link checks, and SBOM generation.
- Contributor documentation.
- Shared repository infrastructure from PUP Pack.
- Support for deployment on Render.

### Changed

- Modernize the application for Node.js 24.
- Update to Express 5 and current Mongoose APIs.
- Use native Node.js environment variable support and watch mode.
- Modernize SQLite database access.
- Replace callback-based database operations with async/await.
- Modernize EJS views and frontend styling.
- Update copyright attribution to Denise Case and Collaborators.

### Fixed

- Correct developer details view references and navigation.
- Supply unique order IDs in demonstration data.
- Match order payment types to the existing model enumeration.
- Preserve decimal values when creating and updating product prices.
- Correct order payment and identifier handling.
- Evaluate default order dates when creating documents.
- Support shorter country names in the developer model.

### Security

- Replace obsolete and vulnerable dependencies.
- Stop seeding hardcoded passwords during SQLite initialization.
- Stop logging MongoDB connection credentials.
- Improve request validation and error handling.

### Removed

- Obsolete cloud deployment configurations.
- Deprecated middleware and development dependencies.
- Legacy Travis CI configuration.

### Verification

| Verification               | Result        |
| -------------------------- | ------------- |
| Open Dependabot alerts     | 166 → 0       |
| npm audit vulnerabilities  | 0             |
| Application tests          | 18/18 passed  |
| MongoDB collection counts  | 5/5 matched   |
| Seed records               | 40/40 present |
| MongoDB JSON endpoints     | 10/10 passed  |
| MongoDB EJS views          | 25/25 passed  |
| MongoDB create operations  | 5/5 passed    |
| MongoDB update operations  | 5/5 passed    |
| MongoDB delete operations  | 5/5 passed    |
| MongoDB integration tests  | 50/50 passed  |
| Total automated tests      | 68/68 passed  |

---

## [2.0.0]

### Added

- Node.js and Express full-stack starter application.
- Model-View-Controller (MVC) architecture.
- EJS server-side templates.
- MongoDB and Mongoose document database examples.
- SQLite relational database examples.
- Sample data and CRUD operations.
- Collaborative development examples.
- MIT license.

---

## Notes on versioning and releases

- We use **SemVer**:
  - **MAJOR** - breaking changes
  - **MINOR** - backward-compatible additions
  - **PATCH** - fixes, documentation, tooling
- Release tags follow the pattern `vX.Y.Z`.
- Keep the version in `package.json` synchronized with release tags.

## Release Procedure (Required)

Follow these steps when preparing a release.
Replace X.Y.Z with the release version.

### Task A. Configure MongoDB Atlas (Optional)

A free MongoDB Atlas account is required for the hosted document database demonstration.
Local development can also use a locally installed MongoDB server.

Repeat only when creating or reconfiguring the database service.

#### Create a Free Cluster

1. Sign in at <https://cloud.mongodb.com/>.
2. Create a project named `node-express-mvc-ejs-start`.
3. Create a Free (M0) cluster.
4. Select a cloud provider and available region.
5. Configure the cluster name.
6. Create the cluster.

#### Configure Database Access

1. Create a database user (Atlas may generate a name such as `denisecase_db_user`).
2. Generate and securely save a password by downloading `atlas-credentials.env`.
3. Click "Choose a connection method".
4. Select "Drivers and Client Libraries".
5. Select Node.js and the latest available driver version.
6. Copy the connection string beginning with `mongodb+srv://`.
7. Paste it into .env with correct user and password.
8. Click Done.

#### Verify Database Permissions (Recommended)

The following steps demonstrate the principle of least privilege
and recommended network access practices.
They are optional for this educational demonstration.

In the Atlas sidebar, navigate to
"Security" > "Database & Network Access".

1. Edit the database user.
2. Expand "Specific Privileges".
3. Click "Add Specific Privilege".
4. Configure the following:

   | Field      | Value                      |
   | ---------- | -------------------------- |
   | Role       | `readWrite`                |
   | Database   | `node_express_mvc_demo_v3` |
   | Collection | Leave blank                |

5. Remove the default "Atlas Admin" built-in role.
6. Save the changes.
7. Under "Network Access", verify that your current IP address is authorized.
   To authorize an individual IP address, select "Add IP Address"
   and then "Add My Current IP Address".

Leaving Collection blank grants access to all collections in the specified database.
Add the specific privilege before removing the default role.

It is less secure to permit access from all IP addresses.
We would not do that in a production system.

IMPORTANT: The `atlas-credentials.env` file must be included in `.gitignore`.
Never commit database credentials or connection strings to Git.
Include the information in `.env` which must also be in `.gitignore`.

#### Configure the Local Application

Open a terminal in the root project folder.
Verify that `.env` is ignored and not tracked by Git:

```shell
git check-ignore .env
git ls-files -- .env
```

The first command should return `.env`.
The second command should return nothing.
If `.env` does not exist, copy `.env.example` to `.env`.

Edit `.env` to include the following environment variables:

```dotenv
HOST=127.0.0.1
PORT=3004
NODE_ENV=development

MONGODB_URI=<connection-string>
DB_NAME=node_express_mvc_demo_v3
```

Replace `<connection-string>` with the connection string provided by Atlas,
including the database username and password.

IMPORTANT: Specify `DB_NAME` to select the intended demonstration database.
IMPORTANT: Never commit credentials or connection strings to Git.

#### Start and Verify

Review the existing demonstration records in `data/` before uploading
them to the cloud.

```shell
npm ci
npm start
```

Open <http://127.0.0.1:3004/> in a browser.

Verify that MongoDB connects successfully.

In Atlas, use Data Explorer to verify that the application has seeded
the existing collections:

- customers
- developers
- orderlineitems
- orders
- products

#### Prepare for Hosted Deployment

Before deploying to Render:

1. Verify successful database operations with automated tests.
2. Review records for suitability for public access.
3. Create a separate, read-only database user for the hosted demonstration.
4. Restrict public write operations in the application.
5. If needed, add the Render service's outbound IP ranges to the Atlas access list.
   In Render, select "Connect" > "Outbound" to obtain the IP ranges.

#### Resources

- [MongoDB Atlas](https://www.mongodb.com/atlas)
- [Deploy a Free Cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/)
- [Configure Database Users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [Render Outbound IP Addresses](https://render.com/docs/outbound-ip-addresses)

### Task B. Deploy to Render (One-Time Setup)

Create a free Web Service at [Render](https://render.com/)
and connect the GitHub repository.

Configure the service:

| Setting       | Value       |
| ------------- | ----------- |
| Language      | Node        |
| Branch        | main        |
| Build Command | `npm ci`    |
| Start Command | `npm start` |
| Instance Type | Free        |

In the Render sidebar, select Manage > Environment.
Configure the following environment variables before deploying:

| Key           | Value                              |
| ------------- | ---------------------------------- |
| HOST          | `0.0.0.0`                          |
| NODE_ENV      | `production`                       |
| NODE_VERSION  | `24.x`                             |
| MONGODB_URI   | Dedicated read-only connection URI |
| DB_NAME       | `node_express_mvc_demo_v3`         |

Render supplies the `PORT` environment variable.

#### Connect Render to MongoDB Atlas

1. Sign in at <https://cloud.mongodb.com/>.
2. Open the project and select the cluster.
3. Click "Connect" > "Drivers and Client Libraries".
4. Select Node.js and copy the connection string.
5. Replace the username and password placeholders with the database credentials.
6. Sign in at <https://dashboard.render.com/>.
7. Select the web service.
8. In the sidebar, select "Manage" > "Environment".
9. Click "Edit" and add the following environment variables:

   | Key           | Value                             |
   | ------------- | --------------------------------- |
   | `MONGODB_URI` | Complete Atlas connection string  |
   | `DB_NAME`     | `node_express_mvc_demo_v3`        |

10. Click "Save, build, and deploy".
11. Watch for `Status: Deploy succeeded|Live`

If using an Atlas IP access list limited to specific addresses:

1. In Render, select "Connect" > "Outbound".
2. Copy the outbound IP ranges.
3. In Atlas, select "Security" > "Database & Network Access".
4. Select "IP Access List" and add the Render outbound IP ranges.

For a public read-only demonstration, use a separate Atlas database
user with the `read` role on the demonstration database.

Never commit connection credentials to the GitHub repository.

#### Verify the Hosted Application

Open the hosted application and append each of the following routes
to the Render URL:

- `/developer`
- `/developer/findall`
- `/developer/findone/99`
- `/customer`
- `/product`
- `/order`
- `/orderlineitem`

Verify that the application returns the expected HTML pages and JSON records.

Do not add a payment method if using only free hosting.

Free services may sleep when inactive.
Local SQLite database changes do not persist across service restarts.

See [Deploy a Node Express App on Render](https://render.com/docs/deploy-node-express-app).

### Task 1. Update Release Metadata

1.1. `CHANGELOG.md`: add version section and move unreleased entries.
1.2. `package.json` and `package-lock.json`: update the version.

```shell
npm version X.Y.Z --no-git-tag-version
```

### Task 2. Set Up and Validate

```shell
npx markdownlint-cli2 --fix

uvx gha-tools@latest autoupdate --pin=all -s specific --write .github/workflows
uvx zizmor@latest .github/

npm ci
npm run lint
npm test
npm audit --audit-level=high
```

Start the application without watch mode.

```shell
npm start
```

Open <http://127.0.0.1:3004/>.

When MongoDB is configured for development,
open a second terminal and run:

```shell
node --test scripts/check-endpoints.js
node --env-file=.env scripts/seed-data.js check
```

Verify that all tests pass and collection counts match.

Press Ctrl+C in the first terminal when finished.

### Task 3. Commit, Push, and Tag

```shell
git add -A
git commit -m "Prepare X.Y.Z"
git push -u origin main
```

The GitHub Actions runs must succeed before tagging.

```shell
git tag vX.Y.Z -m "X.Y.Z"
git push origin vX.Y.Z
```

### Task 4. Verify Release

Verify that the tag and any associated GitHub Release are available.

## Only As Needed (Delete a Tag)

Use only to correct an erroneous tag, not to retry a failed workflow.
Do not reuse published release versions.

```shell
git tag -d vX.Y.Z
git push origin :refs/tags/vX.Y.Z
```

## Links

[Unreleased]: https://github.com/denisecase/node-express-mvc-ejs-start/compare/v3.0.0...main
[3.0.0]: https://github.com/denisecase/node-express-mvc-ejs-start/releases/tag/v3.0.0

<!-- markdownlint-enable MD024 -->
