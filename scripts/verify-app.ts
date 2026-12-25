import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

class CookieJar {
  private cookies = new Map<string, string>();

  update(res: Response) {
    const setCookies = res.headers.getSetCookie?.() || [];
    for (const raw of setCookies) {
      const [pair] = raw.split(";");
      const eq = pair.indexOf("=");
      if (eq > 0) {
        this.cookies.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
      }
    }
  }

  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }
}

async function api(
  jar: CookieJar,
  path: string,
  options: RequestInit = {}
): Promise<{ status: number; data: any }> {
  const headers = new Headers(options.headers);
  const cookie = jar.header();
  if (cookie) headers.set("cookie", cookie);
  if (options.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  jar.update(res);
  const text = await res.text();
  let data: any = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

async function run() {
  console.log(`Running E2E verification against ${BASE_URL}...`);

  // 1. Verify all storefront, product, subcategory, and policy HTML pages return 200
  const seedPages = [
    "/",
    "/shop",
    "/shop?newArrivals=true",
    "/shop?bestSellers=true",
    "/shop?featured=true",
    "/customize-crochet",
    "/category/crochet-items",
    "/category/artificial-jewellery",
    "/category/home-decor",
    "/category/candles",
    "/about",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/shipping-returns",
    "/disclaimer",
    "/wishlist",
    "/cart",
    "/checkout",
    "/login",
    "/account",
    "/admin",
    "/track-order",
    "/order-tracking",
    "/sitemap.xml",
    "/robots.txt",
    "/llms.txt",
    "/llms-full.txt",
  ];

  const discoveredLinks = new Set<string>(seedPages);
  for (const page of seedPages) {
    const res = await fetch(`${BASE_URL}${page}`);
    assert.equal(res.status, 200, `Expected 200 for ${page}, got ${res.status}`);
    if (!page.endsWith(".xml") && !page.endsWith(".txt")) {
      const html = await res.text();
      for (const match of html.matchAll(/href="(\/[^"#]*)"/g)) {
        const href = match[1];
        if (!href.startsWith("/_next") && !href.startsWith("/api")) {
          discoveredLinks.add(href);
        }
      }
    }
  }

  // Crawl every discovered internal link (including all /product/[slug] and ?subcategory=... links)
  for (const link of discoveredLinks) {
    const res = await fetch(`${BASE_URL}${link}`);
    assert.equal(res.status, 200, `Broken internal link ${link} -> HTTP ${res.status}`);
  }
  console.log(`✓ All ${discoveredLinks.size} discovered pages & links return HTTP 200`);

  // 1b. Verify SEO, robots.txt, sitemap.xml, llms.txt, canonicals, noindex & JSON-LD
  const [robotsTxt, sitemapXml, llmsTxt, llmsFullTxt, homeHtml, faqHtml, cartHtml, adminHtml] =
    await Promise.all([
      fetch(`${BASE_URL}/robots.txt`).then((r) => r.text()),
      fetch(`${BASE_URL}/sitemap.xml`).then((r) => r.text()),
      fetch(`${BASE_URL}/llms.txt`).then((r) => r.text()),
      fetch(`${BASE_URL}/llms-full.txt`).then((r) => r.text()),
      fetch(`${BASE_URL}/`).then((r) => r.text()),
      fetch(`${BASE_URL}/faq`).then((r) => r.text()),
      fetch(`${BASE_URL}/cart`).then((r) => r.text()),
      fetch(`${BASE_URL}/admin`).then((r) => r.text()),
    ]);

  assert.ok(robotsTxt.includes("Disallow: /admin"), "robots.txt missing /admin disallow");
  assert.ok(robotsTxt.includes("GPTBot"), "robots.txt missing GPTBot directives");
  assert.ok(robotsTxt.includes("sitemap.xml"), "robots.txt missing sitemap reference");
  assert.ok(sitemapXml.includes("<urlset") && sitemapXml.includes("/product/"), "sitemap.xml missing product URLs");
  assert.ok(llmsTxt.includes("# CuratedByPoosha") && llmsTxt.includes("/llms-full.txt"), "llms.txt missing brand/full link");
  assert.ok(llmsFullTxt.includes("## Full Product Catalog") && llmsFullTxt.includes("SKU:"), "llms-full.txt missing catalog entries");
  assert.ok(homeHtml.includes('rel="canonical"'), "Home missing canonical link");
  assert.ok(homeHtml.includes('"@type":"Organization"') && homeHtml.includes('"@type":"WebSite"'), "Home missing Organization/WebSite JSON-LD");
  assert.ok(faqHtml.includes('"@type":"FAQPage"'), "FAQ page missing FAQPage JSON-LD");
  assert.ok(cartHtml.includes("noindex"), "Cart page missing noindex robots meta");
  assert.ok(adminHtml.includes("noindex"), "Admin page missing noindex robots meta");
  console.log("✓ SEO & Crawl checks passed (robots.txt, sitemap.xml, llms.txt, llms-full.txt, canonicals, noindex, JSON-LD)");

  // 2. Verify category strict separation & search API
  const guestJar = new CookieJar();
  const catRes = await api(guestJar, "/api/products?category=crochet-items");
  assert.equal(catRes.status, 200);
  assert.ok(catRes.data.products.length >= 1, "Expected crochet-items products");
  for (const p of catRes.data.products) {
    assert.equal(p.category.slug, "crochet-items", "Category leaked non-matching product");
  }

  // Verify Customize Crochet submission API
  const customReqRes = await api(guestJar, "/api/custom-requests", {
    method: "POST",
    body: JSON.stringify({
      customerName: "Riya Sen",
      customerEmail: "riya@example.in",
      customerPhone: "9812345678",
      categoryType: "Crochet Home Decor",
      preferredColor: "Ivory & Sage",
      preferredSize: "30 cm table runner",
      quantity: 2,
      referenceImage: "/images/products/poosha-crochet-sunflower-vase.jpeg",
      referenceNotes: "Verification custom crochet request",
    }),
  });
  assert.equal(customReqRes.status, 201, "Custom crochet request failed");
  console.log("✓ Customize Crochet request submission verified");

  const searchRes = await api(guestJar, "/api/products?q=Sapphire");
  assert.equal(searchRes.status, 200);
  assert.ok(
    searchRes.data.products.some((p: any) => p.slug === "sapphire-clover-crystal-halo-necklace")
  );
  console.log("✓ Category isolation & search API verified");

  // 3. Verify customer registration & login
  const testEmail = `verify-${Date.now()}@example.in`;
  const customerJar = new CookieJar();
  const reg = await api(customerJar, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Meera Nair",
      email: testEmail,
      phone: "+91 98111 22334",
      password: "VerifyPass123",
    }),
  });
  assert.equal(reg.status, 201, `Registration failed: ${JSON.stringify(reg.data)}`);
  assert.equal(reg.data.user.role, "CUSTOMER");

  // Customer should be blocked from Admin API (403)
  const denied = await api(customerJar, "/api/admin/overview");
  assert.equal(denied.status, 403, "Expected 403 for customer accessing admin API");
  console.log("✓ Customer registration & RBAC security verified");

  // 4. Verify Wishlist toggle, Cart operations, Coupon, Checkout & Payment verification
  const targetProduct = searchRes.data.products[0];
  const initialStock = targetProduct.stock;

  const wishRes = await api(customerJar, "/api/wishlist", {
    method: "POST",
    body: JSON.stringify({ productId: targetProduct.id }),
  });
  assert.equal(wishRes.status, 200);
  assert.equal(wishRes.data.added, true);

  const addCart = await api(customerJar, "/api/cart", {
    method: "POST",
    body: JSON.stringify({ productId: targetProduct.id, quantity: 3 }),
  });
  assert.equal(addCart.status, 200);
  assert.equal(addCart.data.itemCount, 3);

  const couponRes = await api(customerJar, "/api/cart/coupon", {
    method: "POST",
    body: JSON.stringify({ code: "FESTIVE200" }),
  });
  assert.equal(couponRes.status, 200);
  assert.ok(couponRes.data.discountAmount > 0, "Expected FESTIVE200 discount");

  const checkoutRes = await api(customerJar, "/api/checkout", {
    method: "POST",
    body: JSON.stringify({
      customerName: "Meera Nair",
      customerEmail: testEmail,
      customerPhone: "9811122334",
      shippingLine1: "22 Palace Road",
      shippingCity: "Bengaluru",
      shippingState: "Karnataka",
      shippingPincode: "560001",
      paymentMethod: "UPI",
    }),
  });
  assert.equal(checkoutRes.status, 200, `Checkout failed: ${JSON.stringify(checkoutRes.data)}`);
  const createdOrder = checkoutRes.data.order;

  const verifyRes = await api(customerJar, "/api/payments/verify", {
    method: "POST",
    body: JSON.stringify({ orderId: createdOrder.id, simulateAction: "success" }),
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.order.paymentStatus, "PAID");
  assert.equal(verifyRes.data.order.status, "CONFIRMED");

  // Verify Order Tracking lookup
  const trackRes = await api(
    guestJar,
    `/api/orders/track?orderNumber=${encodeURIComponent(createdOrder.orderNumber)}&contact=${encodeURIComponent(testEmail)}`
  );
  assert.equal(trackRes.status, 200);
  assert.equal(trackRes.data.order.orderNumber, createdOrder.orderNumber);
  console.log("✓ Wishlist, Cart, Coupon, Checkout, Payment Verification & Order Tracking verified");

  // 5. Verify Admin Login, Product Create/Update/Delete, Inventory Update & Order Management
  const adminJar = new CookieJar();
  const adminLogin = await api(adminJar, "/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: "admin@curatedbypoosha.in",
      password: "Admin@Poosha2026",
    }),
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.data.user.role, "ADMIN");

  const overview = await api(adminJar, "/api/admin/overview");
  assert.equal(overview.status, 200);
  assert.ok(overview.data.kpis.totalOrders >= 1);

  const cats = await api(adminJar, "/api/categories");
  const firstCat = cats.data.categories[0];
  const createdProd = await api(adminJar, "/api/products", {
    method: "POST",
    body: JSON.stringify({
      title: "Verification Temporary Bracelet",
      shortDescription: "Automated verification item",
      description: "Temporary test product",
      price: 599,
      stock: 8,
      categoryId: firstCat.id,
      images: [{ url: "/images/products/poosha-crochet-sunflower-vase.jpeg", alt: "Temp" }],
    }),
  });
  assert.equal(createdProd.status, 201);
  const newProdId = createdProd.data.product.id;

  const updatedProd = await api(adminJar, `/api/products/${newProdId}`, {
    method: "PATCH",
    body: JSON.stringify({ stock: 12, price: 649 }),
  });
  assert.equal(updatedProd.status, 200);
  assert.equal(updatedProd.data.product.stock, 12);
  assert.equal(updatedProd.data.product.price, 649);

  const deletedProd = await api(adminJar, `/api/products/${newProdId}`, {
    method: "DELETE",
  });
  assert.equal(deletedProd.status, 200);

  // Admin order status & tracking update, then cancel to restore stock
  const orderPatch = await api(adminJar, `/api/admin/orders/${createdOrder.id}`, {
    method: "PATCH",
    body: JSON.stringify({
      status: "SHIPPED",
      trackingCarrier: "Delhivery",
      trackingNumber: "DLV123456789",
    }),
  });
  assert.equal(orderPatch.status, 200);
  assert.equal(orderPatch.data.order.status, "SHIPPED");
  assert.equal(orderPatch.data.order.trackingNumber, "DLV123456789");

  // Restore inventory by cancelling verification test order
  await api(adminJar, `/api/admin/orders/${createdOrder.id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: "CANCELLED", paymentStatus: "REFUNDED" }),
  });

  // Confirm product stock returned to initial value
  const restockCheck = await api(guestJar, `/api/products/${targetProduct.slug}`);
  assert.equal(restockCheck.data.product.stock, initialStock);
  console.log("✓ Admin Product CRUD, Inventory Updates & Order Management verified");

  console.log("ALL END-TO-END VERIFICATION CHECKS PASSED!");
}

run().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
