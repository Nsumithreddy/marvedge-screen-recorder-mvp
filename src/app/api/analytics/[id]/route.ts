import { NextRequest, NextResponse } from "next/server";
import { getAnalytics, incrementViewCount, updateWatchProgress } from "@/lib/storage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const analytics = await getAnalytics(id);

  if (!analytics) {
    return NextResponse.json({ error: "Analytics not found" }, { status: 404 });
  }

  const completionPercentage =
    analytics.videoDuration > 0
      ? (analytics.watchCompletions / analytics.viewCount) * 100
      : 0;

  return NextResponse.json({
    viewCount: analytics.viewCount,
    watchCompletions: analytics.watchCompletions,
    completionPercentage: Math.round(completionPercentage * 100) / 100,
    averageWatchTime: analytics.viewCount > 0
      ? analytics.totalWatchTime / analytics.viewCount
      : 0,
    videoDuration: analytics.videoDuration,
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { action, watchTime, videoDuration, completed } = body;

  if (action === "view") {
    await incrementViewCount(id);
    return NextResponse.json({ success: true });
  }

  if (action === "progress" && watchTime !== undefined) {
    await updateWatchProgress(id, watchTime, videoDuration || 0, completed || false);
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
