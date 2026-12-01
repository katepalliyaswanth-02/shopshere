"use server";

import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateInventory(form: FormData) {
  const user = await currentUser();
  if (user?.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const id = Number(form.get("id"));
  const stock = Number(form.get("stock"));

  if (!Number.isInteger(id) || id < 1 ||
      !Number.isInteger(stock) || stock < 0 ||
      stock > 1000000) {
    throw new Error("Invalid inventory");
  }

  await prisma.product.update({
    where: { id },
    data: { stockQuantity: stock }
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/search");
}
