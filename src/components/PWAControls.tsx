import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ onOpenBackup?: () => void; compact?: boolean }> = ({
  onOpenBackup,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    if (isIOS) {
      setShowGuide(true);
      return;
    }
    if (onOpenBackup) {
      onOpenBackup();
    } else {
      setShowGuide(true);
    }
  };

  if (isInstalled && !onOpenBackup) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#FCF7EC]/14 border border-[#FCF7EC]/30 text-[#FCF7EC] font-medium transition-colors hover:bg-[#FCF7EC]/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCF7EC] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs min-h-[36px]' : 'px-3.5 py-2 text-xs'
        }`}
        aria-label={isInstallable ? 'Install PetalNote App' : 'Backup and App'}
      >
        {isInstallable ? <Download className="w-4 h-4 shrink-0" /> : <Smartphone className="w-4 h-4 shrink-0" />}
        <span>{isInstallable ? 'Install App' : compact ? 'App' : 'Backup & App'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242422]/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#DEDCD4] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-lg font-semibold text-[#242422]">
                {isIOS ? 'Add to Home Screen' : 'Install on Android or Desktop'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-lg text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#66645D] leading-relaxed">
              {isIOS ? (
                <>
                  1. Tap <strong>Share</strong> in Safari&apos;s toolbar.
                  <br />
                  2. Scroll down and tap <strong>Add to Home Screen</strong> to launch PetalNote like an app.
                </>
              ) : (
                <>
                  Open this page in <strong>Chrome on Android</strong> or desktop, open the browser menu, and tap{' '}
                  <strong>Install app</strong> or <strong>Add to Home screen</strong> for offline use.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#3F6A58] py-2.5 text-sm font-medium text-white hover:bg-[#2F5244] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-lg bg-[#242422] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E9C36B]" />
      <span>Offline mode — changes are saved on this device.</span>
    </div>
  );
};
