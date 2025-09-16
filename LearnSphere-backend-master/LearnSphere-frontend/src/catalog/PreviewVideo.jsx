import React, { useState, useEffect, useRef } from "react";
import { FaPlay, FaPause, FaVolumeUp, FaVolumeMute } from "react-icons/fa";
import { BsFillPlayFill } from "react-icons/bs";
import { IoClose } from "react-icons/io5";

const ThumbnailImage = ({ thumbnailUrl, thumbnailError, onError }) => {
  const placeholder =
    "https://placehold.co/640x360/333/fff?text=Course+Preview";

  return (
    <img
      src={thumbnailError ? placeholder : thumbnailUrl}
      alt="Video thumbnail"
      className="w-full h-full object-cover filter contrast-[1.05] saturate-[1.1]"
      loading="eager"
      onError={() => {
        onError();
      }}
    />
  );
};

const VideoModal = ({ videoUrl, videoId, onClose }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-black rounded-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => {
        
            onClose();
          }}
          className="absolute top-2 right-3 text-white text-3xl hover:text-gray-400 transition z-[1000]"
          aria-label="Close video"
        >
          <IoClose />
        </button>

        {videoUrl ? (
          <>
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full aspect-video bg-black"
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={() => setIsPlaying(false)}
              controls={false}
              autoPlay
            />

            <div className="flex items-center justify-between px-4 py-2 bg-black bg-opacity-80 text-white">
              <button onClick={handlePlayPause} className="text-xl">
                {isPlaying ? <FaPause /> : <FaPlay />}
              </button>
              <button onClick={handleMute} className="text-xl">
                {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
              </button>
              <span className="text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </>
        ) : (
          <div className="aspect-video border-2 border-white rounded-lg overflow-hidden">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
              title="Course Preview"
              allow="autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              loading="lazy"
              allowFullScreen
            />
          </div>
        )}
      </div>
    </div>
  );
};

const PreviewVideo = ({ videoId, videoUrl, thumbnailUrl }) => {
  const [showModal, setShowModal] = useState(false);
  const [thumbnailError, setThumbnailError] = useState(false);

  return (
    <div className="w-full max-w-md mx-auto mt-20 px-4 sm:px-0">
      <div
        onClick={() => setShowModal(true)}
        className="relative aspect-video cursor-pointer group rounded-lg overflow-hidden border-2 border-white shadow-lg transition-all hover:shadow-xl"
      >
        <ThumbnailImage
          thumbnailUrl={thumbnailUrl}
          thumbnailError={thumbnailError}
          onError={() => setThumbnailError(true)}
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 group-hover:bg-black/40 transition-all hover:scale-105">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-full flex items-center justify-center shadow-md">
            <BsFillPlayFill className="text-black text-3xl ml-1" />
          </div>
        </div>
      </div>

      {showModal && (videoUrl || videoId) && (
        <VideoModal
          videoUrl={videoUrl}
          videoId={videoId}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default PreviewVideo;
