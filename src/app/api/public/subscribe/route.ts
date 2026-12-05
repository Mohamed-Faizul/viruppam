import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    await addSubscriber(email);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("Newsletter subscribe error:", err);
    return NextResponse.json(
      { error: "Could not subscribe." },
      { status: 500 }
    );
  }
}
