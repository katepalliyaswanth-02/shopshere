
import "dotenv/config";

import { Prisma, PrismaClient } from "@prisma/client";

import { products } from "../src/data/products";
import { productDetails } from "../src/data/productDetails";

// ==========================================
// DATABASE CLIENT
// ==========================================

const prisma = new PrismaClient();

// ==========================================
// SEED CONFIGURATION
// ==========================================

const INITIAL_STOCK_QUANTITY = 100;

const MAX_DATABASE_PRICE = 9999999999.99;

// ==========================================
// SLUG GENERATOR
// ==========================================

function createSlug(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) {
    throw new Error(`Cannot generate slug for: ${value}`);
  }

  return slug;
}

// ==========================================
// SKU GENERATOR
// ==========================================

function createSku(id: number): string {
  return `SS-${String(id).padStart(6, "0")}`;
}

// ==========================================
// SOURCE DATA VALIDATION
// ==========================================

function validateSourceData(): void {
  const productIds = new Set<number>();

  if (products.length === 0) {
    throw new Error("Source product catalog is empty.");
  }

  for (const product of products) {
    // Validate product identity.

    if (
      !Number.isSafeInteger(product.id) ||
      product.id <= 0 ||
      product.id > 2147483647 ||
      productIds.has(product.id)
    ) {
      throw new Error(
        `Invalid or duplicate product ID: ${product.id}`
      );
    }

    productIds.add(product.id);

    if (
      !product.name.trim() ||
      !product.brand.trim() ||
      !product.category.trim()
    ) {
      throw new Error(
        `Missing product identity: ${product.id}`
      );
    }

    // Validate prices.

    if (
      !Number.isFinite(product.price) ||
      !Number.isFinite(product.originalPrice) ||
      product.price < 0 ||
      product.originalPrice < product.price ||
      product.originalPrice > MAX_DATABASE_PRICE
    ) {
      throw new Error(
        `Invalid product prices: ${product.id}`
      );
    }

    const price = new Prisma.Decimal(product.price);

    const originalPrice = new Prisma.Decimal(
      product.originalPrice
    );

    if (
      price.decimalPlaces() > 2 ||
      originalPrice.decimalPlaces() > 2
    ) {
      throw new Error(
        `Invalid price precision: ${product.id}`
      );
    }

    // Validate rating.

    if (
      !Number.isFinite(product.rating) ||
      product.rating < 0 ||
      product.rating > 5
    ) {
      throw new Error(
        `Invalid product rating: ${product.id}`
      );
    }

    // Validate review count.

    if (
      !Number.isSafeInteger(product.reviewCount) ||
      product.reviewCount < 0 ||
      product.reviewCount > 2147483647
    ) {
      throw new Error(
        `Invalid review count: ${product.id}`
      );
    }

    // Validate image and availability.

    if (!product.image.trim()) {
      throw new Error(
        `Missing product image: ${product.id}`
      );
    }

    if (typeof product.inStock !== "boolean") {
      throw new Error(
        `Invalid stock status: ${product.id}`
      );
    }

    // Validate product details.

    const details = productDetails[product.id];

    if (!details || !details.description.trim()) {
      throw new Error(
        `Missing product details: ${product.id}`
      );
    }

    if (
      !Array.isArray(details.highlights) ||
      !Array.isArray(details.specifications)
    ) {
      throw new Error(
        `Invalid product detail structure: ${product.id}`
      );
    }
  }

  console.log("[PASS] Source product data validated.");
}

// ==========================================
// DATABASE IDENTITY VERIFICATION
// ==========================================

async function verifyDatabaseIdentity(): Promise<void> {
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

  const database = result[0];

  if (
    !database ||
    database.database !== "shopsphere_db" ||
    database.username !== "shopsphere_app" ||
    database.port !== 5433
  ) {
    throw new Error(
      "Incorrect database connection. Seed cancelled."
    );
  }

  console.log("[PASS] ShopSphere database identity verified.");
}

// ==========================================
// MAIN SEED FUNCTION
// ==========================================

async function main(): Promise<void> {
  console.log("\n======================================");
  console.log(" SHOPSPHERE DATABASE SEED");
  console.log("======================================\n");

  validateSourceData();

  await verifyDatabaseIdentity();

  await prisma.$transaction(
    async (tx) => {
      for (const product of products) {
        // 1. Create or retrieve category.

        const category = await tx.category.upsert({
          where: {
            name: product.category,
          },
          update: {},
          create: {
            name: product.category,
            slug: createSlug(product.category),
          },
        });

        // 2. Create or retrieve brand.

        const brand = await tx.brand.upsert({
          where: {
            name: product.brand,
          },
          update: {},
          create: {
            name: product.brand,
            slug: createSlug(product.brand),
          },
        });

        // 3. Generate product SKU.

        const sku = createSku(product.id);

        // 4. Protect existing product identities.

        const existingProduct =
          await tx.product.findUnique({
            where: {
              id: product.id,
            },
            select: {
              sku: true,
            },
          });

        if (
          existingProduct &&
          existingProduct.sku !== sku
        ) {
          throw new Error(
            `Product ID conflict: ${product.id}`
          );
        }

        // 5. Create product if it does not exist.

        await tx.product.upsert({
          where: {
            id: product.id,
          },
          update: {},
          create: {
            id: product.id,

            name: product.name,

            slug: `${createSlug(product.name)}-${product.id}`,

            sku,

            categoryId: category.id,

            brandId: brand.id,

            price: new Prisma.Decimal(product.price),

            originalPrice: new Prisma.Decimal(
              product.originalPrice
            ),

            rating: product.rating,

            reviewCount: product.reviewCount,

            image: product.image,

            stockQuantity: product.inStock
              ? INITIAL_STOCK_QUANTITY
              : 0,

            isActive: true,
          },
        });

        // 6. Retrieve source product details.

        const details = productDetails[product.id];

        if (!details) {
          throw new Error(
            `Missing product details: ${product.id}`
          );
        }

        const content = JSON.parse(
          JSON.stringify(details)
        ) as Prisma.InputJsonObject;

        // 7. Create product details.

        await tx.productDetail.upsert({
          where: {
            productId: product.id,
          },
          update: {},
          create: {
            productId: product.id,
            description: details.description,
            content,
          },
        });

        console.log(
          `[READY] ${sku} - ${product.name}`
        );
      }

      // 8. Synchronize the PostgreSQL ID sequence.
      // Do not move an existing sequence backwards.

      await tx.$queryRaw`
        SELECT setval(
          pg_get_serial_sequence('products', 'id'),
          GREATEST(
            COALESCE(
              (SELECT MAX("id") FROM "products"),
              1
            ),
            (SELECT last_value FROM "products_id_seq")
          ),
          true
        )::text AS sequence_value
      `;
    },
    {
      maxWait: 10000,
      timeout: 30000,
    }
  );

  // 9. Count final database records.

  const [
    categoryCount,
    brandCount,
    productCount,
    detailCount,
  ] = await Promise.all([
    prisma.category.count(),
    prisma.brand.count(),
    prisma.product.count(),
    prisma.productDetail.count(),
  ]);

  console.log("\n=== DATABASE SEED SUMMARY ===");

  console.table({
    categories: categoryCount,
    brands: brandCount,
    products: productCount,
    productDetails: detailCount,
  });

  console.log(
    "\nShopSphere database seed completed successfully."
  );
}

// ==========================================
// EXECUTION AND ERROR HANDLING
// ==========================================

main()
  .catch((error: unknown) => {
    console.error("\nDatabase seed failed:", error);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
