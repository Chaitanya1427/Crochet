import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();

    const pingStart = Date.now();
    await prisma.$queryRawUnsafe("SELECT 1");
    const latencyMs = Date.now() - pingStart;
    const dbUrl = process.env.DATABASE_URL || "";
    const isNeon = dbUrl.includes("neon.tech");
    const isPostgres = dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalCustomers,
      totalProducts,
      outOfStockCount,
      lowStockProducts,
      paidOrders,
      recentOrders,
      categories,
      orderItems,
      newsletterCount,
      contactMessages,
      pendingCustomRequests,
      pendingReviews,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } } }),
      prisma.order.count({ where: { status: "DELIVERED" } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true, stock: { lte: 0 } } }),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        select: { id: true, title: true, slug: true, sku: true, stock: true, lowStockThreshold: true },
      }),
      prisma.order.findMany({
        where: { status: { not: "CANCELLED" } },
        select: { id: true, totalAmount: true, paymentStatus: true, createdAt: true, status: true },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { items: true },
      }),
      prisma.category.findMany({
        include: {
          products: { select: { id: true } },
        },
      }),
      prisma.orderItem.findMany({
        include: {
          product: { select: { categoryId: true } },
        },
      }),
      prisma.newsletterSubscriber.count({ where: { isActive: true } }),
      prisma.contactMessage.count({ where: { status: "NEW" } }),
      prisma.customCrochetRequest.count({ where: { status: { in: ["NEW", "REVIEWED"] } } }),
      prisma.review.count({ where: { isPublished: false } }),
    ]);

    const totalSales = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const realizedRevenue = paidOrders
      .filter((o) => o.paymentStatus === "PAID")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const aov = paidOrders.length > 0 ? Math.round(totalSales / paidOrders.length) : 0;

    // 14-day daily sales & order trend
    const dailyMap = new Map<string, { label: string; orders: number; revenue: number }>();
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      dailyMap.set(key, { label, orders: 0, revenue: 0 });
    }
    for (const o of paidOrders) {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.orders += 1;
        bucket.revenue += o.totalAmount;
      }
    }

    // Top-selling products
    const productSalesMap = new Map<string, { title: string; units: number; revenue: number }>();
    const categorySalesMap = new Map<string, number>();

    for (const item of orderItems) {
      const curr = productSalesMap.get(item.productId) || {
        title: item.productTitle,
        units: 0,
        revenue: 0,
      };
      curr.units += item.quantity;
      curr.revenue += item.lineTotal;
      productSalesMap.set(item.productId, curr);

      const catId = item.product.categoryId;
      categorySalesMap.set(catId, (categorySalesMap.get(catId) || 0) + item.lineTotal);
    }

    const bestSellingAnalytics = Array.from(productSalesMap.entries())
      .map(([productId, data]) => ({ productId, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const categoryPerformance = categories.map((c) => ({
      id: c.id,
      name: c.name,
      productCount: c.products.length,
      revenue: categorySalesMap.get(c.id) || 0,
    }));

    return NextResponse.json({
      dbStatus: {
        engine: isNeon ? "Neon PostgreSQL" : isPostgres ? "PostgreSQL" : "Local SQLite",
        provider: isPostgres ? "postgresql" : "sqlite",
        latencyMs,
        connected: true,
      },
      kpis: {
        totalSales,
        realizedRevenue,
        aov,
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        completedOrders,
        lowStockCount: lowStockProducts.length,
        outOfStockCount,
        newsletterCount,
        unreadMessages: contactMessages,
        pendingCustomRequests,
        pendingReviews,
      },
      dailyTrends: Array.from(dailyMap.entries()).map(([date, v]) => ({ date, ...v })),
      lowStockProducts,
      recentOrders,
      bestSellingAnalytics,
      categoryPerformance,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json({ error: "Failed to load overview" }, { status: 500 });
  }
}
