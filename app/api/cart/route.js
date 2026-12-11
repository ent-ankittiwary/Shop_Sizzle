// //For updating the cart and get user data

// import { prisma } from "@/lib/prisma";
// import { getAuth } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";

// export async function POST(request){
//     try{

//         const {userId} = getAuth(request);
//         const {cart} = await request.json();

//         //Save the cart to user Object
//         await prisma.user.update({
//             where:{id:userId},
//             data:{cart:cart}
//         })
//         return NextResponse.json({message:'Cart Updated'});

//     }
//     catch(errror){
//         console.error(error);
//         return NextResponse.json({error:error.message },{status:400})

//     }
// }

// //GET user cart
// export async function GET(request) {
//     try{
//         const {userId} = getAuth(request);
        
//         const user = await prisma.user.findUnique({
//             where:{id:userId}
//         });
         
//         return NextResponse.json({cart:user.cart});

//     }catch(error){
//         console.error(error);
//         return NextResponse.json({error:error.message },{status:400})
//     }
    
// }



import { prisma } from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// POST: Update user's cart in database
export async function POST(request) {
    try {
        const { userId } = getAuth(request);

        // Check authentication
        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized. Please login first." },
                { status: 401 }
            );
        }

        const { cart } = await request.json();

        // Validate cart data
        if (
            cart === undefined ||
            cart === null ||
            typeof cart !== "object"
        ) {
            return NextResponse.json(
                { error: "Invalid cart data" },
                { status: 400 }
            );
        }

        // Update cart in User table
        const result = await prisma.user.updateMany({
            where: {
                id: userId
            },
            data: {
                cart: cart
            }
        });

        // Check whether user exists
        if (result.count === 0) {
            return NextResponse.json(
                { error: "User not found in database" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Cart Updated Successfully" },
            { status: 200 }
        );

    } catch (error) {
        console.error("Update cart error:", error);

        return NextResponse.json(
            { error: "Failed to update cart" },
            { status: 500 }
        );
    }
}


// GET: Retrieve user's cart from database
export async function GET(request) {
    try {
        const { userId } = getAuth(request);

        // Check authentication
        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized. Please login first." },
                { status: 401 }
            );
        }

        // Find user and retrieve cart
        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                cart: true
            }
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found in database" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { cart: user.cart ?? {} },
            { status: 200 }
        );

    } catch (error) {
        console.error("Get cart error:", error);

        return NextResponse.json(
            { error: "Failed to retrieve cart" },
            { status: 500 }
        );
    }
}
