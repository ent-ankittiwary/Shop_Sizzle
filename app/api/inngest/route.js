import { serve } from "inngest/next";
import { inngest } from "../../../inngest/client";
import { deleteCouponOnExpiry, syncUserCreation, syncUserDeletion, syncUserUpdate } from "@/inngest/function";

//creating API that serves those inngest functions, need to write test scenario in live mode
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    syncUserCreation,
    syncUserDeletion,
    syncUserUpdate,
    deleteCouponOnExpiry
  ],
});