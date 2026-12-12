
// import { NextResponse } from "next/server";
// import Stripe from "stripe";
// import { prisma } from "@/lib/prisma";

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// async function handleSuccessfulPayment(session){
//     try {
//         // Read metadata saved while creating the Checkout Session
//         const { orderIds, userId, appId } = session.metadata || {};

//         // Validate the application
//         if (appId !== "gocart") {
//             console.error("Invalid Stripe app ID:", appId);
//             return;
//         }

//         if (!orderIds || !userId) {
//             console.error("Missing orderIds or userId in Stripe metadata");
//             return;
//         }

//         // Ensure payment is actually completed
//         if (session.payment_status !== "paid") {
//             console.log("Payment is not completed yet:", session.id);
//             return;
//         }

//         const orderIdsArray = orderIds
//             .split(",")
//             .map((id) => id.trim())
//             .filter(Boolean);

//         if (orderIdsArray.length === 0) {
//             console.error("No order IDs found in Stripe metadata");
//             return;
//         }

//         // Mark all associated orders as paid
//         await prisma.order.updateMany({
//             where: {
//                 id: {
//                     in: orderIdsArray,
//                 },
//                 userId,
//             },
//             data: {
//                 isPaid: true,
//             },
//         });

//         // Clear the user's cart after successful payment
//         await prisma.user.update({
//             where: {
//                 id: userId,
//             },
//             data: {
//                 cart: {},
//             },
//         });

//         console.log("Stripe payment verified successfully:", {
//             sessionId: session.id,
//             orderIds: orderIdsArray,
//             userId,
//         });
//     } catch (error) {
//         console.error("Error processing successful Stripe payment:", error);
//         throw error;
//     }
// }

// export async function POST(request) {
//     try {
//         const body = await request.text();
//         const signature = request.headers.get("stripe-signature");

//         if (!signature) {
//             return NextResponse.json(
//                 { error: "Missing Stripe signature" },
//                 { status: 400 }
//             );
//         }

//         // Verify Stripe webhook signature
//         const event = stripe.webhooks.constructEvent(
//             body,
//             signature,
//             process.env.STRIPE_WEBHOOK_SECRET
//         );

//         console.log("Stripe webhook event received:", event.type);

//         switch (event.type) {
//             case "checkout.session.completed": {
//                 const session = event.data.object;
//                 await handleSuccessfulPayment(session);
//                 break;
//             }

//             case "checkout.session.async_payment_succeeded": {
//                 const session = event.data.object;
//                 await handleSuccessfulPayment(session);
//                 break;
//             }

//             case "checkout.session.async_payment_failed": {
//                 const session = event.data.object;

//                 console.log(
//                     "Stripe asynchronous payment failed:",
//                     session.id
//                 );

//                 // Keep the order unpaid so the customer can retry payment.
//                 break;
//             }

//             case "checkout.session.expired": {
//                 console.log(
//                     "Stripe Checkout Session expired:",
//                     event.data.object.id
//                 );
//                 break;
//             }

//             default:
//                 console.log("Unhandled Stripe event:", event.type);
//                 break;
//         }

//         return NextResponse.json({ received: true });
//     } catch (error) {
//         console.error("Stripe webhook verification/processing error:", error);

//         return NextResponse.json(
//             {
//                 error: error.message || "Webhook processing failed",
//             },
//             { status: 400 }
//         );
//     }
// }

import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function handleSuccessfulPayment(session) {
    // Verify that Stripe confirms payment
    if (session.payment_status !== "paid") {
        console.log("Payment is not completed:", session.id);
        return;
    }

    // Get metadata from the Checkout Session
    const { orderIds, userId, appId } = session.metadata || {};

    console.log("Checkout Session:", session.id);
    console.log("Checkout Metadata:", session.metadata);

    if (appId !== "gocart") {
        throw new Error("Invalid or missing appId in Checkout Session");
    }

    if (!orderIds || !userId) {
        throw new Error("Missing orderIds or userId in Checkout Session metadata");
    }

    const orderIdsArray = orderIds
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

    if (orderIdsArray.length === 0) {
        throw new Error("No order IDs found");
    }

    // Update all orders belonging to this user
    const updatedOrders = await prisma.order.updateMany({
        where: {
            id: {
                in: orderIdsArray,
            },
            userId: userId,
        },
        data: {
            isPaid: true,
        },
    });

    console.log("Number of orders marked as paid:", updatedOrders.count);

    // Do not clear the cart if the expected orders were not updated
    if (updatedOrders.count !== orderIdsArray.length) {
        throw new Error(
            `Expected to update ${orderIdsArray.length} orders, but updated ${updatedOrders.count}`
        );
    }

    // Clear cart after successful payment and order update
    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            cart: {},
        },
    });

    console.log("Cart successfully cleared for user:", userId);
}

export async function POST(request) {
    try {
        const body = await request.text();
        const signature = request.headers.get("stripe-signature");

        if (!signature) {
            return NextResponse.json(
                { error: "Missing Stripe signature" },
                { status: 400 }
            );
        }

        // Verify webhook signature
        const event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );

        console.log("Stripe event received:", event.type);

        switch (event.type) {
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object;

                // Find the Checkout Session associated with this PaymentIntent
                const sessions = await stripe.checkout.sessions.list({
                    payment_intent: paymentIntent.id,
                    limit: 1,
                });

                if (!sessions.data.length) {
                    throw new Error(
                        `No Checkout Session found for PaymentIntent ${paymentIntent.id}`
                    );
                }

                await handleSuccessfulPayment(sessions.data[0]);
                break;
            }

            case "checkout.session.completed": {
                await handleSuccessfulPayment(event.data.object);
                break;
            }

            case "checkout.session.async_payment_succeeded": {
                await handleSuccessfulPayment(event.data.object);
                break;
            }

            case "checkout.session.async_payment_failed": {
                console.log("Checkout payment failed:", event.data.object.id);
                break;
            }

            case "checkout.session.expired": {
                console.log("Checkout Session expired:", event.data.object.id);
                break;
            }

            default:
                console.log("Unhandled Stripe event:", event.type);
        }

        return NextResponse.json({ received: true });

    } catch (error) {
        console.error("STRIPE WEBHOOK ERROR:", error);

        return NextResponse.json(
            { error: error.message || "Webhook processing failed" },
            { status: 500 }
        );
    }
}
