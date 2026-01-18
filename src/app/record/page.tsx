"use client";

import { useRef, useState, useEffect } from "react";

export default function RecordPage() {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ffmpegRef = useRef<any | null>(null);

  const [recording, setRecording] = useState(false);
  const [videoURL, setVideoURL] = useState<string | null>(null);
  const [trimmedURL, setTrimmedURL] = useState<string | null>(null);
  const [originalBlob, setOriginalBlob] = useState<Blob | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    const loadFFmpeg = async () => {
      try {
        const { FFmpeg, toBlobURL } = await import("@/lib/ffmpeg-loader").then((m) => m.loadFFmpegModules());

        const ffmpeg = new FFmpeg();
        ffmpegRef.current = ffmpeg;

        ffmpeg.on("log", ({ message }: { message: string }) => {
          console.log(message);
        });

        const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
        await ffmpeg.load({
          coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
          wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
        });

        setFfmpegLoaded(true);
      } catch (error) {
        console.error("Failed to load FFmpeg:", error);
      }
    };

    loadFFmpeg();
  }, []);

  useEffect(() => {
    if (videoRef.current && videoURL) {
      const video = videoRef.current;
      video.onloadedmetadata = () => {
        setVideoDuration(video.duration);
        setTrimEnd(video.duration);
      };
    }
  }, [videoURL]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
    });

    const recorder = new MediaRecorder(stream);
    recorderRef.current = recorder;
    chunksRef.current = [];

    recorder.ondataavailable = (e) => {
      chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      setOriginalBlob(blob);
      const url = URL.createObjectURL(blob);
      setVideoURL(url);
      setTrimmedURL(null);
      setShareUrl(null);
      stream.getTracks().forEach((track) => track.stop());
    };

    recorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const trimVideo = async (format: "webm" | "mp4" = "webm") => {
    if (!originalBlob || !ffmpegRef.current || !ffmpegLoaded) {
      alert("FFmpeg not loaded yet. Please wait...");
      return;
    }

    setProcessing(true);

    try {
      const { fetchFile } = await import("@/lib/ffmpeg-loader").then((m) => m.loadFFmpegModules());
      const ffmpeg = ffmpegRef.current;
      const duration = trimEnd - trimStart;

      // Write input file
      await ffmpeg.writeFile("input.webm", await fetchFile(originalBlob));

      // Trim video using ffmpeg
      const outputFile = format === "mp4" ? "output.mp4" : "output.webm";
      await ffmpeg.exec([
        "-i",
        "input.webm",
        "-ss",
        trimStart.toString(),
        "-t",
        duration.toString(),
        "-c",
        "copy",
        outputFile,
      ]);

      // Read output
      const data = await ffmpeg.readFile(outputFile);
      // readFile returns Uint8Array for binary files
      const dataArray = Array.from(data as unknown as Uint8Array);
      const blob = new Blob([new Uint8Array(dataArray)], {
        type: format === "mp4" ? "video/mp4" : "video/webm",
      });

      const url = URL.createObjectURL(blob);
      setTrimmedURL(url);

      // Clean up
      await ffmpeg.deleteFile("input.webm");
      await ffmpeg.deleteFile(outputFile);
    } catch (error) {
      console.error("Trim error:", error);
      alert("Failed to trim video. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const uploadVideo = async () => {
    const videoToUpload = trimmedURL || videoURL;
    if (!videoToUpload) return;

    setProcessing(true);

    try {
      const response = await fetch(videoToUpload);
      const blob = await response.blob();

      const formData = new FormData();
      formData.append("video", blob, trimmedURL ? "trimmed.webm" : "recording.webm");
      formData.append("trimmed", trimmedURL ? "true" : "false");
      formData.append("format", blob.type.includes("mp4") ? "mp4" : "webm");

      const res = await fetch("/record/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = await res.json();
      setShareUrl(data.shareUrl);
      alert(`Video uploaded! Share link: ${data.shareUrl}`);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload video. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="p-10 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Screen Recorder</h1>

      {!recording ? (
        <button
          onClick={startRecording}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium"
          disabled={processing}
        >
          Start Recording
        </button>
      ) : (
        <button
          onClick={stopRecording}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium"
        >
          Stop Recording
        </button>
      )}

      {videoURL && (
        <div className="mt-8 space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">Recorded Video</h2>
            <video
              ref={videoRef}
              src={trimmedURL || videoURL}
              controls
              className="w-full border rounded-lg"
            />
          </div>

          <div className="border rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-semibold">Trim Video</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Start Time: {formatTime(trimStart)}
                </label>
                <input
                  type="range"
                  min="0"
                  max={videoDuration}
                  step="0.1"
                  value={trimStart}
                  onChange={(e) => setTrimStart(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  End Time: {formatTime(trimEnd)}
                </label>
                <input
                  type="range"
                  min="0"
                  max={videoDuration}
                  step="0.1"
                  value={trimEnd}
                  onChange={(e) => setTrimEnd(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => trimVideo("webm")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
                  disabled={processing || !ffmpegLoaded}
                >
                  {processing ? "Processing..." : "Trim to WebM"}
                </button>
                <button
                  onClick={() => trimVideo("mp4")}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded disabled:opacity-50"
                  disabled={processing || !ffmpegLoaded}
                >
                  {processing ? "Processing..." : "Trim to MP4"}
                </button>
              </div>
              {!ffmpegLoaded && (
                <p className="text-sm text-gray-600">Loading FFmpeg...</p>
              )}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={uploadVideo}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50"
              disabled={processing}
            >
              {processing ? "Uploading..." : "Upload & Share"}
            </button>
            {shareUrl && (
              <div className="flex-1 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-800 mb-1">Share Link:</p>
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {shareUrl}
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
