//Verify coupon

import { prisma } from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request){
    try{
        const {userId,has} = getAuth(request);
        const {code} = await request.json();

        const coupon = await prisma.coupon.findUnique({
            where:{code: code.toUpperCase()}
        })
        if(!coupon){
            return NextResponse.json({error:"Coupon Not Found"},{status:404});
        }

        if(coupon.forNewUser){
            const userOrders = await prisma.order.findMany({
                where:{userId},
            })
            if(userOrders.length>0){
                return NextResponse.json({error:"Coupon valid for new user only"},{status:400})
            }
        }

        if(coupon.forMember){
            const hasPlusPlan = has({plan:"plus"});
            if(!hasPlusPlan){
                return NextResponse.json({
                    error:"Coupon valid for new User Only"
                },{status:403})
            }

        }
        return NextResponse.json({coupon})
    }
    catch(error){
        console.error(error);
        return NextResponse.json({error:"Coupon Not found"},{status:404})

    }
}