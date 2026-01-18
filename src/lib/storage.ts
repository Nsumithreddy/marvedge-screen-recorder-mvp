import { writeFile, readFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const VIDEOS_FILE = path.join(DATA_DIR, "videos.json");
const ANALYTICS_FILE = path.join(DATA_DIR, "analytics.json");

export interface Video {
  id: string;
  filename: string;
  createdAt: string;
  shareUrl: string;
}

export interface VideoAnalytics {
  videoId: string;
  viewCount: number;
  watchCompletions: number;
  totalWatchTime: number;
  videoDuration: number;
}

async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

async function readVideos(): Promise<Video[]> {
  await ensureDataDir();
  if (!existsSync(VIDEOS_FILE)) {
    return [];
  }
  const content = await readFile(VIDEOS_FILE, "utf-8");
  return JSON.parse(content);
}

async function writeVideos(videos: Video[]) {
  await ensureDataDir();
  await writeFile(VIDEOS_FILE, JSON.stringify(videos, null, 2));
}

async function readAnalytics(): Promise<VideoAnalytics[]> {
  await ensureDataDir();
  if (!existsSync(ANALYTICS_FILE)) {
    return [];
  }
  const content = await readFile(ANALYTICS_FILE, "utf-8");
  return JSON.parse(content);
}

async function writeAnalytics(analytics: VideoAnalytics[]) {
  await ensureDataDir();
  await writeFile(ANALYTICS_FILE, JSON.stringify(analytics, null, 2));
}

export async function saveVideo(video: Video): Promise<void> {
  const videos = await readVideos();
  videos.push(video);
  await writeVideos(videos);

  // Initialize analytics for this video
  const analytics = await readAnalytics();
  const existing = analytics.find((a) => a.videoId === video.id);
  if (!existing) {
    analytics.push({
      videoId: video.id,
      viewCount: 0,
      watchCompletions: 0,
      totalWatchTime: 0,
      videoDuration: 0,
    });
    await writeAnalytics(analytics);
  }
}

export async function getVideo(id: string): Promise<Video | null> {
  const videos = await readVideos();
  return videos.find((v) => v.id === id) || null;
}

export async function getAnalytics(videoId: string): Promise<VideoAnalytics | null> {
  const analytics = await readAnalytics();
  return analytics.find((a) => a.videoId === videoId) || null;
}

export async function incrementViewCount(videoId: string): Promise<void> {
  const analytics = await readAnalytics();
  const videoAnalytics = analytics.find((a) => a.videoId === videoId);
  if (videoAnalytics) {
    videoAnalytics.viewCount++;
    await writeAnalytics(analytics);
  }
}

export async function updateWatchProgress(
  videoId: string,
  watchTime: number,
  videoDuration: number,
  completed: boolean
): Promise<void> {
  const analytics = await readAnalytics();
  let videoAnalytics = analytics.find((a) => a.videoId === videoId);
  
  if (!videoAnalytics) {
    videoAnalytics = {
      videoId,
      viewCount: 0,
      watchCompletions: 0,
      totalWatchTime: 0,
      videoDuration,
    };
    analytics.push(videoAnalytics);
  }

  videoAnalytics.videoDuration = videoDuration;
  videoAnalytics.totalWatchTime = Math.max(videoAnalytics.totalWatchTime, watchTime);
  
  if (completed && watchTime >= videoDuration * 0.9) {
    // Consider 90% watched as completed
    videoAnalytics.watchCompletions++;
  }

  await writeAnalytics(analytics);
}
