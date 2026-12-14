"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { useStore } from "@/components/Providers";

export default function ContactPage() {
  const { showToast } = useStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setSentMessage(data.message);
        showToast("Inquiry received!");
        setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      } else {
        showToast(data.error || "Please check your details", "error");
      }
    } catch {
      showToast("Network error while sending message", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8FC] py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
            Boutique Concierge
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#2E1A47]">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[#4D3A66]">
            Questions about custom gifting, bulk bridal favors, or an existing order? We&apos;d love to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-[#EAE2F3] p-7 space-y-6">
              <h2 className="font-serif text-2xl text-[#2E1A47]">Studio Details</h2>
              <div className="space-y-4 text-sm text-[#4D3A66]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#2E1A47] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#2E1A47]">Bengaluru Studio</p>
                    <p className="text-xs mt-0.5">
                      Studio 14, Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038, India
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#2E1A47] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#2E1A47]">Email</p>
                    <p className="text-xs mt-0.5">hello@curatedbypoosha.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#2E1A47] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#2E1A47]">Customer Support</p>
                    <p className="text-xs mt-0.5">+91 98765 43210 (Mon–Sat, 10 AM – 6 PM IST)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-[#EAE2F3] p-7 sm:p-8 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#2E1A47]">Send a Note</h2>
              {sentMessage && (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  {sentMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your Name *"
                  className="px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email Address *"
                  className="px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Mobile Number (optional)"
                  className="px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Subject *"
                  className="px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>

              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can we assist you? *"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? "Sending..." : "Send Inquiry"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
