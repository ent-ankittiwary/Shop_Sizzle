//For updating the cart and get user data

import { NextResponse } from "next/server";

export async function POST(request){
    try{

        const {userId} = getAuth(request);
        const {cart} = await request.json();

        //Save the cart to user Object
        await prisma.user.update({
            where:{id:userId},
            data:{cart:cart}
        })
        return NextResponse.json({message:'Cart Updated'});

    }
    catch(errror){
        console.error(error);
        return NextResponse.json({error:error.message },{status:400})

    }
}

//GET user cart
export async function GET(request) {
    try{
        const {userId} = getAuth(request);
        
        const user = await prisma.user.findUnique({
            where:{id:userId}
        });
         
        return NextResponse.json({cart:user.cart});

    }catch(error){
        console.error(error);
        return NextResponse.json({error:error.message },{status:400})
    }
    
}