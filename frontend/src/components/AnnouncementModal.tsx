'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface AnnouncementModalProps {
  settings: any;
}

export default function AnnouncementModal({ settings }: AnnouncementModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const isAnnouncementActive = settings?.announcement_active === '1' || settings?.announcement_active === true || settings?.announcement_active === 'true';
    
    if (isAnnouncementActive) {
      const lastSeenStr = localStorage.getItem('announcement_last_seen');
      let shouldShow = true;
      
      if (lastSeenStr) {
        const lastSeen = parseInt(lastSeenStr, 10);
        const now = Date.now();
        // 5 menit = 5 * 60 * 1000 = 300000 ms
        if (now - lastSeen < 300000) {
          shouldShow = false;
        }
      }

      if (shouldShow) {
        setIsOpen(true);
        // Optional: lock body scroll when modal is open
        document.body.style.overflow = 'hidden';
      }
    }
  }, [settings]);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('announcement_last_seen', Date.now().toString());
    document.body.style.overflow = '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] backdrop-blur-sm bg-black/60 flex items-center justify-center p-4">
      <div className="bg-dark-card border border-gray-800 rounded-2xl max-w-lg w-full shadow-2xl relative overflow-hidden animate-fade-in-up flex flex-col max-h-[90vh]">
        
        {/* Header Ribbon */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-600 z-10"></div>
        
        {/* Close Button */}
        <button 
          onClick={handleClose}
          className="absolute top-3 right-3 z-10 bg-black/40 hover:bg-black/80 text-gray-400 hover:text-white rounded-full p-2 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="overflow-y-auto overflow-x-hidden p-6 md:p-8 flex-grow">
          {settings?.announcement_image && (
            <div className="mb-6 relative w-full h-48 md:h-64 rounded-xl overflow-hidden">
              <Image 
                src={settings.announcement_image} 
                alt="Announcement" 
                fill 
                className="object-cover"
              />
            </div>
          )}
          
          {settings?.announcement_title && (
            <h2 className="text-2xl font-bold mb-4 text-center">{settings.announcement_title}</h2>
          )}
          
          {settings?.announcement_content && (
            <div 
              className="prose prose-invert prose-sm md:prose-base max-w-none prose-a:text-primary hover:prose-a:text-primary/80"
              dangerouslySetInnerHTML={{ __html: settings.announcement_content }}
            />
          )}
        </div>
        
        {/* Footer Action */}
        <div className="p-4 md:p-6 border-t border-gray-800 bg-dark-bg/50">
          <button 
            onClick={handleClose}
            className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-xl transition-colors shadow-lg shadow-primary/25"
          >
            Mengerti & Tutup
          </button>
        </div>

      </div>
    </div>
  );
}
