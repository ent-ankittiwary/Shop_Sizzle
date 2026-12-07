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
    // Get Imagekit credentials

    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!publicKey || !privateKey) {
      throw new Error("ImageKit credentials are missing");
    }

        // Generate upload authentication parameters


    const { token, expire, signature } =
      getUploadAuthParams({
        publicKey,
        privateKey,
      });

    return NextResponse.json({
      token,
      expire,
      signature,
      publicKey:process.env.IMAGEKIT_PUBLIC_KEY,
    });

  } catch (error) {
    console.error("ImageKit Auth Error:", error);

    return NextResponse.json(
      { error: error.message || "Unable to generate upload authentication"},
      { status: 500 }
    );
  }
}