// ============================================================
// scripts/check-endpoints.js
// ============================================================
//
// Verify HTTP endpoints with MongoDB connected.
//
// REQ: Application running with MongoDB configured.
//
// How to Run:
//   node --test scripts/check-endpoints.js
// ============================================================

// === Require Dependencies ===

const { test } = require("node:test");
const assert = require("node:assert/strict");

// === Configure Endpoints ===

const baseURL = "http://127.0.0.1:3004";

const resources = [
  "developer",
  "customer",
  "product",
  "order",
  "orderlineitem",
];

// === Test Document Database Endpoints ===

for (const resource of resources) {
  test(`GET /${resource}/findall returns JSON records`, async () => {
    const response = await fetch(
      `${baseURL}/${resource}/findall`,
      { signal: AbortSignal.timeout(5000) },
    );

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /application\/json/);

    const records = await response.json();

    assert.ok(Array.isArray(records));
    assert.ok(records.length > 0);
  });
}

// === Test Individual Document Retrieval ===

for (const resource of resources) {
  const records = require(`../data/${resource}s.json`);
  const id = records[0]._id;

  test(`GET /${resource}/findone/${id} returns the requested record`, async () => {
    const response = await fetch(
      `${baseURL}/${resource}/findone/${id}`,
      { signal: AbortSignal.timeout(5000) },
    );

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /application\/json/);

    const record = await response.json();

    assert.equal(record._id, id);
  });
}

// === Test EJS Views ===

for (const resource of resources) {
  const records = require(`../data/${resource}s.json`);
  const id = records[0]._id;

  const paths = [
    `/${resource}`,
    `/${resource}/create`,
    `/${resource}/details/${id}`,
    `/${resource}/edit/${id}`,
    `/${resource}/delete/${id}`,
  ];

  for (const path of paths) {
    test(`GET ${path} returns an HTML view`, async () => {
      const response = await fetch(`${baseURL}${path}`, {
        signal: AbortSignal.timeout(5000),
        redirect: "manual",
      });

      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type"), /text\/html/);

      const html = await response.text();

      assert.ok(html.trim().length > 0);
    });
  }
}

// === Configure Temporary Demonstration Records ===

const { randomInt } = require("node:crypto");

function createTestRecord(resource, id) {
  const records = {
    developer: {
      _id: id,
      email: `developer${id}@example.com`,
      given: "Test",
      family: "Developer",
      street1: "100 Example Street",
      street2: "",
      city: "Maryville",
      state: "MO",
      zip: "64468",
      country: "United States",
      url: "https://example.com",
    },
    customer: {
      _id: id,
      email: `customer${id}@example.com`,
      given: "Test",
      family: "Customer",
      street1: "200 Example Street",
      street2: "",
      city: "Maryville",
      state: "MO",
      zip: "64468",
      country: "United States",
    },
    product: {
      _id: id,
      productKey: `TEST-${id}`,
      description: "Test product",
      unitPrice: 9.99,
    },
    order: {
      _id: id,
      orderID: id,
      email: `order${id}@example.com`,
      datePlaced: "2026-12-01",
      dateShipped: "2026-12-04",
      paymentType: "cash",
      paid: false,
    },
    orderlineitem: {
      _id: id,
      orderID: 101,
      lineNumber: id,
      productID: 10,
      quantity: 2,
    },
  };

  return records[resource];
}

// === Configure Expected Updates ===

const updates = {
  developer: { given: "Updated" },
  customer: { city: "Kansas City" },
  product: { unitPrice: 12.75 },
  order: { paymentType: "credit card", paid: true },
  orderlineitem: { quantity: 5 },
};

// === Submit an HTML Form Using HTTP POST ===

async function postForm(path, data = {}) {
  return fetch(`${baseURL}${path}`, {
    method: "POST",
    body: new URLSearchParams(data),
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
}

// === Retrieve a Record by ID ===

async function getRecord(resource, id) {
  const response = await fetch(
    `${baseURL}/${resource}/findone/${id}`,
    { signal: AbortSignal.timeout(5000) },
  );

  if (response.status === 404) {
    return null;
  }

  assert.equal(response.status, 200);
  return response.json();
}

// === Verify Successful Form Submission ===

function verifyRedirect(response, resource) {
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), `/${resource}`);
}

// === Create a Temporary Record and Register Cleanup ===

async function createTemporaryRecord(t, resource) {
  const id = randomInt(100000000, 1000000000);
  const record = createTestRecord(resource, id);

  // Verify that the ID is available before creating a record.
  const existing = await getRecord(resource, id);
  assert.equal(existing, null);

  const response = await postForm(`/${resource}/save`, record);
  verifyRedirect(response, resource);

  // Remove the temporary record after the test, even if an assertion fails.
  t.after(async () => {
    const remaining = await getRecord(resource, id);

    if (remaining !== null) {
      const cleanup = await postForm(`/${resource}/delete/${id}`);
      verifyRedirect(cleanup, resource);

      const deleted = await getRecord(resource, id);
      assert.equal(deleted, null);
    }
  });

  return record;
}

// === Test Creating Records ===

for (const resource of resources) {
  test(`POST /${resource}/save creates a record`, async (t) => {
    const record = await createTemporaryRecord(t, resource);
    const saved = await getRecord(resource, record._id);

    assert.ok(saved);
    assert.equal(saved._id, record._id);

    for (const [field, value] of Object.entries(record)) {
      // Mongoose serializes dates as ISO date-time strings.
      if (field === "datePlaced" || field === "dateShipped") {
        assert.equal(saved[field].slice(0, 10), value);
      } else if (resource === "developer" &&
                 (field === "street1" || field === "street2")) {
        // The developer schema does not define street addresses.
        continue;
      } else {
        assert.equal(saved[field], value, `Check ${resource}.${field}`);
      }
    }
  });
}

// === Test Updating Records ===

for (const resource of resources) {
  test(`POST /${resource}/save/:id updates a record`, async (t) => {
    const record = await createTemporaryRecord(t, resource);

    const updatedRecord = {
      ...record,
      ...updates[resource],
    };

    const response = await postForm(
      `/${resource}/save/${record._id}`,
      updatedRecord,
    );

    verifyRedirect(response, resource);

    const saved = await getRecord(resource, record._id);

    assert.ok(saved);
    assert.equal(saved._id, record._id);

    for (const [field, value] of Object.entries(updates[resource])) {
      assert.equal(saved[field], value, `Check ${resource}.${field}`);
    }
  });
}

// === Test Deleting Records ===

for (const resource of resources) {
  test(`POST /${resource}/delete/:id deletes a record`, async (t) => {
    const record = await createTemporaryRecord(t, resource);

    const response = await postForm(
      `/${resource}/delete/${record._id}`,
    );

    verifyRedirect(response, resource);

    const deleted = await getRecord(resource, record._id);
    assert.equal(deleted, null);
  });
}
