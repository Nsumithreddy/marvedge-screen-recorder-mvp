"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

export default function VideoSharePage() {
  const params = useParams();
  const videoId = params.id as string;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [analytics, setAnalytics] = useState<{
    viewCount: number;
    completionPercentage: number;
  } | null>(null);
  const [watchTime, setWatchTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [hasTrackedView, setHasTrackedView] = useState(false);

  const videoUrl = `/api/videos/${videoId}`;

  useEffect(() => {
    // Track initial view
    if (videoId && !hasTrackedView) {
      fetch(`/api/analytics/${videoId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view" }),
      });
      setHasTrackedView(true);
    }
  }, [videoId, hasTrackedView]);

  useEffect(() => {
    const updateWatchTime = () => {
      if (videoRef.current) {
        const currentTime = videoRef.current.currentTime;
        const duration = videoRef.current.duration || 0;
        setWatchTime(currentTime);
        setVideoDuration(duration);

        // Send progress update every 5 seconds
        if (Math.floor(currentTime) % 5 === 0 && currentTime > 0) {
          fetch(`/api/analytics/${videoId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "progress",
              watchTime: currentTime,
              videoDuration: duration,
              completed: currentTime >= duration * 0.9,
            }),
          });
        }
      }
    };

    const interval = setInterval(updateWatchTime, 1000);
    return () => clearInterval(interval);
  }, [videoId]);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const res = await fetch(`/api/analytics/${videoId}`);
        if (res.ok) {
          const data = await res.json();
          setAnalytics({
            viewCount: data.viewCount,
            completionPercentage: data.completionPercentage,
          });
        }
      } catch (error) {
        console.error("Failed to load analytics:", error);
      }
    };

    if (videoId) {
      loadAnalytics();
      const interval = setInterval(loadAnalytics, 5000);
      return () => clearInterval(interval);
    }
  }, [videoId]);

  const handleVideoEnd = () => {
    if (videoRef.current && videoDuration > 0) {
      fetch(`/api/analytics/${videoId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "progress",
          watchTime: videoDuration,
          videoDuration: videoDuration,
          completed: true,
        }),
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Video Player</h1>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            className="w-full"
            onEnded={handleVideoEnd}
            onLoadedMetadata={(e) => {
              const video = e.currentTarget;
              setVideoDuration(video.duration);
            }}
          />
        </div>

        {analytics && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-sm text-gray-600 mb-1">Total Views</p>
              <p className="text-2xl font-bold">{analytics.viewCount}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-sm text-gray-600 mb-1">Completion Rate</p>
              <p className="text-2xl font-bold">
                {analytics.completionPercentage.toFixed(1)}%
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <a
            href="/record"
            className="text-blue-600 hover:underline"
          >
            Record a new video →
          </a>
        </div>
      </div>
    </div>
  );
}
