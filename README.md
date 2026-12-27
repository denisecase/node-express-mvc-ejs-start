# node-express-mvc-ejs-start

[![Live App](https://img.shields.io/badge/Live_App-Render-46E3B7?logo=render&logoColor=black)](https://node-express-mvc-ejs-start.onrender.com/)
[![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![EJS](https://img.shields.io/badge/EJS-templates-B4CA65?logo=ejs&logoColor=white)](https://ejs.co/)
[![SQLite](https://img.shields.io/badge/SQLite-database-003B57?logo=sqlite&logoColor=white)](https://sqlite.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Check Links](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/links.yml/badge.svg)](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/links.yml)
[![SBOM](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/sbom.yml/badge.svg)](https://github.com/denisecase/node-express-mvc-ejs-start/actions/workflows/sbom.yml)

A collaborative full-stack starter application by the Northwest web app developers.

Explore HTTP requests, the Model-View-Controller (MVC) pattern,
server-side HTML rendering, JSON APIs, and database operations.

## Technologies

- [Node.js](https://nodejs.org/) JavaScript runtime.
- [Express](https://expressjs.com/) web framework.
- [EJS](https://ejs.co/) server-side templates.
- [SQLite](https://sqlite.org/) relational database via the native Node.js SQLite module.
- [MongoDB](https://www.mongodb.com/) document database via [Mongoose](https://mongoosejs.com/) (optional).
- [Pug](https://pugjs.org/) additional template engine.
- [Winston](https://www.npmjs.com/package/winston) application logging.

## Prerequisites

- Node.js 24.15 or later in the Node.js 24 release line (includes npm).
- Git.
- A web browser and text editor.

No cloud account or separate database installation
is required to start the application.

MongoDB is required to explore the document database examples
and CRUD operations.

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

The local SQLite database is initialized at `database/db.sqlite`.
Local changes persist across restarts.

The application starts with or without MongoDB.
Without MongoDB, routes requiring the document database return
HTTP status code 503 (Service Unavailable).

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

With MongoDB connected, each resource supports create, read, update,
and delete (CRUD) operations in local development.

The application demonstrates 50 HTTP endpoints across five resources.

| Operation         | HTTP Method | Example Route           |
| ----------------- | ----------- | ----------------------- |
| Retrieve all JSON | GET         | `/developer/findall`    |
| Retrieve one JSON | GET         | `/developer/findone/99` |
| List records      | GET         | `/developer`            |
| Show create form  | GET         | `/developer/create`     |
| Show details      | GET         | `/developer/details/99` |
| Show edit form    | GET         | `/developer/edit/99`    |
| Confirm deletion  | GET         | `/developer/delete/99`  |
| Create record     | POST        | `/developer/save`       |
| Update record     | POST        | `/developer/save/99`    |
| Delete record     | POST        | `/developer/delete/99`  |

The same routing conventions apply to customers, products,
orders, and order line items.

## Optional MongoDB Example

Use a local MongoDB server or a dedicated demonstration database on [MongoDB Atlas](https://www.mongodb.com/atlas).

Set these values in `.env`:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=node_express_mvc_demo_v3
```

For MongoDB Atlas, replace the local connection URI with the connection
string provided by Atlas.

SQLite and MongoDB demonstrate two different approaches to data storage.

- SQLite demonstrates relational database initialization using SQL.
- MongoDB demonstrates document storage, Mongoose schemas,
  and CRUD operations through MVC controllers.

During local development, the application automatically seeds empty
MongoDB collections using the demonstration records in `data/`.

| Collection     | Seed Records |
| -------------- | -----------: |
| developers     |            2 |
| customers      |            4 |
| products       |            4 |
| orders         |           12 |
| orderlineitems |           18 |
| Total          |           40 |

Use a dedicated demonstration database.
Do not connect this application to a private or production database.

See [CHANGELOG.md](CHANGELOG.md) for MongoDB Atlas configuration instructions.

## Code Organization

| Path           | Purpose                                              |
| -------------- | ---------------------------------------------------- |
| `app.js`       | Configure Express and start the server               |
| `routes/`      | Delegate requests to resource controllers            |
| `controllers/` | Handle HTTP requests and responses                   |
| `models/`      | Resource field definitions and Mongoose schemas      |
| `database/`    | Local SQLite database files                          |
| `data/`        | Original collaborative demonstration records         |
| `scripts/`     | Database verification, repair, and integration tests |
| `views/`       | EJS templates                                        |
| `public/`      | Static assets                                        |
| `utils/`       | Validation and logging                               |
| `test/`        | Automated application tests                          |

## Validate

```shell
npm run lint
npm test
npm audit --audit-level=high
```

The application tests run without a MongoDB connection.

### Integration Testing with MongoDB

Configure MongoDB and start the application without watch mode:

```shell
npm start
```

In a second terminal, run:

```shell
node --test scripts/check-endpoints.js
node --env-file=.env scripts/seed-data.js check
```

Integration tests exercise all 50 MongoDB HTTP endpoints.
They create, update, and delete temporary demonstration records.

### Automated Test Coverage

| Test Category             | Tests |
| ------------------------- | ----: |
| Application tests         |    18 |
| MongoDB JSON endpoints    |    10 |
| MongoDB EJS views         |    25 |
| MongoDB create operations |     5 |
| MongoDB update operations |     5 |
| MongoDB delete operations |     5 |
| Total                     |    68 |

See [CONTRIBUTING.md](CONTRIBUTING.md) for additional verification
and database repair instructions.
Tests use in-memory SQLite and validate the
Mongoose schemas without connecting to MongoDB.

## Deploy to Render

This application requires a Node.js web service; GitHub Pages cannot run the server.

See [CHANGELOG.md](CHANGELOG.md) for the Render configuration and release procedure.

For public demos, use a dedicated MongoDB database
with read-only database credentials.

The production SQLite database is initialized in memory.
Local SQLite changes do not persist across service restarts.
The default production SQLite database is in memory
and resets when the service restarts.

## Changelog

[CHANGELOG.md](CHANGELOG.md)

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md)

This project represents the collaborative work of Northwest web app developers.

The original project, contributor attribution, and development history
are preserved in Git.

## Contributors

- [Contributors](https://github.com/denisecase/node-express-mvc-ejs-start/graphs/contributors)

## Deployed App

[Deployed App](https://node-express-mvc-ejs-start.onrender.com/)

The application is hosted on Render's free tier.
Please allow time for the service to start after a period of inactivity.

## License

[MIT](LICENSE)
