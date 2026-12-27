// ============================================================
// app.js
// ============================================================
//
// Express MVC application demonstrating EJS and Pug templates,
// JSON responses, and relational and document databases.
//
// REQ: Node.js 24.15 or newer in the Node 24 release line.
// OBS: MongoDB requires a configured connection.
// OBS: SQLite does not require a separate database server.
//
// How to Run:
//   npm ci
//   npm run dev
//
// Open http://127.0.0.1:3004/ in a browser.
// ============================================================

// === Require Module Dependencies ===

const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const favicon = require("serve-favicon");
const path = require("node:path");
const fs = require("node:fs");
const { DatabaseSync } = require("node:sqlite");
const mongoose = require("mongoose");
const passport = require("passport");
const LOG = require("./utils/logger.js");

// === Create Express App ===

const app = express();

// === Load Environment Variables ===

// Load environment variables from .env file, if present.
const envPath = path.join(__dirname, ".env");

if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
  LOG.info("Environment variables loaded into process.env.");
}

// Configure the server port.
const port = Number(process.env.PORT || 3004);
LOG.info(`Running on ${port}`);

// Are we in production or development?
const isProduction = process.env.NODE_ENV === "production";
LOG.info(`Environment isProduction = ${isProduction}`);

// === Connect to NoSQL Datastore ===

const dbURI =
  process.env.MONGODB_URI ||
  (isProduction ? process.env.ATLAS_URI : process.env.LOCAL_MONGODB_URI);

const DB_NAME = process.env.DB_NAME;
const connection = mongoose.connection;
let mongoReady = false;

// Reusable function to seed a collection of documents.
async function seed(collectionName) {
  const collection = connection.db.collection(collectionName);

  if ((await collection.countDocuments()) === 0) {
    await collection.insertMany(require("./data/" + collectionName + ".json"));
    LOG.info(`Seeded collection: ${collectionName}`);
  }
}

// Mongoose connections emit events.
connection.on("connected", () => LOG.info("MongoDB connected."));
connection.on("disconnected", () => LOG.warn("MongoDB disconnected."));
connection.on("reconnected", () => LOG.info("MongoDB reconnected."));
connection.on("error", () => LOG.error("MongoDB connection error."));

async function connectMongoDB() {
  if (!dbURI) {
    LOG.info(
      "MongoDB not configured. Document database routes are unavailable.",
    );
    return;
  }

  try {
    await mongoose.connect(dbURI, {
      ...(DB_NAME ? { dbName: DB_NAME } : {}),
      serverSelectionTimeoutMS: 5000,
    });

    // Seed existing demonstration data only during local development.
    if (!isProduction) {
      for (const name of [
        "developers",
        "customers",
        "products",
        "orders",
        "orderlineitems",
      ]) {
        await seed(name);
      }
    }

    mongoReady = true;
  } catch (error) {
    LOG.warn(
      `MongoDB initialization failed (${error.name}, code ${error.code}).`,
    );
  }
}

// === Add a Relational Datastore ===

const dbfile = "db.sqlite";
const dbpath = path.join(__dirname, "database", dbfile);

// Initialize the existing SQLite database without re-seeding passwords.
function initializeSQLite() {
  const sqldb = new DatabaseSync(isProduction ? ":memory:" : dbpath);

  try {
    sqldb.exec(
      "CREATE TABLE IF NOT EXISTS user (email text,password text,userId INTEGER PRIMARY KEY AUTOINCREMENT,userName text)",
    );
    LOG.info("SQLite initialization succeeded.");
  } finally {
    sqldb.close();
  }
}

// === Configure App Settings ===

app.set("host", process.env.HOST || "127.0.0.1");

// Set the root view folder.
app.set("views", path.join(__dirname, "views"));

// Specify the original view engine (EJS).
app.set("view engine", "ejs");

// Specify the additional view engine (Pug).
app.engine("pug", require("pug").__express);

// === Configure Middleware ===

app.use(favicon(path.join(__dirname, "public", "images", "favicon.ico")));

// Log HTTP requests without query parameters.
app.use((req, res, next) => {
  LOG.debug(`${req.method} ${req.path}`);
  next();
});

// Specify various resources and apply them to our application.
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(
  express.static(path.join(__dirname, "public"), { maxAge: 31557600000 }),
);
app.use(expressLayouts);

// === Configure Passport Authentication ===

// Read Passport configuration.
require("./config/passport");

// Initialize Passport.
app.use(passport.initialize());

// REQ: Configure session middleware and authentication before enabling.
// app.use(passport.session());

// === Configure MongoDB-Dependent Routes ===

// Document database routes require an active MongoDB connection.
app.use(
  ["/developer", "/customer", "/product", "/order", "/orderlineitem"],
  (req, res, next) => {
    if (mongoReady && connection.readyState === 1) {
      return next();
    }

    const message = "MongoDB is not available.";

    if (/^\/find(?:all|one)(?:\/|$)/.test(req.path)) {
      return res.status(503).json({ error: message });
    }

    return res.status(503).render("error", {
      status: 503,
      message,
    });
  },
);

// === Configure Application Routes ===

const routes = require("./routes/index.js");

app.use("/", routes);
LOG.info("Loaded routing.");

// === Handle Unrecognized Routes ===

app.use((req, res) => {
  res.status(404).render("error", {
    status: 404,
    message: "Route not found.",
  });
});

// === Handle Application Errors ===

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  LOG.error("Request failed.");

  res.status(500).render("error", {
    status: 500,
    message: "An unexpected error occurred.",
  });
});

// === Start the Server ===

const host = app.get("host");
const env = isProduction ? "production" : "development";

async function start() {
  await connectMongoDB();
  initializeSQLite();

  app.listen(port, host, () => {
    console.log(`\nApp running at http://${host}:${port}/ with ${env} data`);
    console.log("Press CTRL-C to stop\n");
  });
}

// Start the application when running this file directly.
if (require.main === module) {
  start().catch((error) => {
    LOG.error(`Startup failed (${error.name}).`);
    process.exitCode = 1;
  });
}

// === Export the Application ===

module.exports = app;
