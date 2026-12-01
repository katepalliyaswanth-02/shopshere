
import "dotenv/config";

import { PrismaClient } from "@prisma/client";

// ==========================================
// DATABASE CLIENT
// ==========================================

const prisma = new PrismaClient();

const ROLLBACK_MESSAGE =
  "SHOPSPHERE_CONSTRAINT_TEST_ROLLBACK";

// ==========================================
// VERIFY DATABASE IDENTITY
// ==========================================

async function verifyDatabaseIdentity(): Promise<void> {
  const identity = await prisma.$queryRaw<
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

  if (
    identity[0]?.database !== "shopsphere_db" ||
    identity[0]?.username !== "shopsphere_app" ||
    identity[0]?.port !== 5433
  ) {
    throw new Error(
      "Incorrect database connection. Constraint tests cancelled."
    );
  }

  console.log("[PASS] Database identity verified");
}

// ==========================================
// MAIN CONSTRAINT VERIFICATION
// ==========================================

async function main(): Promise<void> {
  console.log("\n======================================");
  console.log(" SHOPSPHERE CONSTRAINT VERIFICATION");
  console.log("======================================\n");

  await verifyDatabaseIdentity();

  try {
    await prisma.$transaction(
      async (tx) => {
        // Verify that the test product exists.

        const product = await tx.product.findUnique({
          where: {
            id: 1,
          },
        });

        if (!product || product.price.lte(0)) {
          throw new Error(
            "Expected seeded product 1 with a positive price."
          );
        }

        console.log("[PASS] Test product found");

        // Execute PostgreSQL constraint tests.

        await tx.$executeRaw`
          DO $$
          DECLARE
            actual_constraint text;
          BEGIN

            -- TEST 1: Negative selling price.

            BEGIN
              UPDATE products
              SET price = -1
              WHERE id = 1;

              RAISE EXCEPTION
                'Negative price was accepted';

            EXCEPTION WHEN check_violation THEN

              GET STACKED DIAGNOSTICS
                actual_constraint = CONSTRAINT_NAME;

              IF actual_constraint <>
                'products_price_nonnegative'
              THEN
                RAISE;
              END IF;
            END;


            -- TEST 2: Invalid original price.

            BEGIN
              UPDATE products
              SET "originalPrice" = 0
              WHERE id = 1;

              RAISE EXCEPTION
                'Invalid original price was accepted';

            EXCEPTION WHEN check_violation THEN

              GET STACKED DIAGNOSTICS
                actual_constraint = CONSTRAINT_NAME;

              IF actual_constraint <>
                'products_original_price_valid'
              THEN
                RAISE;
              END IF;
            END;


            -- TEST 3: Negative stock quantity.

            BEGIN
              UPDATE products
              SET "stockQuantity" = -1
              WHERE id = 1;

              RAISE EXCEPTION
                'Negative stock was accepted';

            EXCEPTION WHEN check_violation THEN

              GET STACKED DIAGNOSTICS
                actual_constraint = CONSTRAINT_NAME;

              IF actual_constraint <>
                'products_stock_nonnegative'
              THEN
                RAISE;
              END IF;
            END;


            -- TEST 4: Invalid product rating.

            BEGIN
              UPDATE products
              SET rating = 6
              WHERE id = 1;

              RAISE EXCEPTION
                'Invalid rating was accepted';

            EXCEPTION WHEN check_violation THEN

              GET STACKED DIAGNOSTICS
                actual_constraint = CONSTRAINT_NAME;

              IF actual_constraint <>
                'products_rating_valid'
              THEN
                RAISE;
              END IF;
            END;


            -- TEST 5: Negative review count.

            BEGIN
              UPDATE products
              SET "reviewCount" = -1
              WHERE id = 1;

              RAISE EXCEPTION
                'Negative review count was accepted';

            EXCEPTION WHEN check_violation THEN

              GET STACKED DIAGNOSTICS
                actual_constraint = CONSTRAINT_NAME;

              IF actual_constraint <>
                'products_review_count_nonnegative'
              THEN
                RAISE;
              END IF;
            END;

          END;
          $$;
        `;

        // Deliberately roll back the test transaction.

        throw new Error(ROLLBACK_MESSAGE);
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    );
  } catch (error: unknown) {
    // Accept only our intentional rollback.

    if (
      !(error instanceof Error) ||
      error.message !== ROLLBACK_MESSAGE
    ) {
      throw error;
    }
  }

  // ==========================================
  // SUCCESSFUL TEST RESULTS
  // ==========================================

  console.log("[PASS] Negative selling price rejected");
  console.log("[PASS] Invalid original price rejected");
  console.log("[PASS] Negative stock rejected");
  console.log("[PASS] Invalid rating rejected");
  console.log("[PASS] Negative review count rejected");

  console.log("\n=== CONSTRAINT TEST SUMMARY ===");

  console.log("Total checks : 5");
  console.log("Passed       : 5");
  console.log("Failed       : 0");

  console.log(
    "\nConstraint tests completed successfully."
  );

  console.log(
    "Test transaction rolled back safely."
  );
}

// ==========================================
// EXECUTION AND ERROR HANDLING
// ==========================================

main()
  .catch((error: unknown) => {
    console.error(
      "\nConstraint verification failed:",
      error
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
