import "server-only";
import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
const cookieName = "shopsphere-session";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
export async function currentUser() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({where:{tokenHash:digest(token)}, include:{user:{select:{id:true,name:true,email:true,role:true}}}});
  return session && session.expiresAt > new Date() ? session.user : null;
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await prisma.session.deleteMany({where:{tokenHash:digest(token)}});
  jar.delete(cookieName);
}
export async function startSession(userId: number) {
  await endSession();
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now()+7*86400000);
  await prisma.session.create({data:{userId,tokenHash:digest(token),expiresAt}});
  (await cookies()).set(cookieName,token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV === "production" && process.env.AUTH_INSECURE_LOCAL !== "true",path:"/",expires:expiresAt});
}
