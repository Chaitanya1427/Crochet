import { NextRequest, NextResponse } from "next/server";
import { checkIndianPincode } from "@/lib/format";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get("pincode") || "";
  const estimate = checkIndianPincode(pincode);
  return NextResponse.json(estimate, { status: estimate.valid ? 200 : 400 });
}
