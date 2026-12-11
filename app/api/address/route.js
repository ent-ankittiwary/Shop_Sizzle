
import { prisma } from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Add an address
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

        const { address } = await request.json();

        // Validate address
        if (!address || typeof address !== "object" || Array.isArray(address)) {
            return NextResponse.json(
                { error: "Invalid address data" },
                { status: 400 }
            );
        }

        // Save address with authenticated user's ID
        const newAddress = await prisma.address.create({
            data: {
                ...address,
                userId: userId
            }
        });

        return NextResponse.json(
            {
                newAddress,
                message: "Address Added Successfully"
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Add address error:", error);

        return NextResponse.json(
            { error: error.code || error.message || "Failed to add address" },
            { status: 500 }
        );
    }
}


// Get all addresses for a user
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

        const addresses = await prisma.address.findMany({
            where: {
                userId: userId
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json(
            { addresses },
            { status: 200 }
        );

    } catch (error) {
        console.error("Get addresses error:", error);

        return NextResponse.json(
            { error: error.code || error.message || "Failed to fetch addresses" },
            { status: 500 }
        );
    }
}
