"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/Providers";

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth, refreshCart, refreshWishlist, showToast } = useStore();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [forgotEmail, setForgotEmail] = useState("");
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Sign in failed", "error");
        return;
      }
      await Promise.all([refreshAuth(), refreshCart(), refreshWishlist()]);
      showToast(`Welcome back, ${data.user.name.split(" ")[0]}`);
      router.push(data.user.role === "ADMIN" ? "/admin" : "/account");
    } catch {
      showToast("Network error during login", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(regForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Registration failed", "error");
        return;
      }
      await Promise.all([refreshAuth(), refreshCart(), refreshWishlist()]);
      showToast("Account created! Welcome to CuratedByPoosha.");
      router.push("/account");
    } catch {
      showToast("Network error during registration", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        if (data.devResetToken) setDevResetToken(data.devResetToken);
      } else {
        showToast(data.error || "Could not generate reset token", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devResetToken) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset",
          token: devResetToken,
          newPassword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        setDevResetToken(null);
        setNewPassword("");
        setMode("login");
      } else {
        showToast(data.error || "Reset failed", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FAF8FC] min-h-[75vh] py-14 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#C7B1DF]/70 p-8 shadow-xs space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
            CuratedByPoosha Studio
          </p>
          <h1 className="font-serif text-4xl text-[#2E1A47]">
            {mode === "login"
              ? "Welcome Back"
              : mode === "register"
              ? "Create Account"
              : "Reset Password"}
          </h1>
        </div>

        {/* Mode Tabs */}
        {mode !== "forgot" && (
          <div className="grid grid-cols-2 rounded-lg bg-[#FAF8FC] p-1 border border-[#EAE2F3]">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-md transition-colors ${
                mode === "login" ? "bg-[#2E1A47] text-[#FAF8FC]" : "text-[#4D3A66]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-md transition-colors ${
                mode === "register" ? "bg-[#2E1A47] text-[#FAF8FC]" : "text-[#4D3A66]"
              }`}
            >
              Register
            </button>
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-[#4D3A66] mb-1">Email</label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#4D3A66] mb-1">Password</label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#3F2561]"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="text-xs text-[#735F8C] hover:text-[#2E1A47] underline underline-offset-4"
              >
                Forgot your password?
              </button>
            </div>

            <div className="pt-4 border-t border-[#EAE2F3] text-[11px] text-[#735F8C] space-y-1">
              <p className="font-semibold text-[#4D3A66]">Seeded Demo Preview Accounts:</p>
              <p>Customer: ananya@example.in / Poosha@2026</p>
              <p>Admin: admin@curatedbypoosha.in / Admin@Poosha2026</p>
            </div>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs text-[#4D3A66] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#4D3A66] mb-1">Email *</label>
              <input
                type="email"
                required
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#4D3A66] mb-1">Mobile Number</label>
              <input
                type="tel"
                value={regForm.phone}
                onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#4D3A66] mb-1">Password * (min 6 chars)</label>
              <input
                type="password"
                required
                minLength={6}
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#3F2561]"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}

        {mode === "forgot" && (
          <div className="space-y-4">
            {!devResetToken ? (
              <form onSubmit={handleForgotRequest} className="space-y-4">
                <p className="text-xs text-[#4D3A66] leading-relaxed">
                  Enter your registered email address to request a password reset token.
                </p>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  {loading ? "Processing..." : "Request Reset"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="p-3 rounded bg-[#EAE2F3]/60 text-xs text-[#2E1A47] break-all">
                  <p className="font-semibold mb-1">Local Dev Reset Token:</p>
                  <code>{devResetToken}</code>
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 chars)"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  Update Password
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setMode("login");
                setDevResetToken(null);
              }}
              className="w-full text-xs text-[#735F8C] underline"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
