"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addMetricData(formData: FormData) {
  const identifier = formData.get("identifier") as string;
  const type = formData.get("type") as "reel" | "post";
  const views = parseInt(formData.get("views") as string) || 0;
  const likes = parseInt(formData.get("likes") as string) || 0;
  const shares = parseInt(formData.get("shares") as string) || 0;

  if (!identifier?.trim()) {
    return { error: "請輸入內容識別碼" };
  }

  try {
    let content = await db.content.findUnique({
      where: { identifier: identifier.trim() },
    });

    if (!content) {
      content = await db.content.create({
        data: {
          identifier: identifier.trim(),
          type,
        },
      });
    }

    await db.metricSnapshot.create({
      data: {
        contentId: content.id,
        views,
        likes,
        shares,
      },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath("/history");
    revalidatePath("/add");

    return { success: true, contentId: content.id };
  } catch (error) {
    console.error("Error adding metric data:", error);
    return { error: "新增資料時發生錯誤，請稍後再試" };
  }
}

export async function getContentIdentifiers(): Promise<string[]> {
  const contents = await db.content.findMany({
    select: { identifier: true },
    orderBy: { postedAt: "desc" },
  });
  return contents.map((c) => c.identifier);
}

export async function getDashboardData() {
  const [contents, settings] = await Promise.all([
    db.content.findMany({
      include: {
        snapshots: {
          orderBy: { timestamp: "desc" },
        },
      },
      orderBy: { postedAt: "desc" },
    }),
    db.settings.findFirst({ where: { id: "default" } }),
  ]);

  const totalContent = contents.length;
  const reelCount = contents.filter((c) => c.type === "reel").length;
  const reelPercentage = totalContent > 0 ? Math.round((reelCount / totalContent) * 100) : 0;
  const targetReelRatio = settings?.reelTargetRatio ?? 40;

  // Calculate average growth (last 24h)
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  let totalViewGrowth = 0;
  let totalLikeGrowth = 0;
  let totalShareGrowth = 0;
  let growthCount = 0;

  const contentWithGrowth = contents.map((content) => {
    const snapshots = content.snapshots;
    const latest = snapshots[0];
    const previous = snapshots[1];

    let viewGrowth: number | null = null;
    let likeGrowth: number | null = null;
    let shareGrowth: number | null = null;

    if (latest && previous) {
      viewGrowth = previous.views > 0
        ? ((latest.views - previous.views) / previous.views) * 100
        : null;
      likeGrowth = previous.likes > 0
        ? ((latest.likes - previous.likes) / previous.likes) * 100
        : null;
      shareGrowth = previous.shares > 0
        ? ((latest.shares - previous.shares) / previous.shares) * 100
        : null;

      if (latest.timestamp >= oneDayAgo) {
        if (viewGrowth !== null) { totalViewGrowth += viewGrowth; growthCount++; }
        if (likeGrowth !== null) { totalLikeGrowth += likeGrowth; }
        if (shareGrowth !== null) { totalShareGrowth += shareGrowth; }
      }
    }

    return {
      id: content.id,
      identifier: content.identifier,
      type: content.type,
      postedAt: content.postedAt,
      latestViews: latest?.views ?? 0,
      latestLikes: latest?.likes ?? 0,
      latestShares: latest?.shares ?? 0,
      viewGrowth,
      likeGrowth,
      shareGrowth,
      snapshotCount: snapshots.length,
    };
  });

  const avgViewGrowth = growthCount > 0 ? totalViewGrowth / growthCount : 0;
  const avgLikeGrowth = growthCount > 0 ? totalLikeGrowth / growthCount : 0;
  const avgShareGrowth = growthCount > 0 ? totalShareGrowth / growthCount : 0;

  return {
    totalContent,
    reelPercentage,
    targetReelRatio,
    avgViewGrowth,
    avgLikeGrowth,
    avgShareGrowth,
    contents: contentWithGrowth,
  };
}

export async function getContentChartData(contentId: string) {
  const snapshots = await db.metricSnapshot.findMany({
    where: { contentId },
    orderBy: { timestamp: "asc" },
  });

  return snapshots.map((s) => ({
    timestamp: s.timestamp.toISOString(),
    views: s.views,
    likes: s.likes,
    shares: s.shares,
  }));
}

export async function getHistoryData(params: {
  search?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  const where: Record<string, unknown> = {};
  const contentWhere: Record<string, unknown> = {};

  if (params.type && params.type !== "all") {
    contentWhere.type = params.type;
  }

  if (params.search) {
    contentWhere.identifier = {
      contains: params.search,
      mode: "insensitive",
    };
  }

  if (Object.keys(contentWhere).length > 0) {
    where.content = contentWhere;
  }

  if (params.dateFrom || params.dateTo) {
    where.timestamp = {};
    if (params.dateFrom) {
      (where.timestamp as Record<string, unknown>).gte = new Date(params.dateFrom);
    }
    if (params.dateTo) {
      const endDate = new Date(params.dateTo);
      endDate.setHours(23, 59, 59, 999);
      (where.timestamp as Record<string, unknown>).lte = endDate;
    }
  }

  const snapshots = await db.metricSnapshot.findMany({
    where,
    include: {
      content: true,
    },
    orderBy: { timestamp: "desc" },
    take: 200,
  });

  return snapshots.map((s) => ({
    id: s.id,
    timestamp: s.timestamp,
    identifier: s.content.identifier,
    type: s.content.type,
    views: s.views,
    likes: s.likes,
    shares: s.shares,
  }));
}

export async function getSettings() {
  let settings = await db.settings.findFirst({ where: { id: "default" } });
  if (!settings) {
    settings = await db.settings.create({
      data: { id: "default", reelTargetRatio: 40 },
    });
  }
  return settings;
}

export async function updateSettings(formData: FormData) {
  const reelTargetRatio = parseInt(formData.get("reelTargetRatio") as string);

  if (isNaN(reelTargetRatio) || reelTargetRatio < 0 || reelTargetRatio > 100) {
    return { error: "請輸入 0-100 之間的數字" };
  }

  await db.settings.upsert({
    where: { id: "default" },
    update: { reelTargetRatio },
    create: { id: "default", reelTargetRatio },
  });

  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/settings");

  return { success: true };
}

export async function getDbStats() {
  const [contentCount, snapshotCount, reelCount, postCount] = await Promise.all([
    db.content.count(),
    db.metricSnapshot.count(),
    db.content.count({ where: { type: "reel" } }),
    db.content.count({ where: { type: "post" } }),
  ]);

  return { contentCount, snapshotCount, reelCount, postCount };
}

export async function deleteContent(contentId: string) {
  try {
    await db.content.delete({ where: { id: contentId } });
    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath("/history");
    return { success: true };
  } catch (error) {
    console.error("Error deleting content:", error);
    return { error: "刪除失敗" };
  }
}
