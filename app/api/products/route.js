// import { prisma } from "@/lib/prisma";
// import { NextResponse } from "next/server";

// export async function GET(request) {
//     try {
//         const products = await prisma.product.findMany({
//             where: {
//                 inStock: true,
//                 store: {
//                     is: {
//                         isActive: true
//                     }
//                 }
//             },

//             include: {
//                 rating: {
//                     select: {
//                         createdAt: true,
//                         rating: true,
//                         review: true,
//                         user: {
//                             select: {
//                                 name: true,
//                                 image: true
//                             }
//                         }
//                     }
//                 },

//                 store: true,
//             },

//             orderBy: {
//                 createdAt: "desc"
//             }
//         });

//         return NextResponse.json(
//             { products },
//             { status: 200 }
//         );

//     } catch (error) {
//         console.error("Fetch products error:", error);

//         return NextResponse.json(
//             { error: "An internal server error occurred" },
//             { status: 500 }
//         );
//     }
// }


import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const storeId = searchParams.get("storeId");

        // Build dynamic filters
        const where = {
            store: {
                is: {
                    isActive: true,
                },
            },
        };

        // Filter by store only when storeId is provided
        if (storeId) {
            where.storeId = storeId;
        }

        // Fetch all matching products
        const products = await prisma.product.findMany({
            where,
            include: {
                rating: {
                    select: {
                        createdAt: true,
                        rating: true,
                        review: true,
                        user: {
                            select: {
                                name: true,
                                image: true,
                            },
                        },
                    },
                },
                store:true,
            },

            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(
            {
                success: true,
                count: products.length,
                products,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Fetch products error:", error);

        return NextResponse.json(
            {
                success: false,
                error: error.message || "Failed to fetch products",
            },
            { status: 500 }
        );
    }
}

