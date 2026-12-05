import React from 'react';
import { X } from 'lucide-react';

interface VideoPlayerModalProps {
  videoUrl: string | null;
  title: string;
  onClose: () => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({ videoUrl, title, onClose }) => {
  if (!videoUrl) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#121214] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <h3 className="font-serif text-base font-semibold text-[#F6E299]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="rounded-full p-1.5 text-[#C8BEA9] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="bg-black">
          <video
            src={videoUrl}
            controls
            autoPlay
            playsInline
            className="max-h-[75vh] w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
};
