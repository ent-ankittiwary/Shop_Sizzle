import { getUploadAuthParams } from "@imagekit/next/server";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!publicKey || !privateKey) {
      throw new Error("ImageKit credentials are missing");
    }

    const { token, expire, signature } =
      getUploadAuthParams({
        publicKey,
        privateKey,
      });

    return NextResponse.json({
      token,
      expire,
      signature,
      publicKey,
    });

  } catch (error) {
    console.error("ImageKit Auth Error:", error);

    return NextResponse.json(
      { error: error.message || "Authentication failed" },
      { status: 500 }
    );
  }
}