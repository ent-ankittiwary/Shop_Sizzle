// // import { getAuth } from "@clerk/nextjs/server";
// // import { NextResponse } from "next/server";
// // import { prisma } from "@/lib/prisma";

// // //create the store

// // export async function POST(request) {
// //   try {
// //     const { userId } = getAuth(request);

// // console.log("Clerk userId:", userId);

// // const dbUser = await prisma.user.findUnique({
// //   where: {
// //     id: userId,
// //   },
// // });

// // console.log("Prisma user:", dbUser);
// //     // const { userId } = getAuth(request);
// //     // console.log(userId);

// //     //Get the data from the form

// //     const formData = await request.formData();

// //     const name = formData.get("name");
// //     const username = formData.get("username");
// //     const description = formData.get("description");
// //     const email = formData.get("email");
// //     const contact = formData.get("contact");
// //     const address = formData.get("address");
// //     const image = formData.get("image");

// //     if (
// //       !name ||
// //       !contact ||
// //       !description ||
// //       !image ||
// //       !username ||
// //       !address ||
// //       !email
// //     ) {
// //       return NextResponse.json(
// //         {
// //           error: "Missing Store Information",
// //         },
// //         {
// //           status: 400,
// //         },
// //       );
// //     }
// //     //check if user has already registered a store

// //     const store = await prisma.store.findFirst({
// //       where: { userId: userId },
// //     });

// //     //if store is already registered, send status of store
// //     if (store) {
// //       return NextResponse.json({ status: store.status });
// //     }
// //     //check if userName is already taken
// //     const isUsernameTaken = await prisma.store.findFirst({
// //       where: { username: username.toLowerCase() },
// //     });

// //     if (isUsernameTaken) {
// //       return NextResponse.json(
// //         { error: "username already taken" },
// //         { status: 400 },
// //       );
// //     }
// //     // image upload to imagekit
// //     const buffer = Buffer.from(await image.arrayBuffer());
// //     const response = await imagekit.upload({
// //       file: buffer,
// //       fileName: image.name,
// //       folder: "logos",
// //     });

// //     const optimizedImage = imagekit.url({
// //       path: response.filePath,
// //       transformation: [
// //         { quality: "auto" },
// //         { format: "webp" },
// //         { width: "512" },
// //       ],
// //     });
// //     const newStore = await prisma.store.create({
// //       data: {
// //         userId,
// //         name,
// //         description,
// //         username: username.toLowerCase(),
// //         email,
// //         contact,
// //         address,
// //         logo: optimizedImage,
// //       },
// //     });

// //     //link store to user
// //     await prisma.user.update({
// //       where: { id: userId },
// //       data: { store: { connect: { id: newStore.id } } },
// //     });

// //     return NextResponse.json({ message: "applied, waiting for approval" });
// //   } catch (error) {
// //     console.error(error);
// //     return NextResponse.json(
// //       { error: error.code || error.message },
// //       { status: 400 },
// //     );
// //   }
// // }

// // // check is user have already registered a store if yes then send status of store

// // export async function GET(request) {
// //   try {
// //     const { userId } = getAuth(request);

// //     // check is user have already registered a store
// //     const store = await prisma.store.findFirst({
// //       where: { userId: userId },
// //     });

// //     // if store is already registered then send status of store
// //     if (store) {
// //       return NextResponse.json({ status: store.status });
// //     }
// //     return NextResponse.json({ status: "not registered" });
// //   } catch (error) {
// //     console.error(error);
// //     return NextResponse.json({ error: error.code ||error.message},{status: 400 });
// //   }
// // }

// import { auth } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";
// import { prisma } from "@/lib/prisma";

// // Create the store

// export async function POST(request) {
//   try {
//     // 1. Authenticate the user through Clerk
//     const { userId } = await auth();

//     if (!userId) {
//       return NextResponse.json(
//         { error: "Unauthorized. Please login first." },
//         { error: "Unauthorized. Please login first." },
//         { status: 401 }
//       );
//     }

//     console.log("Clerk userId:", userId);

//     // 2. Check whether user exists in Neon
//     const dbUser = await prisma.user.findUnique({
//       where: {
//         id: userId,
//       },
//     });

//     console.log("Prisma user:", dbUser);

//     if (!dbUser) {
//       return NextResponse.json(
//         { error: "User not found in database. Please sync your account first." },
//         { status: 404 }
//       );
//     }

//     // 3. Get data from FormData
//     const formData = await request.formData();

//     const name = formData.get("name");
//     const username = formData.get("username");
//     const description = formData.get("description");
//     const email = formData.get("email");
//     const contact = formData.get("contact");
//     const address = formData.get("address");

//     // ImageKit uploaded image information
//     const imageUrl = formData.get("imageUrl");
//     const imageFileId = formData.get("imageFileId");

//     // 4. Validate required information
//     if (
//       !name ||
//       !contact ||
//       !description ||
//       !imageUrl ||
//       !username ||
//       !address ||
//       !email
//     ) {
//       return NextResponse.json(
//         { error: "Missing Store Information" },
//         { status: 400 }
//       );
//     }

//     // 5. Validate ImageKit URL
//     const imageEndpoint =
//       process.env.IMAGEKIT_URL_ENDPOINT;

//     if (
//       typeof imageUrl !== "string" ||
//       !imageEndpoint ||
//       !imageUrl.startsWith(`${imageEndpoint}/`)
//     ) {
//       return NextResponse.json(
//         { error: "Invalid ImageKit image URL" },
//         { status: 400 }
//       );
//     }

//     // 6. Check if user has already registered a store
//     const store = await prisma.store.findFirst({
//       where: {
//         userId: userId,
//       },
//     });

//     if (store) {
//       return NextResponse.json({
//         status: store.status,
//       });
//     }

//     // 7. Check if username is already taken
//     const normalizedUsername = String(username)
//       .trim()
//       .toLowerCase();

//     const isUsernameTaken = await prisma.store.findFirst({
//       where: {
//         username: normalizedUsername,
//       },
//     });

//     if (isUsernameTaken) {
//       return NextResponse.json(
//         { error: "Username already taken" },
//         { status: 409 }
//       );
//     }

//     // 8. Create store in Neon using Prisma
//     const newStore = await prisma.store.create({
//       data: {
//         userId,
//         name: String(name).trim(),
//         description: String(description).trim(),
//         username: normalizedUsername,
//         email: String(email).trim(),
//         contact: String(contact).trim(),
//         address: String(address).trim(),
//         logo: imageUrl,
//       },
//     });

//     // 9. Return success response
//     return NextResponse.json(
//       {
//         message: "Application submitted. Waiting for approval.",
//         store: newStore,
//       },
//       { status: 201 }
//     );

//   } catch (error) {
//     console.error("Store creation error:", error);

//     // Handle unique constraint violations
//     if (error.code === "P2002") {
//       return NextResponse.json(
//         { error: "Username or store already exists" },
//         { status: 409 }
//       );
//     }

//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }

// // Check whether user has already registered a store

// export async function GET() {
//   try {
//     // 1. Authenticate user
//     const { userId } = await auth();

//     if (!userId) {
//       return NextResponse.json(
//         { error: "Unauthorized" },
//         { status: 401 }
//       );
//     }

//     // 2. Find user's registered store
//     const store = await prisma.store.findFirst({
//       where: {
//         userId: userId,
//       },
//     });

//     // 3. Return store status
//     if (store) {
//       return NextResponse.json({
//         status: store.status,
//       });
//     }

//     return NextResponse.json({
//       status: "not registered",
//     });

//   } catch (error) {
//     console.error("Store status error:", error);

//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Create the store

export async function POST(request) {
  try {
    // 1. Authenticate user through Clerk
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please login first." },
        { status: 401 },
      );
    }

    console.log("Clerk userId:", userId);

    // 2. Check whether user exists in Neon
    const dbUser = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    console.log("Prisma user:", dbUser);

    if (!dbUser) {
      return NextResponse.json(
        {
          error: "User not found in database. Please sync your account first.",
        },
        { status: 404 },
      );
    }

    // 3. Get data from FormData
    const formData = await request.formData();

    const name = formData.get("name");
    const username = formData.get("username");
    const description = formData.get("description");
    const email = formData.get("email");
    const contact = formData.get("contact");
    const address = formData.get("address");

    // ImageKit uploaded image information
    const imageUrl = formData.get("imageUrl");
    const imageFileId = formData.get("imageFileId");

    // 4. Debug: Check received FormData
    console.log("Received Store FormData:", {
      name,
      username,
      description,
      email,
      contact,
      address,
      imageUrl,
      imageFileId,
    });

    // 5. Validate required information
    const requiredFields = {
      name,
      username,
      description,
      email,
      contact,
      address,
      imageUrl,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => typeof value !== "string" || !value.trim())
      .map(([key]) => key);

    if (missingFields.length > 0) {
      console.log("Missing Store Fields:", missingFields);

      return NextResponse.json(
        {
          error: "Missing Store Information",
          missingFields,
        },
        { status: 400 },
      );
    }

    // 6. Validate ImageKit URL

    const imageEndpoint =
      process.env.IMAGEKIT_URL_ENDPOINT ||
      process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

    if (!imageEndpoint) {
      return NextResponse.json(
        { error: "ImageKit URL endpoint is not configured" },
        { status: 500 },
      );
    }

    let parsedImageUrl;
    let parsedEndpoint;

    try {
      parsedImageUrl = new URL(imageUrl);
      parsedEndpoint = new URL(imageEndpoint);
    } catch {
      return NextResponse.json(
        { error: "Invalid ImageKit URL format" },
        { status: 400 },
      );
    }

    // Extract the endpoint's base path
    const endpointPath = parsedEndpoint.pathname.replace(/\/+$/, "");

    // Check whether uploaded image belongs to our ImageKit account
    const isValidImageKitUrl =
      parsedImageUrl.protocol === "https:" &&
      parsedImageUrl.origin === parsedEndpoint.origin &&
      parsedImageUrl.pathname.startsWith(`${endpointPath}/`);

    if (!isValidImageKitUrl) {
      console.log("ImageKit URL validation failed:", {
        imageUrl: parsedImageUrl.origin + parsedImageUrl.pathname,
        expectedOrigin: parsedEndpoint.origin,
        expectedPath: endpointPath,
      });

      return NextResponse.json(
        { error: "Invalid ImageKit image URL" },
        { status: 400 },
      );
    }

    console.log("ImageKit URL validated successfully:", imageUrl);

    // 7. Check if user has already registered a store
    const store = await prisma.store.findFirst({
      where: {
        userId: userId,
      },
    });

    if (store) {
      return NextResponse.json({
        status: store.status,
      });
    }

    // 8. Check if username is already taken
    const normalizedUsername = username.trim().toLowerCase();

    const isUsernameTaken = await prisma.store.findFirst({
      where: {
        username: normalizedUsername,
      },
    });

    if (isUsernameTaken) {
      return NextResponse.json(
        { error: "Username already taken" },
        { status: 409 },
      );
    }

    // 9. Create store in Neon using Prisma
    const newStore = await prisma.store.create({
      data: {
        userId,
        name: name.trim(),
        description: description.trim(),
        username: normalizedUsername,
        email: email.trim(),
        contact: contact.trim(),
        address: address.trim(),
        logo: imageUrl,
      },
    });

    // 10. Return success response
    return NextResponse.json(
      {
        message: "Application submitted. Waiting for approval.",
        store: newStore,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Store creation error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Username or store already exists" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// Check whether user has already registered a store

export async function GET() {
  try {
    // 1. Authenticate user
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Find user's registered store
    const store = await prisma.store.findFirst({
      where: {
        userId: userId,
      },
    });

    // 3. Return store status
    if (store) {
      return NextResponse.json({
        status: store.status,
      });
    }

    return NextResponse.json({
      status: "not registered",
    });
  } catch (error) {
    console.error("Store status error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
