
import "dotenv/config";

import assert from "node:assert/strict";

import { Prisma, PrismaClient } from "@prisma/client";

import { products } from "../src/data/products";
import { productDetails } from "../src/data/productDetails";

const prisma = new PrismaClient();

let passed = 0;
let failed = 0;

async function check(
  name: string,
  action: () => void | Promise<void>
): Promise<void> {
  try {
    await action();

    passed++;

    console.log(`[PASS] ${name}`);
  } catch (error: unknown) {
    failed++;

    console.error(`[FAIL] ${name}`);
    console.error(error);
  }
}

async function main(): Promise<void> {
  console.log("\n======================================");
  console.log(" SHOPSPHERE DATABASE VERIFICATION");
  console.log("======================================\n");

  // CHECK 1: Database connection and identity.

  await check("Database connectivity and identity", async () => {
    const result = await prisma.$queryRaw<
      Array<{
        database: string;
        username: string;
        port: number;
      }>
    >`
      SELECT
        current_database()::text AS database,
        current_user::text AS username,
        inet_server_port() AS port
    `;

    assert.equal(result[0]?.database, "shopsphere_db");
    assert.equal(result[0]?.username, "shopsphere_app");
    assert.equal(result[0]?.port, 5433);
  });

  if (failed > 0) {
    throw new Error("Database identity verification failed.");
  }

  const records = await prisma.product.findMany({
    include: {
      category: true,
      brand: true,
      details: true,
    },
    orderBy: {
      id: "asc",
    },
  });

  // CHECK 2: Product count.

  await check("Product count is correct", () => {
    assert.equal(records.length, products.length);
  });

  // CHECK 3: Category count.

  await check("Category count is correct", async () => {
    const expectedCount = new Set(
      products.map((product) => product.category)
    ).size;

    assert.equal(
      await prisma.category.count(),
      expectedCount
    );
  });

  // CHECK 4: Brand count.

  await check("Brand count is correct", async () => {
    const expectedCount = new Set(
      products.map((product) => product.brand)
    ).size;

    assert.equal(
      await prisma.brand.count(),
      expectedCount
    );
  });

  // CHECK 5: Product detail count.

  await check("Product detail count is correct", async () => {
    assert.equal(
      await prisma.productDetail.count(),
      products.length
    );
  });

  // CHECKS 6-11: Verify all six products.

  for (const source of products) {
    await check(
      `Product ${source.id}: ${source.name}`,
      () => {
        const record = records.find(
          (product) => product.id === source.id
        );

        assert.ok(record, "Product record missing");

        const sourceDetails = productDetails[source.id];

        assert.ok(sourceDetails, "Source details missing");
        assert.ok(record.details, "Database details missing");

        assert.equal(record.id, source.id);
        assert.equal(record.name, source.name);

        assert.equal(
          record.category.name,
          source.category
        );

        assert.equal(
          record.brand.name,
          source.brand
        );

        assert.ok(
          record.price.equals(source.price)
        );

        assert.ok(
          record.originalPrice.equals(
            source.originalPrice
          )
        );

        assert.equal(record.rating, source.rating);

        assert.equal(
          record.reviewCount,
          source.reviewCount
        );

        assert.equal(record.image, source.image);

        assert.equal(
          record.stockQuantity,
          source.inStock ? 100 : 0
        );

        assert.equal(record.isActive, true);

        assert.equal(
          record.sku,
          `SS-${String(source.id).padStart(6, "0")}`
        );

        assert.equal(
          record.details.productId,
          source.id
        );

        assert.equal(
          record.details.description,
          sourceDetails.description
        );

        assert.deepEqual(
          record.details.content,
          JSON.parse(JSON.stringify(sourceDetails))
        );
      }
    );
  }

  // CHECK 12: Unique product SKUs.

  await check("All product SKUs are unique", () => {
    const uniqueSkus = new Set(
      records.map((product) => product.sku)
    );

    assert.equal(uniqueSkus.size, records.length);
  });

  // CHECK 13: Unique product slugs.

  await check("All product slugs are unique", () => {
    const uniqueSlugs = new Set(
      records.map((product) => product.slug)
    );

    assert.equal(uniqueSlugs.size, records.length);
  });

  // CHECK 14: Total selling price.

  await check("Total catalog selling price is correct", () => {
    const expectedTotal = products.reduce(
      (total, product) => total.plus(product.price),
      new Prisma.Decimal(0)
    );

    const actualTotal = records.reduce(
      (total, product) => total.plus(product.price),
      new Prisma.Decimal(0)
    );

    assert.ok(actualTotal.equals(expectedTotal));

    console.log(
      `       Catalog total: INR ${actualTotal.toFixed(2)}`
    );
  });

  // FINAL SUMMARY

  console.log("\n=== DATABASE VERIFICATION SUMMARY ===");

  console.log(`Total checks : ${passed + failed}`);
  console.log(`Passed       : ${passed}`);
  console.log(`Failed       : ${failed}`);

  if (failed > 0) {
    throw new Error("Database verification failed.");
  }

  console.log(
    "\nAll ShopSphere database verification checks passed."
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
