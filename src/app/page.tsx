import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-bold mb-6 text-gray-900">
          Marvedge Screen Recorder
        </h1>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          Record your screen, trim your videos, and share them instantly. 
          No editing required - just click and convert.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/record"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-lg text-lg font-medium transition-colors"
          >
            Start Recording
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">🎥 Screen Recording</h2>
            <p className="text-gray-600">
              Record your screen and microphone directly in your browser using the MediaRecorder API.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">✂️ Video Trimming</h2>
            <p className="text-gray-600">
              Trim your videos with start and end controls. Export as WebM or MP4 format.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">📊 Analytics</h2>
            <p className="text-gray-600">
              Track views and watch completion rates for your shared videos.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
