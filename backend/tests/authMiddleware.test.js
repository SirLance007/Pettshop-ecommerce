const { afterEach, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { protect, admin } = require("../middleware/authMiddleware");

const originalJwtSecret = process.env.JWT_SECRET;
const originalFindById = User.findById;
const secret = "test-secret";

afterEach(() => {
  User.findById = originalFindById;
  if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalJwtSecret;
});

function createResponse() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

describe("authentication middleware", () => {
  it("rejects requests without a bearer token", async () => {
    const response = createResponse();
    let nextCalled = false;

    await protect({ headers: {} }, response, () => { nextCalled = true; });

    assert.equal(response.statusCode, 401);
    assert.deepEqual(response.body, { message: "Not authorized, no token provided" });
    assert.equal(nextCalled, false);
  });

  it("attaches the authenticated user and continues", async () => {
    process.env.JWT_SECRET = secret;
    const user = { _id: "user-123", role: "customer" };
    const select = async (fields) => {
      assert.equal(fields, "-password");
      return user;
    };
    User.findById = (id) => {
      assert.equal(id, "user-123");
      return { select };
    };
    const response = createResponse();
    let nextCalled = false;
    const token = jwt.sign({ user: { id: "user-123" } }, secret);
    const request = { headers: { authorization: `Bearer ${token}` } };

    await protect(request, response, () => { nextCalled = true; });

    assert.equal(request.user, user);
    assert.equal(nextCalled, true);
    assert.equal(response.statusCode, undefined);
  });

  it("rejects invalid bearer tokens", async () => {
    process.env.JWT_SECRET = secret;
    const response = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};
    try {
      await protect({ headers: { authorization: "Bearer invalid-token" } }, response, () => {});
    } finally {
      console.error = originalConsoleError;
    }

    assert.equal(response.statusCode, 401);
    assert.deepEqual(response.body, { message: "Not authorized, token failed" });
  });
});

describe("admin middleware", () => {
  it("continues for an admin user", () => {
    let nextCalled = false;

    admin({ user: { role: "admin" } }, createResponse(), () => { nextCalled = true; });

    assert.equal(nextCalled, true);
  });

  it("returns forbidden for a non-admin user", () => {
    const response = createResponse();

    admin({ user: { role: "customer" } }, response, () => {});

    assert.equal(response.statusCode, 403);
    assert.deepEqual(response.body, { message: "Not authorized as an admin" });
  });
});
