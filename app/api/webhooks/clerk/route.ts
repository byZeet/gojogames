import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createUser } from "@/lib/actions/user.actions";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "WEBHOOK_SECRET is not configured" },
      { status: 500 }
    );
  }

  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Missing svix headers", { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying Clerk webhook:", err);
    return new Response("Invalid webhook signature", { status: 400 });
  }

  if (evt.type === "user.created") {
    const { id, email_addresses, image_url, username, first_name } = evt.data;
    const primaryEmail = email_addresses?.[0]?.email_address;

    if (!primaryEmail) {
      return NextResponse.json(
        { error: "User has no email address" },
        { status: 400 }
      );
    }

    const fallbackUsername =
      username || first_name || primaryEmail.split("@")[0] || `user_${id.slice(-6)}`;

    try {
      const newUser = await createUser({
        clerkId: id,
        email: primaryEmail,
        username: fallbackUsername,
        photo: image_url ?? "",
      });

      if (newUser) {
        const client =
          typeof clerkClient === "function" ? await clerkClient() : clerkClient;
        await client.users.updateUserMetadata(id, {
          publicMetadata: {
            userId: newUser._id,
          },
        });
      }

      return NextResponse.json({ message: "Nuevo usuario creado", user: newUser });
    } catch (error) {
      console.error("Error syncing user in webhook:", error);
      return NextResponse.json({ error: "Error syncing user" }, { status: 500 });
    }
  }

  return new Response("", { status: 200 });
}
