import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { z } from "zod";
const schema = z.object({customerName:z.string().trim().min(2).max(100),phone:z.string().trim().regex(/^\d{10}$/),address:z.string().trim().min(5).max(500),city:z.string().trim().min(2).max(100),postalCode:z.string().regex(/^\d{6}$/),items:z.array(z.object({productId:z.number().int().positive().max(2147483647),quantity:z.number().int().min(1).max(10)})).min(1).max(100)});
class StockError extends Error {}
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({error:"Invalid origin"},{status:403});
  const user = await currentUser();
  if (!user) return NextResponse.json({error:"Please log in"},{status:401});
  const parsed = schema.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return NextResponse.json({error:"Invalid delivery details or cart"},{status:400});
  const {items,...delivery}=parsed.data;
  if (new Set(items.map(i=>i.productId)).size!==items.length) return NextResponse.json({error:"Duplicate products"},{status:400});
  try {
    const order=await prisma.$transaction(async tx=>{
      let total=new Prisma.Decimal(0);
      const lines=[];
      for(const item of [...items].sort((a,b)=>a.productId-b.productId)) {
        const updated=await tx.product.updateMany({where:{id:item.productId,isActive:true,stockQuantity:{gte:item.quantity}},data:{stockQuantity:{decrement:item.quantity}}});
        if(updated.count!==1) throw new StockError("A product is unavailable or has insufficient stock");
        const p=await tx.product.findUniqueOrThrow({where:{id:item.productId}});
        total=total.add(p.price.mul(item.quantity));
        lines.push({productId:p.id,productName:p.name,price:p.price,quantity:item.quantity});
      }
      return tx.order.create({data:{...delivery,userId:user.id,total,items:{create:lines}},select:{id:true}});
    });
    return NextResponse.json(order,{status:201});
  } catch(e) {
    if(e instanceof StockError) return NextResponse.json({error:e.message},{status:409});
    console.error("Order creation failed",e);
    return NextResponse.json({error:"Unable to place order"},{status:500});
  }
}