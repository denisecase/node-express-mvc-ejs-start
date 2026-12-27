// ============================================================
// scripts/seed-data.js
// ============================================================
//
// Verify and repair MongoDB demonstration data.
//
// REQ: Node.js 24 and a configured local .env file.
// OBS: Checking is read-only.
// OBS: Repair replaces matching demonstration records and inserts
//      missing records in the specified collection.
//
// How to Run:
//   node --env-file=.env scripts/seed-data.js check
//   node --env-file=.env scripts/seed-data.js repair orders
// ============================================================

// === Require Dependencies ===

const mongoose = require("mongoose");

// === Define Demonstration Collections ===

const collections = [
  "developers",
  "customers",
  "products",
  "orders",
  "orderlineitems",
];

// === Verify Collection Counts ===

async function check() {
  const results = [];

  for (const name of collections) {
    const records = require(`../data/${name}.json`);
    const collection = mongoose.connection.db.collection(name);
    const expected = records.length;
    const actual = await collection.countDocuments();

    results.push({
      collection: name,
      expected,
      actual,
      match: expected === actual,
    });
  }

  console.table(results);

  if (results.some((result) => !result.match)) {
    process.exitCode = 1;
  }
}

// === Repair Demonstration Records ===

async function repair(name) {
  if (!collections.includes(name)) {
    throw new Error("Invalid demonstration collection.");
  }

  if (process.env.NODE_ENV !== "development") {
    throw new Error("Repair requires development mode.");
  }

  if (process.env.DB_NAME !== "node_express_mvc_demo_v3") {
    throw new Error("Repair requires the demonstration database.");
  }

  const records = require(`../data/${name}.json`);
  const collection = mongoose.connection.db.collection(name);

  await collection.bulkWrite(
    records.map((record) => ({
      replaceOne: {
        filter: { _id: record._id },
        replacement: record,
        upsert: true,
      },
    })),
  );

  console.log(`Repaired demonstration collection: ${name}`);
}

// === Connect and Execute Requested Operation ===

async function main() {
  const [operation = "check", name] = process.argv.slice(2);

  if (!["check", "repair"].includes(operation)) {
    throw new Error("Expected check or repair.");
  }

  if (!process.env.MONGODB_URI || !process.env.DB_NAME) {
    throw new Error("MongoDB environment variables are required.");
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME,
    serverSelectionTimeoutMS: 5000,
  });

  try {
    if (operation === "repair") {
      await repair(name);
    }

    await check();
  } finally {
    await mongoose.disconnect();
  }
}

// === Run the Script ===

main().catch((error) => {
  console.error(`Operation failed: ${error.name}`);
  process.exitCode = 1;
});
