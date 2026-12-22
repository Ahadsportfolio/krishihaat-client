"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

const authUrl = process.env.NEXT_PUBLIC_AUTH_URL?.trim().replace(/\/+$/, "");
if (!authUrl) {
  throw new Error("NEXT_PUBLIC_AUTH_URL must be configured");
}

export const authClient = createAuthClient({
  baseURL: authUrl,
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false },
        phone: { type: "string", required: false },
        district: { type: "string", required: false },
        address: { type: "string", required: false },
        farmName: { type: "string", required: false },
        isVerified: { type: "boolean", required: false },
      },
    }),
  ],
});
