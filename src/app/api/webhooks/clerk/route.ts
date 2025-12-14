import { Webhook, WebhookRequiredHeaders } from "svix";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { createOrUpdateUser, deleteUser } from "@/lib/actions/user";

interface ClerkEvent {
  type: string;
  data: Record<string, unknown>;
}

const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET!;

if (!WEBHOOK_SECRET) {
  throw new Error("Missing CLERK_WEBHOOK_SECRET in environment variables");
}

export async function POST(req: Request): Promise<NextResponse> {
  // Get Clerk webhook headers
const headerList = await headers();

const svix_id = headerList.get("svix-id") ?? "";
const svix_timestamp = headerList.get("svix-timestamp") ?? "";
const svix_signature = headerList.get("svix-signature") ?? "";

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new NextResponse("Missing Svix headers", { status: 400 });
  }

  // Get body as text for verification
  const payload = await req.text();

  // Verify signature using svix
  const wh = new Webhook(WEBHOOK_SECRET);

  let event: ClerkEvent;

  try {
    event = wh.verify(payload, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    } as WebhookRequiredHeaders) as ClerkEvent;
  } catch (error) {
    console.error("❌ Webhook verification failed:", error);
    return new NextResponse("Invalid signature", { status: 400 });
  }

  // Handle Clerk events
  const { type, data } = event;
  console.log(`✅ Received Clerk event: ${type}`);

  switch (type) {
    
     case "user.created":
        console.log("👤 New user created:", data.id);
        await createOrUpdateUser({
          clerkId: data.id as string,
          email: (data as { email_addresses: { email_address: string }[] })?.email_addresses?.[0]?.email_address,
          firstName: data.first_name as string,
          lastName: data.last_name as string,
          profilePicture: data.image_url as string,
        });
        break;

      case "user.updated":
        console.log("✏️ User updated:", data.id);
        await createOrUpdateUser({
          clerkId: data.id as string,
          email: (data as { email_addresses: { email_address: string }[] })?.email_addresses?.[0]?.email_address,
          firstName: data.first_name as string,
          lastName: data.last_name as string,
          profilePicture: data.image_url as string,
        });
        break;

      case "user.deleted":
        console.log("🗑️ User deleted:", data.id);
        await deleteUser(data.id as string);
        break;
      default:
        console.log("⚠️ Unhandled event type:", type);
        break;
    }
  try {
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("🔥 Error handling Clerk event:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

