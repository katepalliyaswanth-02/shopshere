
import "server-only";

import { prisma } from "@/lib/prisma";

export async function findCategories() {
  return prisma.category.findMany({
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
