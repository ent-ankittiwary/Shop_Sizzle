// import { prisma } from "@/lib/prisma";
// import { getAuth } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";

// export async function POST(request){
//     try{
//         const {userId,has} = getAuth(request);
//         if(!userId){
//             return NextResponse.json({error:"Please Login first to continue"},{status:401});
//         }

//         const {addressId,items,couponCode,paymentMethod} = await request.json();

//         //check if all required feilds are present;

//         if(!addressId || !paymentMethod || !items || !Array.isArray(items) || items.length ==0){
//             return NextResponse.json({error:"missing order details"},{status:404})
//         }

//         let coupon = null;

//         if(couponCode){

//             coupon = await prisma.coupon.findUnique({
//                         where:{code: code.toUpperCase(),
//                             expiresAt:{gt:new Date()}
//                         }
//                     })

//                     if(!coupon){
//                         return NextResponse.json({error:"Coupon Not Found"},{status:404});
//                     }
//         }
//         //Check if coupon is applicable for new users
        
//                 if(couponCode && coupon.forNewUser){
//                     const userOrders = await prisma.order.findMany({
//                         where:{userId},
//                     })
//                     if(userOrders.length>0){
//                         return NextResponse.json({error:"Coupon valid for new user only"},{status:400})
//                     }
//                 }
        
//                 const hasPlusPlan = has({plan:"plus"});
//                 if(couponCode && coupon.forMember){
//                     if(!hasPlusPlan){
//                         return NextResponse.json({
//                             error:"Coupon valid for new User Only"
//                         },{status:403})
//                     }
        
//                 }

//             //Group Orders By storeId using a Map
//             const ordersByStore = new Map()

//             for(const item of items){
//                 const product = await prisma.product.findUnique({where:{id:item.id}});
//                 const storeId = product.storeId;

//                 if(!ordersByStore.has(storeId)){
//                     ordersByStore.set(storeId,[])
//                 }
//                 ordersByStore.get(storeId).push({...item,price:product.price});
//             }

//             let ordersIds =[];
//             let fullAmount = 0;
//             let isShippingFeeAdded = 0;

//             //create order for each seller

//             for (const [storeId,sellerItems] of ordersByStore.entries()){
//                 let total = sellerItems.reduce((acc,item)=>acc+(item.price*item.quantity),0)

//                 if(couponCode){
//                     total-=(total*coupon.discount)/100;
//                 }

//                 if(!hasPlusPlan && !isShippingFeeAdded ){
//                     total+=5;
//                     isShippingFeeAdded = true

//                 }

//                 fullAmount+= parseFloat(total.toFixed(2));
//                 const orders = await prisma.order.create({
//                     data: {
//                         userId,
//                         storeId,
//                         addressId,
//                         total:parseFloat(total.toFixed(2)),
//                         paymentMethod,
//                         isCouponUsed:coupon ? true :false,
//                         coupon: coupon ? coupon :{},
//                         orderItems:{
//                             create:sellerItems.map(item=>({
//                                 productId:item.id,
//                                 quantity:item.quantity,
//                                 price: item.price
//                             }))
//                         }
//                     }
//                 })

//                 ordersIds.push(order.id);
//             }

//             //clear the cart
//             await prisma.user.update({
//                 where:{id: userId},
//                 data:{cart:{}}
//             })

//             return NextResponse.json({message:'Order Placed Successfully'});

//     }catch(error){

//         console.error(error);
//         return NextResponse.json({error:error.code || error.message},{status:400})

//     }
// }

// //Get all orders of user

// export async function GET(request){
//     try{
//         const {userId} = getAuth();
//         const orders = await prisma.order.findMany({
//             where:{userId,OR:[
//                 {paymentMethod:paymentMethod.COD},
//                 {AND:[{paymentMethod:paymentMethod.STRIPE},{isPaid:true}]}
//             ]},
//             include:{
//                 orderItems:{include:{product:true}},
//                 address:true
//             },
//             orderBy:{createdAt:'desc'}
//         })
//         return NextResponse.json({orders});

//     }catch(error){
//                 console.error(error);
//         return NextResponse.json({error:error.code || error.message},{status:400})

//     }
// }


// import { prisma } from "@/lib/prisma";
// import { auth, getAuth } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";

// // Create orders
// export async function POST(request) {
//     try {
//         // Clerk authentication
//         const { userId, has } = await auth();

//         if (!userId) {
//             return NextResponse.json(
//                 { error: "Please Login first to continue" },
//                 { status: 401 }
//             );
//         }

//         // Check Plus subscription
//         const hasPlusPlan =
//             typeof has === "function" && has({ plan: "plus" });

//         const {
//             addressId,
//             items,
//             couponCode,
//             paymentMethod,
//         } = await request.json();

//         // Validate required fields
//         if (
//             !addressId ||
//             !paymentMethod ||
//             !items ||
//             !Array.isArray(items) ||
//             items.length === 0
//         ) {
//             return NextResponse.json(
//                 { error: "Missing order details" },
//                 { status: 400 }
//             );
//         }

//         // Find coupon
//         let coupon = null;

//         if (couponCode) {
//             coupon = await prisma.coupon.findFirst({
//                 where: {
//                     code: couponCode.toUpperCase(),
//                     expiresAt: {
//                         gt: new Date(),
//                     },
//                 },
//             });

//             if (!coupon) {
//                 return NextResponse.json(
//                     { error: "Coupon not found or expired" },
//                     { status: 404 }
//                 );
//             }
//         }

//         // Check coupon eligibility for new users
//         if (coupon && coupon.forNewUser) {
//             const existingOrder = await prisma.order.findFirst({
//                 where: { userId },
//             });

//             if (existingOrder) {
//                 return NextResponse.json(
//                     { error: "Coupon valid for new users only" },
//                     { status: 400 }
//                 );
//             }
//         }

//         // Check Plus membership eligibility
//         if (coupon && coupon.forMember && !hasPlusPlan) {
//             return NextResponse.json(
//                 { error: "Coupon valid for Plus members only" },
//                 { status: 403 }
//             );
//         }

//         // Group orders by storeId
//         const ordersByStore = new Map();

//         for (const item of items) {
//             if (!item.id || !Number.isInteger(item.quantity) || item.quantity <= 0) {
//                 return NextResponse.json(
//                     { error: "Invalid product or quantity" },
//                     { status: 400 }
//                 );
//             }

//             const product = await prisma.product.findUnique({
//                 where: { id: item.id },
//             });

//             if (!product) {
//                 return NextResponse.json(
//                     { error: `Product not found: ${item.id}` },
//                     { status: 404 }
//                 );
//             }

//             const storeId = product.storeId;

//             if (!ordersByStore.has(storeId)) {
//                 ordersByStore.set(storeId, []);
//             }

//             ordersByStore.get(storeId).push({
//                 ...item,
//                 price: product.price,
//             });
//         }

//         const ordersIds = [];
//         let fullAmount = 0;
//         let isShippingFeeAdded = false;

//         // Create separate orders for each seller
//         for (const [storeId, sellerItems] of ordersByStore.entries()) {
//             let total = sellerItems.reduce(
//                 (acc, item) => acc + item.price * item.quantity,
//                 0
//             );

//             // Apply coupon discount
//             if (coupon) {
//                 total -= (total * coupon.discount) / 100;
//             }

//             // Apply shipping fee for non-Plus members
//             if (!hasPlusPlan && !isShippingFeeAdded) {
//                 total += 5;
//                 isShippingFeeAdded = true;
//             }

//             total = parseFloat(total.toFixed(2));
//             fullAmount += total;

//             const order = await prisma.order.create({
//                 data: {
//                     userId,
//                     storeId,
//                     addressId,
//                     total,
//                     paymentMethod,
//                     isCouponUsed: Boolean(coupon),
//                     coupon: coupon ? coupon : {},
//                     orderItems: {
//                         create: sellerItems.map((item) => ({
//                             productId: item.id,
//                             quantity: item.quantity,
//                             price: item.price,
//                         })),
//                     },
//                 },
//             });

//             // Corrected: use order.id, not orders.id
//             ordersIds.push(order.id);
//         }

//         // Clear user's cart
//         await prisma.user.update({
//             where: { id: userId },
//             data: { cart: {} },
//         });

//         return NextResponse.json(
//             {
//                 message: "Order Placed Successfully",
//                 ordersIds,
//                 fullAmount,
//             },
//             { status: 201 }
//         );

//     } catch (error) {
//         console.error("Create Order Error:", error);

//         return NextResponse.json(
//             {
//                 error: error.message || "Internal Server Error",
//             },
//             { status: 500 }
//         );
//     }
// }


// // Get all orders of logged-in user
// export async function GET(request) {
//     try {
//         // Clerk authentication
//         const { userId } = await getAuth(request);
//         console.log(userId);

//         if (!userId) {
//             return NextResponse.json(
//                 { error: "Please Login first to continue" },
//                 { status: 401 }
//             );
//         }

//         const orders = await prisma.order.findMany({
//             where: {
//                 userId,
//                 OR: [
//                     { paymentMethod: "COD" },
//                     {
//                         AND: [
//                             { paymentMethod: "STRIPE" },
//                             { isPaid: true },
//                         ],
//                     },
//                 ],
//             },
//             include: {
//                 orderItems: {
//                     include: {
//                         product: true,
//                     },
//                 },
//                 address: true,
//             },
//             orderBy: {
//                 createdAt: "desc",
//             },
//         });

//         return NextResponse.json({ orders });

//     } catch (error) {
//         console.error("Get Orders Error:", error);

//         return NextResponse.json(
//             {
//                 error: error.message || "Internal Server Error",
//             },
//             { status: 500 }
//         );
//     }
// }



import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// ==========================================
// CREATE ORDERS
// ==========================================

export async function POST(request) {
    try {
        // Clerk authentication
        const { userId, has } = await auth();

        if (!userId) {
            return NextResponse.json(
                { error: "Please Login first to continue" },
                { status: 401 }
            );
        }

        // Check Plus subscription
        const hasPlusPlan =
            typeof has === "function" && has({ plan: "plus" });

        // Get request body
        const {
            addressId,
            items,
            couponCode,
            paymentMethod,
        } = await request.json();

        // Validate required fields
        if (
            !addressId ||
            !paymentMethod ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return NextResponse.json(
                { error: "Missing order details" },
                { status: 400 }
            );
        }

        // ==========================================
        // FIND AND VALIDATE COUPON
        // ==========================================

        let coupon = null;

        if (couponCode) {
            if (typeof couponCode !== "string") {
                return NextResponse.json(
                    { error: "Invalid coupon code" },
                    { status: 400 }
                );
            }

            coupon = await prisma.coupon.findFirst({
                where: {
                    code: couponCode.trim().toUpperCase(),
                    expiresAt: {
                        gt: new Date(),
                    },
                },
            });

            if (!coupon) {
                return NextResponse.json(
                    { error: "Coupon not found or expired" },
                    { status: 404 }
                );
            }
        }

        // ==========================================
        // CHECK NEW USER COUPON
        // ==========================================

        if (coupon?.forNewUser) {
            const existingOrder = await prisma.order.findFirst({
                where: { userId },
                select: { id: true },
            });

            if (existingOrder) {
                return NextResponse.json(
                    { error: "Coupon valid for new users only" },
                    { status: 400 }
                );
            }
        }

        // ==========================================
        // CHECK PLUS MEMBER COUPON
        // ==========================================

        if (coupon?.forMember && !hasPlusPlan) {
            return NextResponse.json(
                { error: "Coupon valid for Plus members only" },
                { status: 403 }
            );
        }

        // ==========================================
        // GROUP ORDERS BY STORE
        // ==========================================

        const ordersByStore = new Map();

        for (const item of items) {
            if (
                !item.id ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return NextResponse.json(
                    { error: "Invalid product or quantity" },
                    { status: 400 }
                );
            }

            const product = await prisma.product.findUnique({
                where: {
                    id: item.id,
                },
            });

            if (!product) {
                return NextResponse.json(
                    { error: `Product not found: ${item.id}` },
                    { status: 404 }
                );
            }

            if (!product.storeId) {
                return NextResponse.json(
                    { error: `Store not found for product: ${item.id}` },
                    { status: 400 }
                );
            }

            const storeId = product.storeId;

            if (!ordersByStore.has(storeId)) {
                ordersByStore.set(storeId, []);
            }

            ordersByStore.get(storeId).push({
                id: item.id,
                quantity: item.quantity,
                price: Number(product.price),
            });
        }

        // ==========================================
        // CREATE SEPARATE ORDERS FOR EACH SELLER
        // ==========================================

        const ordersIds = [];
        let fullAmount = 0;
        let isShippingFeeAdded = false;

        for (const [storeId, sellerItems] of ordersByStore.entries()) {

            // Calculate seller order total
            let total = sellerItems.reduce(
                (acc, item) =>
                    acc + item.price * item.quantity,
                0
            );

            // Apply coupon discount
            if (coupon) {
                total -= (total * coupon.discount) / 100;
            }

            // Apply shipping fee for non-Plus members
            if (!hasPlusPlan && !isShippingFeeAdded) {
                total += 5;
                isShippingFeeAdded = true;
            }

            total = Number(total.toFixed(2));

            fullAmount += total;

            // Create order
            const order = await prisma.order.create({
                data: {
                    userId,
                    storeId,
                    addressId,
                    total,
                    paymentMethod,

                    isCouponUsed: Boolean(coupon),

                    coupon: coupon
                        ? {
                            code: coupon.code,
                            discount: coupon.discount,
                        }
                        : {},

                    orderItems: {
                        create: sellerItems.map((item) => ({
                            productId: item.id,
                            quantity: item.quantity,
                            price: item.price,
                        })),
                    },
                },
            });

            ordersIds.push(order.id);
        }

        // ==========================================
        // CLEAR USER CART
        // ==========================================

        await prisma.user.update({
            where: {
                id: userId,
            },
            data: {
                cart: {},
            },
        });

        // ==========================================
        // SUCCESS RESPONSE
        // ==========================================

        return NextResponse.json(
            {
                message: "Order Placed Successfully",
                ordersIds,
                fullAmount: Number(fullAmount.toFixed(2)),
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("CREATE ORDER ERROR:", error);

        return NextResponse.json(
            {
                error: error.message || "Internal Server Error",
            },
            { status: 500 }
        );
    }
}


// ==========================================
// GET ALL ORDERS OF LOGGED-IN USER
// ==========================================

export async function GET() {
    try {
        // Clerk authentication
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { error: "Please Login first to continue" },
                { status: 401 }
            );
        }

        // Fetch user's orders
        const orders = await prisma.order.findMany({
            where: {
                userId,
                OR: [
                    {
                        paymentMethod: "COD",
                    },
                    {
                        AND: [
                            {
                                paymentMethod: "STRIPE",
                            },
                            {
                                isPaid: true,
                            },
                        ],
                    },
                ],
            },

            include: {
                orderItems: {
                    include: {
                        product: true,
                    },
                },

                address: true,
            },

            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(
            { orders },
            { status: 200 }
        );

    } catch (error) {
        console.error("GET ORDERS ERROR:", error);

        return NextResponse.json(
            {
                error: error.message || "Internal Server Error",
            },
            { status: 500 }
        );
    }
}
