# node-express-mvc-ejs-start

[![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express)](https://expressjs.com/)
[![EJS](https://img.shields.io/badge/EJS-templates-B4CA65?logo=ejs)](https://ejs.co/)
[![SQLite](https://img.shields.io/badge/SQLite-database-003B57?logo=sqlite)](https://sqlite.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![CI Node.js](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/ci-node.yml/badge.svg)](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/ci-node.yml)
[![Check Links](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/links.yml/badge.svg)](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/links.yml)

A collaborative full-stack starter application by the Northwest web app developers.

Explore HTTP requests, the Model-View-Controller (MVC) pattern, server-side HTML rendering, JSON APIs, and database operations.

## Technologies

- [Node.js](https://nodejs.org/) JavaScript runtime.
- [Express](https://expressjs.com/) web framework.
- [EJS](https://ejs.co/) server-side templates.
- [SQLite](https://sqlite.org/) relational database via the native Node.js SQLite module.
- [MongoDB](https://www.mongodb.com/) document database via [Mongoose](https://mongoosejs.com/) (optional).
- [Helmet](https://helmetjs.github.io/) HTTP security headers.
- [Morgan](https://www.npmjs.com/package/morgan) and [Winston](https://www.npmjs.com/package/winston) logging.

## Prerequisites

- Node.js 24.15 or later in the Node.js 24 release line (includes npm).
- Git.
- A web browser and text editor.

No cloud account or separate database installation is required for the default SQLite example.

## Install Dependencies

Open a terminal in the repository root.

```shell
npm ci
```

## Start the Application

```shell
npm run dev
```

Open <http://127.0.0.1:3004/>.

The local SQLite database is initialized at `database/demo.sqlite`.
Local changes persist across restarts.

For custom local settings, copy `.env.example` to `.env`.
Never commit `.env` or generated databases.

## Explore HTTP Requests

| Route                   | Response             |
| ----------------------- | -------------------- |
| `/`                     | Home page            |
| `/developer`            | Developers as HTML   |
| `/developer/findall`    | Developers as JSON   |
| `/developer/findone/99` | Developer 99 as JSON |
| `/developer/details/99` | Developer 99 as HTML |
| `/customer`             | Customers            |
| `/product`              | Products             |
| `/order`                | Orders               |
| `/orderlineitem`        | Order line items     |

Each resource supports create, read, update, and delete (CRUD) operations in local development.

## Optional MongoDB Example

Use a local MongoDB server or a dedicated demonstration database on [MongoDB Atlas](https://www.mongodb.com/atlas).

Set these values in `.env`:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=node_express_mvc_demo_v3
```

The application uses MongoDB instead of SQLite when `MONGODB_URI` is configured.
The same controllers and views work with either database.

Use a dedicated demonstration database containing only fictional data.
Do not connect this application to a private or production database.

## Code Organization

| Path           | Purpose                                             |
| -------------- | --------------------------------------------------- |
| `app.js`       | Configure Express and start the server              |
| `routes/`      | Delegate requests to resource controllers           |
| `controllers/` | Handle HTTP requests and responses                  |
| `models/`      | Resource field definitions and Mongoose schemas     |
| `database/`    | SQLite and MongoDB database operations              |
| `data/`        | Historical data and fictional demonstration records |
| `views/`       | EJS templates                                       |
| `public/`      | Static assets                                       |
| `utils/`       | Validation and logging                              |
| `test/`        | Automated application tests                         |

## Validate

```shell
npm run lint
npm test
npm audit --audit-level=high
```

Tests use in-memory SQLite and validate the Mongoose schemas without connecting to MongoDB.

## Deploy to Render

This application requires a Node.js web service; GitHub Pages cannot run the server.

See [CHANGELOG.md](CHANGELOG.md) for the Render configuration and release procedure.

Public demonstrations run in read-only mode and use fictional records.
The default production SQLite database is in memory and resets when the service restarts.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

The original project and its contributions are preserved in Git history.
The historical unfinished user-management example was contributed by Vikas Baswapuram.

## License

[MIT License](LICENSE).
