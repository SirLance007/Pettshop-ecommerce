const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const Product = require("../models/Product");

const validProduct = {
  name: "Everyday Dog Collar",
  description: "An adjustable collar for daily walks.",
  price: 24.99,
  sku: "DOG-COLLAR-001",
  category: "Accessories",
  sizes: ["M"],
  colors: ["Blue"],
  collections: "Everyday",
  petType: "Dogs",
  images: [{ url: "https://example.com/collar.jpg" }],
};

describe("Product model validation", () => {
  it("accepts a product with the required fields", () => {
    const product = new Product(validProduct);

    assert.equal(product.validateSync(), undefined);
  });

  it("requires the core product fields", () => {
    const product = new Product({ name: "Incomplete product" });
    const error = product.validateSync();

    assert.ok(error);
    for (const field of ["description", "price", "sku", "category", "sizes", "colors", "collections", "petType"]) {
      assert.ok(error.errors[field], `expected ${field} to be required`);
    }
  });

  it("rejects pet types outside the supported set", () => {
    const product = new Product({ ...validProduct, petType: "Reptiles" });
    const error = product.validateSync();

    assert.ok(error?.errors.petType);
  });
});
