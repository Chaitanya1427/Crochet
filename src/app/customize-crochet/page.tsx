"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Upload, Sparkles, CheckCircle2, ImagePlus, X, ArrowRight } from "lucide-react";
import { useStore } from "@/components/Providers";

export default function CustomizeCrochetPage() {
  const { user, showToast } = useStore();
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<{
    requestNumber: string;
    referenceImage: string;
    categoryType: string;
  } | null>(null);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    categoryType: "Crochet Jewellery",
    preferredColor: "",
    preferredSize: "",
    budgetRange: "",
    quantity: 1,
    referenceImage: "",
    referenceNotes: "",
  });

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        customerName: f.customerName || user.name,
        customerEmail: f.customerEmail || user.email,
        customerPhone: f.customerPhone || user.phone || "",
      }));
    }
  }, [user]);

  const handlePhotoUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/custom-requests/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((f) => ({ ...f, referenceImage: data.url }));
        showToast("Reference photo uploaded!");
      } else {
        showToast(data.error || "Could not upload photo", "error");
      }
    } catch {
      showToast("Network error while uploading photo", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.referenceImage) {
      showToast("Please upload a reference photo or screenshot first.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Please complete all required fields", "error");
        return;
      }
      setSubmittedRequest(data.request);
      showToast("Custom crochet request submitted!");
    } catch {
      showToast("Network error while submitting request", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRequest) {
    return (
      <div className="bg-[#FAF8FC] min-h-[75vh] py-16 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#C7B1DF] p-8 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
            Bespoke Request Received
          </p>
          <h1 className="font-serif text-4xl text-[#2E1A47]">
            Thank You!
          </h1>
          <p className="text-sm text-[#4D3A66] leading-relaxed">
            Your custom request{" "}
            <strong className="text-[#2E1A47]">{submittedRequest.requestNumber}</strong> for{" "}
            <strong className="text-[#2E1A47]">{submittedRequest.categoryType}</strong> has been
            sent to Poosha&apos;s atelier. We will review your inspiration photo and share a quote &
            crafting timeline shortly.
          </p>
          <div className="w-40 h-48 mx-auto rounded-xl overflow-hidden border border-[#EAE2F3]">
            <img
              src={submittedRequest.referenceImage}
              alt="Uploaded crochet reference"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmittedRequest(null);
                setForm((f) => ({
                  ...f,
                  referenceImage: "",
                  referenceNotes: "",
                  preferredColor: "",
                  preferredSize: "",
                }));
              }}
              className="flex-1 py-3.5 rounded-md border border-[#C7B1DF] text-[#2E1A47] text-xs uppercase tracking-[0.16em] font-semibold"
            >
              Submit Another Idea
            </button>
            <Link
              href="/category/crochet-items"
              className="flex-1 py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <span>Browse Crochet Items</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8FC] py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Editorial Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE2F3]/80 border border-[#C7B1DF]/60 text-[11px] uppercase tracking-[0.22em] text-[#2E1A47]">
            <Sparkles className="w-3.5 h-3.5 text-[#735F8C]" />
            <span>Made To Order · Custom Crochet Studio</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#2E1A47]">
            Customize Your Crochet Piece
          </h1>
          <p className="text-sm sm:text-base text-[#4D3A66] leading-relaxed">
            Found a design on Google, Pinterest, or saved a screenshot? Upload any reference photo
            below and tell us your color & size preferences — our artisans will handcraft it for you.
          </p>
        </div>

        {/* 3-Step Process */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              title: "Upload Any Reference Photo",
              desc: "Upload a screenshot, Google image, or gallery photo of any crochet jewellery, fashion accessory, or home decor.",
            },
            {
              step: "02",
              title: "Share Colors & Dimensions",
              desc: "Specify your favorite yarn shades, size, quantity, or personalized gifting notes.",
            },
            {
              step: "03",
              title: "Studio Quote & Craft",
              desc: "Our atelier reviews your design, shares a custom price & crafting timeline, and ships across India.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-2"
            >
              <span className="font-serif text-2xl text-[#C7B1DF] font-semibold">
                {item.step}
              </span>
              <h2 className="font-serif text-xl text-[#2E1A47]">{item.title}</h2>
              <p className="text-xs text-[#4D3A66] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Form + Reference Upload */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: Photo Upload Box */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C7B1DF]/70 p-6 space-y-4">
            <h2 className="font-serif text-2xl text-[#2E1A47]">
              1. Upload Inspiration Photo *
            </h2>
            <p className="text-xs text-[#4D3A66]">
              Supports JPG, PNG, WebP, or phone screenshots (up to 8 MB).
            </p>

            {form.referenceImage ? (
              <div className="relative aspect-[4/5] rounded-xl overflow-hidden border border-[#EAE2F3] bg-[#FAF8FC]">
                <img
                  src={form.referenceImage}
                  alt="Custom crochet reference preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, referenceImage: "" }))}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/95 text-[#2E1A47] shadow hover:bg-white"
                  aria-label="Remove uploaded photo"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center aspect-[4/4] rounded-xl border-2 border-dashed border-[#C7B1DF] bg-[#FAF8FC] hover:bg-[#EAE2F3]/30 transition-colors cursor-pointer p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#EAE2F3] flex items-center justify-center text-[#2E1A47]">
                  <ImagePlus className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#2E1A47]">
                    {uploading ? "Uploading your photo..." : "Click to upload photo or screenshot"}
                  </p>
                  <p className="text-xs text-[#735F8C]">
                    Google images, Pinterest saves, or camera roll photos
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-wider">
                  <Upload className="w-3.5 h-3.5" />
                  Choose Image
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePhotoUpload(file);
                  }}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Right: Customization Details */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAE2F3] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#2E1A47]">
              2. Design & Contact Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Crochet Category *</label>
                <select
                  value={form.categoryType}
                  onChange={(e) => setForm({ ...form, categoryType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                >
                  <option value="Crochet Jewellery">Crochet Jewellery</option>
                  <option value="Crochet Fashion Accessories">Crochet Fashion Accessories</option>
                  <option value="Crochet Home Decor">Crochet Home Decor</option>
                  <option value="Other Crochet Item">Other Custom Crochet Item</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Quantity *</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Preferred Colors</label>
                <input
                  type="text"
                  value={form.preferredColor}
                  onChange={(e) => setForm({ ...form, preferredColor: e.target.value })}
                  placeholder="e.g. Ivory & Muted Rose"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Size / Dimensions</label>
                <input
                  type="text"
                  value={form.preferredSize}
                  onChange={(e) => setForm({ ...form, preferredSize: e.target.value })}
                  placeholder="e.g. 5 cm drop / Medium"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Budget (Optional)</label>
                <input
                  type="text"
                  value={form.budgetRange}
                  onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                  placeholder="e.g. ₹800 - ₹1,500"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#4D3A66] mb-1">
                Tell Us About Your Custom Piece *
              </label>
              <textarea
                rows={4}
                required
                value={form.referenceNotes}
                onChange={(e) => setForm({ ...form, referenceNotes: e.target.value })}
                placeholder="Describe any changes you'd like from the reference photo (earring hooks vs studs, keychain/bag charm, coaster set of 4, gift deadline, etc.)..."
                className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
            </div>

            <div className="pt-2 border-t border-[#EAE2F3] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Mobile / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full py-4 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#3F2561] transition-colors disabled:opacity-60"
            >
              {submitting ? "Submitting Request..." : "Submit Custom Crochet Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
