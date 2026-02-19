import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Scissors, Merge, Play, Pause, Upload, ArrowLeft, X, Plus, 
  SkipBack, SkipForward, RotateCcw, GripVertical, Check, Split
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { API_ENDPOINTS } from "@/config/api";
import DashboardLayout from "@/components/DashboardLayout";

interface VideoSegment {
  id: string;
  startTime: number;
  endTime: number;
}

interface VideoClip {
  id: string;
  file: File;
  duration: number;
  previewUrl: string;
  segments: VideoSegment[]; // Multiple segments for advanced cutting
}

const EditVideo = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"cut" | "merge">("cut");
  const [clips, setClips] = useState<VideoClip[]>([]);
  const [currentClipIndex, setCurrentClipIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [processedVideo, setProcessedVideo] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false);
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem("superAdminToken");
    if (!token) {
      navigate("/super-admin/login");
    }
  }, [navigate]);

  useEffect(() => {
    if (clips.length > 0 && clips[currentClipIndex]) {
      const clip = clips[currentClipIndex];
      if (videoRef.current && clip.segments.length > 0) {
        const firstSegment = clip.segments[0];
        videoRef.current.currentTime = Math.max(firstSegment.startTime, Math.min(firstSegment.endTime, currentTime));
      }
    }
  }, [currentClipIndex, clips]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.src = URL.createObjectURL(file);
      video.onloadedmetadata = () => {
        const duration = video.duration;
        setClips([
          {
            id: "1",
            file: file,
            duration: duration,
            previewUrl: URL.createObjectURL(file),
            segments: [{ id: "1", startTime: 0, endTime: duration }], // Start with full video
          },
        ]);
        setCurrentTime(0);
      };
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && !isDraggingPlayhead) {
      const clip = clips[currentClipIndex];
      if (clip && clip.segments.length > 0) {
        const time = videoRef.current.currentTime;
        // Check if we've gone past the current segment
        const currentSegment = clip.segments.find(
          seg => time >= seg.startTime && time <= seg.endTime
        );
        if (!currentSegment && time > clip.segments[clip.segments.length - 1].endTime) {
          videoRef.current.pause();
          setIsPlaying(false);
          setCurrentTime(clip.segments[clip.segments.length - 1].endTime);
        } else {
          setCurrentTime(time);
        }
      }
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

  const handleSeek = useCallback((time: number) => {
    if (videoRef.current && clips[currentClipIndex]) {
      const clip = clips[currentClipIndex];
      const clampedTime = Math.max(0, Math.min(clip.duration, time));
      videoRef.current.currentTime = clampedTime;
      setCurrentTime(clampedTime);
    }
  }, [clips, currentClipIndex]);

  const skipBackward = () => {
    if (videoRef.current) {
      const newTime = Math.max(0, currentTime - 1);
      handleSeek(newTime);
    }
  };

  const skipForward = () => {
    if (videoRef.current && clips[currentClipIndex]) {
      const clip = clips[currentClipIndex];
      const newTime = Math.min(clip.duration, currentTime + 1);
      handleSeek(newTime);
    }
  };

  // Split video at current time
  const splitAtCurrentTime = () => {
    if (clips[currentClipIndex]) {
      const clip = clips[currentClipIndex];
      const updatedSegments = [...clip.segments];
      
      // Find the segment containing current time
      const segmentIndex = updatedSegments.findIndex(
        seg => currentTime >= seg.startTime && currentTime <= seg.endTime
      );
      
      if (segmentIndex !== -1) {
        const segment = updatedSegments[segmentIndex];
        // Split the segment
        const newSegment: VideoSegment = {
          id: Date.now().toString(),
          startTime: currentTime,
          endTime: segment.endTime,
        };
        updatedSegments[segmentIndex].endTime = currentTime;
        updatedSegments.splice(segmentIndex + 1, 0, newSegment);
        
        const updatedClips = [...clips];
        updatedClips[currentClipIndex].segments = updatedSegments;
        setClips(updatedClips);
      }
    }
  };

  // Remove a segment
  const removeSegment = (segmentId: string) => {
    if (clips[currentClipIndex]) {
      const clip = clips[currentClipIndex];
      const updatedSegments = clip.segments.filter(seg => seg.id !== segmentId);
      
      if (updatedSegments.length > 0) {
        const updatedClips = [...clips];
        updatedClips[currentClipIndex].segments = updatedSegments;
        setClips(updatedClips);
      }
    }
  };

  // Merge adjacent segments
  const mergeSegments = () => {
    if (clips[currentClipIndex]) {
      const clip = clips[currentClipIndex];
      const updatedSegments = [...clip.segments];
      
      // Merge consecutive segments
      for (let i = updatedSegments.length - 1; i > 0; i--) {
        if (updatedSegments[i].startTime === updatedSegments[i - 1].endTime) {
          updatedSegments[i - 1].endTime = updatedSegments[i].endTime;
          updatedSegments.splice(i, 1);
        }
      }
      
      const updatedClips = [...clips];
      updatedClips[currentClipIndex].segments = updatedSegments;
      setClips(updatedClips);
    }
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (timelineRef.current && clips[currentClipIndex]) {
      const rect = timelineRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = x / rect.width;
      const clip = clips[currentClipIndex];
      const time = percentage * clip.duration;
      handleSeek(time);
    }
  };

  const handleMouseDownPlayhead = () => setIsDraggingPlayhead(true);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (timelineRef.current && clips[currentClipIndex] && isDraggingPlayhead) {
        const rect = timelineRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        const clip = clips[currentClipIndex];
        const time = percentage * clip.duration;
        handleSeek(time);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingPlayhead(false);
    };

    if (isDraggingPlayhead) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDraggingPlayhead, clips, currentClipIndex, handleSeek]);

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
          duration: duration,
          previewUrl: URL.createObjectURL(file),
          segments: [{ id: Date.now().toString(), startTime: 0, endTime: duration }],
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
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const processVideo = async () => {
    if (clips.length === 0) {
      setError("Please select at least one video");
      return;
    }

    setProcessing(true);
    setError("");
    try {
      const token = localStorage.getItem("superAdminToken");
      if (!token) {
        throw new Error("Not authenticated");
      }

      const formData = new FormData();
      
      if (mode === "cut") {
        const clip = clips[0];
        // Process all segments - we'll need to merge them or process separately
        // For now, we'll send all segments and let backend handle it
        clip.segments.forEach((segment, index) => {
          formData.append(`segment${index}_start`, segment.startTime.toString());
          formData.append(`segment${index}_end`, segment.endTime.toString());
        });
        formData.append("video", clip.file);
        formData.append("action", "cut");
        formData.append("segmentCount", clip.segments.length.toString());
      } else {
        clips.forEach((clip, clipIndex) => {
          clip.segments.forEach((segment, segIndex) => {
            formData.append(`video${clipIndex}_segment${segIndex}`, clip.file);
            formData.append(`video${clipIndex}_segment${segIndex}_start`, segment.startTime.toString());
            formData.append(`video${clipIndex}_segment${segIndex}_end`, segment.endTime.toString());
          });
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
        // Try to get error message from response
        let errorMessage = "Failed to process video";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (e) {
          // If response is not JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      // Check if response is actually a video file
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("video")) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Server returned an error instead of video");
      }

      const blob = await response.blob();
      if (blob.size === 0) {
        throw new Error("Received empty video file. Please check if FFmpeg is installed on the server.");
      }

      const processedFile = new File([blob], "processed-video.mp4", { type: "video/mp4" });
      setProcessedVideo(processedFile);
    } catch (error: any) {
      console.error("Error processing video:", error);
      setError(error.message || "Failed to process video. Please ensure FFmpeg is installed on the server.");
    } finally {
      setProcessing(false);
    }
  };

  const handleUpload = () => {
    if (processedVideo) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        sessionStorage.setItem("editedVideo", base64);
        sessionStorage.setItem("editedVideoName", processedVideo.name);
        navigate("/super-admin?action=upload");
      };
      reader.readAsDataURL(processedVideo);
    }
  };

  const currentClip = clips[currentClipIndex];
  const totalSelectedDuration = currentClip 
    ? currentClip.segments.reduce((sum, seg) => sum + (seg.endTime - seg.startTime), 0)
    : 0;

  return (
    <DashboardLayout schoolName="Super Admin">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/super-admin")}
              className="text-[hsl(40,40%,90%)] hover:bg-card/40"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-display font-bold text-[hsl(40,40%,90%)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              Video Editor
            </h1>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="flex gap-2">
          <Button
            type="button"
            variant={mode === "cut" ? "default" : "outline"}
            onClick={() => setMode("cut")}
            size="sm"
            className={mode === "cut" ? "gold-button" : ""}
          >
            <Scissors className="w-4 h-4 mr-2" />
            Cut
          </Button>
          <Button
            type="button"
            variant={mode === "merge" ? "default" : "outline"}
            onClick={() => setMode("merge")}
            size="sm"
            className={mode === "merge" ? "gold-button" : ""}
          >
            <Merge className="w-4 h-4 mr-2" />
            Merge
          </Button>
        </div>

        {/* File Selection */}
        {clips.length === 0 && (
          <div className="bg-card/60 backdrop-blur-md rounded-xl p-12 border border-border/30 text-center">
            <div className="mb-6">
              <Scissors className="w-16 h-16 mx-auto text-primary/50 mb-4" />
              <Label className="text-[hsl(40,40%,90%)] text-xl block mb-2">
                Select Video{mode === "merge" ? "s" : ""} to Edit
              </Label>
              <p className="text-[hsl(40,35%,85%)] text-sm">
                Choose a video file to start editing
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={mode === "cut" ? handleFileSelect : handleFileAdd}
              multiple={mode === "merge"}
              className="hidden"
            />
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="gold-button"
              size="lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Choose Video File{mode === "merge" ? "s" : ""}
            </Button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <X className="w-5 h-5 text-red-400 mt-0.5" />
              </div>
              <div className="flex-1">
                <p className="text-red-300 font-semibold mb-1">Processing Error</p>
                <p className="text-red-200 text-sm">{error}</p>
                {error.includes('FFmpeg') && (
                  <div className="mt-3 p-3 bg-red-500/10 rounded border border-red-500/30">
                    <p className="text-red-200 text-xs mb-2">
                      <strong>Solution:</strong> Install FFmpeg on your server:
                    </p>
                    <ul className="text-red-200/80 text-xs list-disc list-inside space-y-1">
                      <li>Windows: Download from https://ffmpeg.org/download.html</li>
                      <li>Linux: <code className="bg-red-500/20 px-1 rounded">sudo apt-get install ffmpeg</code></li>
                      <li>macOS: <code className="bg-red-500/20 px-1 rounded">brew install ffmpeg</code></li>
                    </ul>
                    <p className="text-red-200/80 text-xs mt-2">
                      After installing, restart your backend server.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Video Preview */}
        {currentClip && (
          <div className="bg-card/60 backdrop-blur-md rounded-xl p-4 border border-border/30">
            <div className="relative bg-black rounded-lg overflow-hidden mb-4 aspect-video">
              <video
                ref={videoRef}
                src={currentClip.previewUrl}
                className="w-full h-full object-contain"
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => {
                  setIsPlaying(false);
                  if (currentClip && currentClip.segments.length > 0) {
                    setCurrentTime(currentClip.segments[currentClip.segments.length - 1].endTime);
                  }
                }}
                playsInline
              />
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-20 h-20 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center">
                    <Play className="w-10 h-10 text-white ml-1" />
                  </div>
                </div>
              )}
            </div>

            {/* Enhanced Timeline with Segments */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[hsl(40,40%,90%)] font-medium">
                  {formatTime(currentTime)} / {formatTime(currentClip.duration)}
                </span>
                <div className="flex items-center gap-4 text-[hsl(40,35%,85%)]">
                  <span>Selected: {formatTime(totalSelectedDuration)}</span>
                  <span className="text-primary">Segments: {currentClip.segments.length}</span>
                </div>
              </div>

              {/* Visual Timeline with Segments */}
              <div
                ref={timelineRef}
                className="relative h-24 bg-border/30 rounded-lg overflow-hidden cursor-pointer"
                onClick={handleTimelineClick}
              >
                {/* Timeline Background */}
                <div className="absolute top-0 left-0 right-0 bottom-0 bg-border/20" />
                
                {/* Render all segments */}
                {currentClip.segments.map((segment, index) => {
                  const segmentStartPercent = (segment.startTime / currentClip.duration) * 100;
                  const segmentWidthPercent = ((segment.endTime - segment.startTime) / currentClip.duration) * 100;
                  const isSelected = selectedSegmentIndex === index;
                  
                  return (
                    <div
                      key={segment.id}
                      className={`absolute top-0 bottom-0 border-y-2 ${
                        isSelected 
                          ? "bg-primary/40 border-primary" 
                          : "bg-primary/20 border-primary/50"
                      } cursor-pointer hover:bg-primary/30 transition-colors`}
                      style={{
                        left: `${segmentStartPercent}%`,
                        width: `${segmentWidthPercent}%`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSegmentIndex(index);
                        handleSeek(segment.startTime);
                      }}
                    >
                      {/* Segment Label */}
                      <div className="absolute top-1 left-1 text-xs text-white font-semibold bg-black/50 px-1 rounded">
                        {index + 1}
                      </div>
                      {/* Segment Time */}
                      <div className="absolute bottom-1 left-1 text-xs text-white/80 bg-black/50 px-1 rounded">
                        {formatTime(segment.startTime)} - {formatTime(segment.endTime)}
                      </div>
                    </div>
                  );
                })}

                {/* Playhead */}
                <div
                  className="absolute top-0 bottom-0 w-1 bg-white rounded-full z-20 shadow-lg pointer-events-none"
                  style={{ left: `${(currentTime / currentClip.duration) * 100}%` }}
                />
                <div
                  className="absolute top-0 w-0 h-0 border-l-4 border-r-4 border-t-8 border-transparent border-t-white z-20 pointer-events-none"
                  style={{ 
                    left: `${(currentTime / currentClip.duration) * 100}%`,
                    transform: 'translateX(-50%)',
                    marginLeft: '-2px'
                  }}
                />
              </div>

              {/* Editing Controls */}
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <Button
                  type="button"
                  onClick={splitAtCurrentTime}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-primary/10"
                  title="Split at current position"
                >
                  <Split className="w-4 h-4 mr-2" />
                  Split
                </Button>
                {selectedSegmentIndex !== null && (
                  <Button
                    type="button"
                    onClick={() => {
                      if (selectedSegmentIndex !== null) {
                        removeSegment(currentClip.segments[selectedSegmentIndex].id);
                        setSelectedSegmentIndex(null);
                      }
                    }}
                    variant="outline"
                    size="sm"
                    className="border-red-500 text-red-400 hover:bg-red-500/10"
                    title="Remove selected segment"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                )}
                <Button
                  type="button"
                  onClick={mergeSegments}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-primary/10"
                  title="Merge adjacent segments"
                >
                  <Merge className="w-4 h-4 mr-2" />
                  Merge Adjacent
                </Button>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center justify-center gap-3">
                <Button
                  type="button"
                  onClick={skipBackward}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-primary/10"
                >
                  <SkipBack className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  onClick={handlePlayPause}
                  variant="default"
                  size="lg"
                  className="gold-button w-16 h-16 rounded-full"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                </Button>
                <Button
                  type="button"
                  onClick={skipForward}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-primary/10"
                >
                  <SkipForward className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Segments List */}
        {currentClip && currentClip.segments.length > 0 && (
          <div className="bg-card/60 backdrop-blur-md rounded-xl p-4 border border-border/30">
            <Label className="text-[hsl(40,40%,90%)] text-lg font-semibold mb-3 block">
              Video Segments ({currentClip.segments.length})
            </Label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {currentClip.segments.map((segment, index) => (
                <div
                  key={segment.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedSegmentIndex === index
                      ? "border-primary bg-primary/20 shadow-lg"
                      : "border-border bg-card/40 hover:border-primary/50"
                  }`}
                  onClick={() => {
                    setSelectedSegmentIndex(index);
                    handleSeek(segment.startTime);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-[hsl(40,40%,90%)]">
                          Segment {index + 1}
                        </span>
                        <span className="text-xs text-primary">
                          {formatTime(segment.endTime - segment.startTime)}
                        </span>
                      </div>
                      <p className="text-xs text-[hsl(40,35%,85%)]">
                        {formatTime(segment.startTime)} → {formatTime(segment.endTime)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSegment(segment.id);
                        if (selectedSegmentIndex === index) {
                          setSelectedSegmentIndex(null);
                        }
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Clip List (for merge mode) */}
        {mode === "merge" && clips.length > 0 && (
          <div className="bg-card/60 backdrop-blur-md rounded-xl p-4 border border-border/30">
            <div className="flex items-center justify-between mb-4">
              <Label className="text-[hsl(40,40%,90%)] text-lg font-semibold">
                Video Clips ({clips.length})
              </Label>
              <Button
                type="button"
                onClick={addVideoForMerge}
                variant="outline"
                size="sm"
                className="border-primary text-primary hover:bg-primary/10"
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
              {clips.map((clip, index) => (
                <div
                  key={clip.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    index === currentClipIndex
                      ? "border-primary bg-primary/20 shadow-lg"
                      : "border-border bg-card/40 hover:border-primary/50"
                  }`}
                  onClick={() => setCurrentClipIndex(index)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {index === currentClipIndex && (
                          <Check className="w-4 h-4 text-primary flex-shrink-0" />
                        )}
                        <span className="text-sm font-medium text-[hsl(40,40%,90%)] truncate">
                          Clip {index + 1}
                        </span>
                      </div>
                      <p className="text-xs text-[hsl(40,35%,85%)] truncate">{clip.file.name}</p>
                      <p className="text-xs text-primary mt-1">
                        {clip.segments.length} segment{clip.segments.length > 1 ? 's' : ''}
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeClip(clip.id);
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Processed Video Success */}
        {processedVideo && (
          <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                <Check className="w-6 h-6 text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-green-300 font-semibold mb-2">
                  Video processed successfully!
                </p>
                <p className="text-sm text-green-200 mb-4">
                  File: {processedVideo.name} ({(processedVideo.size / 1024 / 1024).toFixed(2)} MB)
                </p>
                <Button
                  onClick={handleUpload}
                  className="gold-button"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Processed Video
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {clips.length > 0 && !processedVideo && (
          <div className="flex gap-4">
            <Button
              type="button"
              onClick={processVideo}
              className="gold-button flex-1 text-lg py-6"
              disabled={processing}
            >
              {processing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  {mode === "cut" ? "Apply Cuts" : "Merge Videos"}
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/super-admin")}
              className="flex-1 border-primary text-primary hover:bg-primary/10 py-6"
              disabled={processing}
            >
              Cancel
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default EditVideo;
