import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/authPassword";
import { startSession, endSession } from "@/lib/auth";
import { z } from "zod";
const schema = z.object({action:z.enum(["register","login","logout"]),email:z.string().trim().email().max(254).optional(),password:z.string().min(8).max(128).optional(),name:z.string().trim().min(2).max(100).optional()});
const fail = (message:string,status=400) => NextResponse.json({message},{status});
export async function POST(req:NextRequest) {
  if (req.headers.get("origin") !== req.nextUrl.origin) return fail("Invalid origin",403);
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return fail("Invalid input");
    const {action,email,password,name}=parsed.data;
    if(action === "logout") { await endSession(); return NextResponse.json({success:true}); }
    if(!email || !password) return fail("Email and password required");
    const normalized=email.toLowerCase();
    if(action === "register") {
      if(!name) return fail("Name required");
      const user=await prisma.user.create({data:{name,email:normalized,passwordHash:hashPassword(password)}});
      await startSession(user.id);
    } else {
      const user=await prisma.user.findUnique({where:{email:normalized}});
      if(!user || !verifyPassword(password,user.passwordHash)) return fail("Invalid email or password",401);
      await startSession(user.id);
    }
    return NextResponse.json({success:true});
  } catch(error) {
    if(typeof error === "object" && error !== null && "code" in error && error.code === "P2002") return fail("Unable to register with this email",409);
    return fail("Unable to complete request",500);
  }
}
