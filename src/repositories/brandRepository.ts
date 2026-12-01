
import "server-only";

import { prisma } from "@/lib/prisma";

export async function findBrands() {
  return prisma.brand.findMany({
    where: {
      products: {
        some: {
          isActive: true,
        },
      },
    },

    select: {
      id: true,
      name: true,
      slug: true,

      _count: {
        select: {
          products: {
            where: {
              isActive: true,
            },
          },
        },
      },
    },

    orderBy: [
      { name: "asc" },
      { id: "asc" },
    ],
  });
}
