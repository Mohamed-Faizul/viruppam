import { NextResponse } from "next/server";
import { createContactMessage } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.phone || !body.message) {
      return NextResponse.json(
        { error: "Name, phone, and message are required." },
        { status: 400 }
      );
    }
    const topic = ["GENERAL", "ORDER", "BULK"].includes(body.topic)
      ? body.topic
      : "GENERAL";
    const created = await createContactMessage({
      topic,
      name: String(body.name),
      phone: String(body.phone),
      email: body.email ? String(body.email) : "",
      city: body.city ? String(body.city) : "",
      message: String(body.message),
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error("Contact message save error:", err);
    return NextResponse.json(
      { error: "Could not save message." },
      { status: 500 }
    );
  }
}
