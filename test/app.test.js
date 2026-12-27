// ============================================================
// test/app.test.js
// ============================================================
//
// Automated tests for Express routes and HTTP responses.
//
// REQ: Node.js 24 or newer.
// OBS: Tests run without a MongoDB connection.
//
// How to Run:
//   npm test
// ============================================================

// === Require Dependencies ===

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../app.js");

// === Start Test Server ===

let server;
let baseURL;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseURL = `http://127.0.0.1:${server.address().port}`;
});

// === Stop Test Server ===

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

// === Test HTML Pages ===

for (const route of [
  "/",
  "/index",
  "/about/dev1",
  "/about/dev2",
  "/about/dev3",
]) {
  test(`GET ${route} returns HTML`, async () => {
    const response = await fetch(baseURL + route);

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /text\/html/);

    const html = await response.text();
    assert.ok(html.length > 0);
  });
}

// === Test Static Assets ===

test("GET /css/main.css returns CSS", async () => {
  const response = await fetch(baseURL + "/css/main.css");

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/css/);
  await response.text();
});

test("GET /favicon.ico returns an image", async () => {
  const response = await fetch(baseURL + "/favicon.ico");

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /image\//);
  await response.arrayBuffer();
});

// === Test MongoDB-Dependent Routes ===

for (const resource of [
  "developer",
  "customer",
  "product",
  "order",
  "orderlineitem",
]) {
  test(`GET /${resource} without MongoDB returns 503`, async () => {
    const response = await fetch(`${baseURL}/${resource}`);

    assert.equal(response.status, 503);
    await response.text();
  });

  test(`GET /${resource}/findall without MongoDB returns JSON error`, async () => {
    const response = await fetch(`${baseURL}/${resource}/findall`);

    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      error: "MongoDB is not available.",
    });
  });
}

// === Test Unrecognized Routes ===

test("GET /not-a-route returns 404", async () => {
  const response = await fetch(baseURL + "/not-a-route");

  assert.equal(response.status, 404);
  await response.text();
});
