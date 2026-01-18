import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import crypto from "crypto";
import { saveVideo } from "@/lib/storage";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const video = formData.get("video") as File;
    const trimmed = formData.get("trimmed") === "true";

    if (!video) {
      return NextResponse.json({ error: "No video file provided" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "uploads");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const id = crypto.randomUUID();
    const extension = trimmed ? (formData.get("format") === "mp4" ? "mp4" : "webm") : "webm";
    const filename = `${id}.${extension}`;
    const filePath = path.join(uploadDir, filename);

    const arrayBuffer = await video.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await writeFile(filePath, buffer);

    // Save video metadata
    const videoData = {
      id,
      filename,
      createdAt: new Date().toISOString(),
      shareUrl: `/v/${id}`,
    };

    await saveVideo(videoData);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const shareUrl = `${baseUrl}${videoData.shareUrl}`;

    return NextResponse.json({
      videoId: id,
      shareUrl,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload video" },
      { status: 500 }
    );
  }
}
