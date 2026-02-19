import { useState, useRef, useEffect } from "react";
import { Scissors, Merge, Play, Pause, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_ENDPOINTS } from "@/config/api";

interface VideoClip {
  id: string;
  file: File;
  startTime: number;
  endTime: number;
  duration: number;
  previewUrl: string;
}

interface VideoEditorProps {
  videoFile: File | null;
  onEditedVideo: (file: File) => void;
  onClose: () => void;
}

const VideoEditor = ({ videoFile, onEditedVideo, onClose }: VideoEditorProps) => {
  const [mode, setMode] = useState<"cut" | "merge">("cut");
  const [clips, setClips] = useState<VideoClip[]>([]);
  const [currentClipIndex, setCurrentClipIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [processing, setProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (videoFile && mode === "cut") {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.src = URL.createObjectURL(videoFile);
      video.onloadedmetadata = () => {
        const duration = video.duration;
        setEndTime(duration);
        setClips([
          {
            id: "1",
            file: videoFile,
            startTime: 0,
            endTime: duration,
            duration: duration,
            previewUrl: URL.createObjectURL(videoFile),
          },
        ]);
      };
    }
  }, [videoFile, mode]);

  useEffect(() => {
    if (videoRef.current && clips[currentClipIndex]) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentClipIndex, clips]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const setStartMarker = () => {
    setStartTime(currentTime);
    if (clips[currentClipIndex]) {
      const updatedClips = [...clips];
      updatedClips[currentClipIndex].startTime = currentTime;
      setClips(updatedClips);
    }
  };

  const setEndMarker = () => {
    setEndTime(currentTime);
    if (clips[currentClipIndex]) {
      const updatedClips = [...clips];
      updatedClips[currentClipIndex].endTime = currentTime;
      updatedClips[currentClipIndex].duration = currentTime - updatedClips[currentClipIndex].startTime;
      setClips(updatedClips);
    }
  };

  const addVideoForMerge = () => {
    fileInputRef.current?.click();
  };

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.src = URL.createObjectURL(file);
      video.onloadedmetadata = () => {
        const duration = video.duration;
        const newClip: VideoClip = {
          id: Date.now().toString(),
          file: file,
          startTime: 0,
          endTime: duration,
          duration: duration,
          previewUrl: URL.createObjectURL(file),
        };
        setClips([...clips, newClip]);
      };
    }
  };

  const removeClip = (id: string) => {
    setClips(clips.filter((clip) => clip.id !== id));
    if (currentClipIndex >= clips.length - 1) {
      setCurrentClipIndex(Math.max(0, clips.length - 2));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const processVideo = async () => {
    if (clips.length === 0) return;

    setProcessing(true);
    try {
      const token = localStorage.getItem("superAdminToken");
      if (!token) {
        throw new Error("Not authenticated");
      }

      const formData = new FormData();
      
      if (mode === "cut") {
        // Single video cut
        formData.append("video", clips[0].file);
        formData.append("startTime", clips[0].startTime.toString());
        formData.append("endTime", clips[0].endTime.toString());
        formData.append("action", "cut");
      } else {
        // Multiple videos merge
        clips.forEach((clip, index) => {
          formData.append(`video${index}`, clip.file);
          formData.append(`startTime${index}`, clip.startTime.toString());
          formData.append(`endTime${index}`, clip.endTime.toString());
        });
        formData.append("action", "merge");
        formData.append("clipCount", clips.length.toString());
      }

      const response = await fetch(API_ENDPOINTS.VIDEOS.PROCESS, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to process video");
      }

      const blob = await response.blob();
      const processedFile = new File([blob], "processed-video.mp4", { type: "video/mp4" });
      onEditedVideo(processedFile);
      onClose();
    } catch (error: any) {
      console.error("Error processing video:", error);
      alert(error.message || "Failed to process video");
    } finally {
      setProcessing(false);
    }
  };

  const currentClip = clips[currentClipIndex];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.8)] w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold text-[hsl(40,40%,90%)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              Video Editor
            </h2>
            <button
              onClick={onClose}
              className="text-[hsl(40,35%,85%)] hover:text-[hsl(40,40%,90%)] transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Mode Selection */}
          <div className="flex gap-4 mb-6">
            <Button
              type="button"
              variant={mode === "cut" ? "default" : "outline"}
              onClick={() => setMode("cut")}
              className={mode === "cut" ? "gold-button" : ""}
            >
              <Scissors className="w-4 h-4 mr-2" />
              Cut Video
            </Button>
            <Button
              type="button"
              variant={mode === "merge" ? "default" : "outline"}
              onClick={() => setMode("merge")}
              className={mode === "merge" ? "gold-button" : ""}
            >
              <Merge className="w-4 h-4 mr-2" />
              Merge Videos
            </Button>
          </div>

          {/* Video Preview */}
          {currentClip && (
            <div className="mb-6">
              <div className="relative bg-black rounded-lg overflow-hidden mb-4">
                <video
                  ref={videoRef}
                  src={currentClip.previewUrl}
                  className="w-full max-h-96"
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => setIsPlaying(false)}
                />
              </div>

              {/* Timeline Controls */}
              <div className="space-y-4">
                <div>
                  <Label className="text-[hsl(40,40%,90%)] mb-2 block">
                    Timeline: {formatTime(currentTime)} / {formatTime(currentClip.duration)}
                  </Label>
                  <div className="relative">
                    <input
                      type="range"
                      min="0"
                      max={currentClip.duration}
                      value={currentTime}
                      onChange={(e) => handleSeek(parseFloat(e.target.value))}
                      className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer"
                    />
                    <div
                      className="absolute top-0 h-2 bg-primary rounded-lg"
                      style={{
                        left: `${(currentTime / currentClip.duration) * 100}%`,
                        width: `${((currentClip.endTime - currentClip.startTime) / currentClip.duration) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <Button
                    type="button"
                    onClick={handlePlayPause}
                    variant="outline"
                    className="border-primary text-primary"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                  <Button
                    type="button"
                    onClick={setStartMarker}
                    variant="outline"
                    className="border-primary text-primary"
                  >
                    Set Start
                  </Button>
                  <Button
                    type="button"
                    onClick={setEndMarker}
                    variant="outline"
                    className="border-primary text-primary"
                  >
                    Set End
                  </Button>
                  <div className="ml-auto text-sm text-[hsl(40,35%,85%)]">
                    Start: {formatTime(startTime)} | End: {formatTime(endTime)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Clip List (for merge mode) */}
          {mode === "merge" && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-[hsl(40,40%,90%)]">Video Clips</Label>
                <Button
                  type="button"
                  onClick={addVideoForMerge}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Video
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileAdd}
                  className="hidden"
                />
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {clips.map((clip, index) => (
                  <div
                    key={clip.id}
                    className={`p-3 rounded-lg border cursor-pointer ${
                      index === currentClipIndex
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card/40"
                    }`}
                    onClick={() => setCurrentClipIndex(index)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[hsl(40,40%,90%)]">
                        Clip {index + 1}: {clip.file.name} ({formatTime(clip.duration)})
                      </span>
                      <Button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeClip(clip.id);
                        }}
                        variant="ghost"
                        size="sm"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              type="button"
              onClick={processVideo}
              className="gold-button flex-1"
              disabled={processing || clips.length === 0}
            >
              {processing ? "Processing..." : mode === "cut" ? "Cut Video" : "Merge Videos"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-primary text-primary"
              disabled={processing}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoEditor;
