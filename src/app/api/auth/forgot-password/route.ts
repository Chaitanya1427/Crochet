import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "reset") {
      const { token, newPassword } = body;
      if (!token || !newPassword || String(newPassword).length < 6) {
        return NextResponse.json(
          { error: "Valid reset token and password (min 6 characters) are required." },
          { status: 400 }
        );
      }

      const user = await prisma.user.findFirst({
        where: {
          resetToken: String(token),
          resetTokenExpiry: { gt: new Date() },
        },
      });
      if (!user) {
        return NextResponse.json(
          { error: "Reset link is invalid or has expired." },
          { status: 400 }
        );
      }

      const passwordHash = await hashPassword(String(newPassword));
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          resetToken: null,
          resetTokenExpiry: null,
        },
      });

      return NextResponse.json({ ok: true, message: "Password updated successfully. You may now sign in." });
    }

    const email = String(body.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({
        ok: true,
        emailSent: false,
        message: "If an account exists for that email, a password reset instruction has been generated.",
      });
    }

    const resetToken = crypto.randomBytes(24).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 1000 * 60 * 30);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry },
    });

    // Note: Email delivery is not configured via SMTP in local mode; return explicit status without pretending email was sent
    return NextResponse.json({
      ok: true,
      emailSent: false,
      devResetToken: process.env.NODE_ENV !== "production" ? resetToken : undefined,
      message:
        process.env.NODE_ENV !== "production"
          ? "SMTP email service is not configured in local environment. Use the generated reset token below to complete your password reset."
          : "If an account exists for that email, reset instructions will be dispatched once email transport is active.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Could not process password reset request." }, { status: 500 });
  }
}
