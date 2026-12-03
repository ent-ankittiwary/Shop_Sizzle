import authAdmin from "@/middlewares/authAdmin";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";

// Create coupon API

export async function POST(request) {
  try {
    // 1. Verify Admin authentication
    const { userId } = getAuth(request);
    const isAdmin = await authAdmin(userId);

    if (!isAdmin) {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    }

    // 2. Read request body
    const body = await request.json();

    // Supports both { coupon: {...} } and direct {...} payloads
    const coupon = body.coupon ?? body;

    // 3. Validate coupon code
    if (!coupon?.code?.trim()) {
      return NextResponse.json(
        { error: "Coupon code is required" },
        { status: 400 },
      );
    }

    // 4. Convert and validate discount
    const discount = Number(coupon.discount);

    if (!Number.isFinite(discount) || discount < 1 || discount > 100) {
      return NextResponse.json(
        { error: "Discount must be between 1 and 100" },
        { status: 400 },
      );
    }

    // 5. Convert expiry date
    const expiresAt = new Date(coupon.expiresAt);

    if (isNaN(expiresAt.getTime())) {
      return NextResponse.json(
        { error: "Invalid coupon expiry date" },
        { status: 400 },
      );
    }

    // 6. Prepare correctly typed coupon data
    const couponData = {
      code: coupon.code.trim().toUpperCase(),
      description: coupon.description?.trim() || "",
      discount: discount,
      forNewUser: Boolean(coupon.forNewUser),
      forMember: Boolean(coupon.forMember),
      isPublic: Boolean(coupon.isPublic),
      expiresAt: expiresAt,
    };

    // 7. Save coupon in Neon using Prisma
    const newCoupon = await prisma.coupon.create({
      data: couponData,
    });

    // 8. Schedule coupon expiry event
    try {
      await inngest.send({
        name: "app/coupon.expired",
        data: {
          code: newCoupon.code,
          expires_at: newCoupon.expiresAt,
        },
      });
    } catch (inngestError) {
      console.error("Inngest event failed:", inngestError);

      return NextResponse.json(
        {
          message: "Coupon created, but expiry scheduling failed.",
          coupon: newCoupon,
        },
        { status: 201 },
      );
    }

    return NextResponse.json(
      {
        message: "Coupon added successfully",
        coupon: newCoupon,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create coupon error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "This coupon code already exists." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: error.message || "Failed to create coupon" },
      { status: 400 },
    );
  }
}

// Delete coupon API /api/coupon?id=couponId
export async function DELETE(request) {
  try {
    // FIX: Pass request to getAuth
    const { userId } = getAuth(request);
    const isAdmin = await authAdmin(userId);

    if (!isAdmin) {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const code = searchParams.get("code");

    if (!code) {
      return NextResponse.json(
        { error: "Coupon code is required" },
        { status: 400 },
      );
    }

    await prisma.coupon.delete({
      where: { code: code.trim().toUpperCase() },
    });

    return NextResponse.json({
      message: "Coupon deleted successfully",
    });
  } catch (error) {
    console.error("Delete coupon error:", error);

    return NextResponse.json(
      { error: error.code || error.message },
      { status: 400 },
    );
  }
}

// Get all coupons API
export async function GET(request) {
  try {
    const { userId } = getAuth(request);
    const isAdmin = await authAdmin(userId);

    if (!isAdmin) {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    }

    const coupons = await prisma.coupon.findMany({});

    return NextResponse.json({ coupons });
  } catch (error) {
    console.error("Fetch coupons error:", error);

    return NextResponse.json(
      { error: error.code || error.message },
      { status: 400 },
    );
  }
}
