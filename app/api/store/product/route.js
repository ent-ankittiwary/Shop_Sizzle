import { prisma } from "@/lib/prisma";
import authSeller from "@/middlewares/authSeller";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// ==========================================
// ADD PRODUCT
// ==========================================

export async function POST(request) {
  try {
    // STEP 1: Verify Clerk authentication
    const { userId } = getAuth(request);

    if (!userId) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    // STEP 2: Verify seller and get storeId
    const storeId = await authSeller(userId);

    if (!storeId) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    // STEP 3: Read JSON sent by frontend
    const {
      name,
      description,
      mrp,
      price,
      category,
      images,
    } = await request.json();

    // STEP 4: Validate product information
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !Number.isFinite(mrp) ||
      !Number.isFinite(price) ||
      mrp <= 0 ||
      price <= 0 ||
      price > mrp ||
      typeof category !== "string" ||
      !category.trim() ||
      !Array.isArray(images) ||
      images.length < 1 ||
      images.length > 4 ||
      !images.every((url) => {
        if (typeof url !== "string") return false;

        try {
          const parsedUrl = new URL(url);

          return (
            parsedUrl.protocol === "https:" &&
            parsedUrl.hostname === "ik.imagekit.io"
          );
        } catch {
          return false;
        }
      })
    ) {
      return NextResponse.json(
        { error: "Missing or invalid product details" },
        { status: 400 }
      );
    }

    // STEP 5: Save product in Neon using Prisma
    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        mrp,
        price,
        category: category.trim(),
        images,
        storeId,
      },
    });

    // STEP 6: Send success response
    return NextResponse.json(
      {
        message: "Product added successfully",
        product,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Add Product Error:", error);

    return NextResponse.json(
      { error: "Unable to add product" },
      { status: 500 }
    );
  }
}

// ==========================================
// GET ALL PRODUCTS OF SELLER
// ==========================================

export async function GET(request) {
  try {
    const { userId } = getAuth(request);

    if (!userId) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const storeId = await authSeller(userId);

    if (!storeId) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const products = await prisma.product.findMany({
      where: { storeId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ products });

  } catch (error) {
    console.error("Fetch Products Error:", error);

    return NextResponse.json(
      { error: "Unable to fetch products" },
      { status: 500 }
    );
  }
}