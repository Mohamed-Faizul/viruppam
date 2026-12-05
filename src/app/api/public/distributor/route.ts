import { NextResponse } from "next/server";
import { createDistributorEnquiry } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.phone || !body.city || !body.district || !body.businessType) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }
    const created = await createDistributorEnquiry({
      name: String(body.name),
      phone: String(body.phone),
      email: body.email ? String(body.email) : "",
      businessName: body.businessName ? String(body.businessName) : "",
      city: String(body.city),
      district: String(body.district),
      businessType: String(body.businessType),
      message: body.message ? String(body.message) : "",
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error("Distributor enquiry save error:", err);
    return NextResponse.json(
      { error: "Could not save enquiry." },
      { status: 500 }
    );
  }
}
