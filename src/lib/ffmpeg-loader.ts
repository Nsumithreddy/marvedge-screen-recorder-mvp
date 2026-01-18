// FFmpeg loader utility - using standard dynamic imports with Webpack
let ffmpegModule: any = null;
let utilModule: any = null;

export const loadFFmpegModules = async () => {
  if (ffmpegModule && utilModule) {
    return { FFmpeg: ffmpegModule.FFmpeg, fetchFile: utilModule.fetchFile, toBlobURL: utilModule.toBlobURL };
  }

  try {
    // Standard dynamic imports work with Webpack (Turbopack disabled)
    ffmpegModule = await import("@ffmpeg/ffmpeg");
    utilModule = await import("@ffmpeg/util");
    
    return {
      FFmpeg: ffmpegModule.FFmpeg,
      fetchFile: utilModule.fetchFile,
      toBlobURL: utilModule.toBlobURL,
    };
  } catch (error) {
    console.error("Failed to load FFmpeg modules:", error);
    throw error;
  }
};
