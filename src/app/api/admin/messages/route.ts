import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  appendAuditLog,
  deleteSubscriber,
  listContactMessages,
  listSubscribers,
  updateContactMessageStatus,
} from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("messages");
  if (error) return error;
  const [messages, subscribers] = await Promise.all([
    listContactMessages(),
    listSubscribers(),
  ]);
  return NextResponse.json({ messages, subscribers });
}

export async function PATCH(req: Request) {
  const { user, error } = await requireAdmin("messages");
  if (error) return error;
  const body = await req.json();
  if (!body.id || !["UNREAD", "READ", "REPLIED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid message status." }, { status: 400 });
  }
  const ok = await updateContactMessageStatus(String(body.id), body.status);
  if (!ok) return NextResponse.json({ error: "Message not found." }, { status: 404 });
  await appendAuditLog({
    actorEmail: user.email,
    actorRole: user.role,
    action: "MESSAGE_STATUS",
    entityType: "MESSAGE",
    summary: `Marked contact message ${body.id} as ${body.status}.`,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { user, error } = await requireAdmin("messages");
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const subId = searchParams.get("subscriberId");
  if (!subId) return NextResponse.json({ error: "Missing subscriberId." }, { status: 400 });
  const ok = await deleteSubscriber(subId);
  if (!ok) return NextResponse.json({ error: "Subscriber not found." }, { status: 404 });
  await appendAuditLog({
    actorEmail: user.email,
    actorRole: user.role,
    action: "SUBSCRIBER_REMOVE",
    entityType: "NEWSLETTER",
    summary: `Removed pressing-day subscriber ID ${subId}.`,
  });
  return NextResponse.json({ ok: true });
}
