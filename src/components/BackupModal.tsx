import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Smartphone, Upload, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: true } | { ok: false; error: string };
  resetToDemo: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  open,
  onClose,
  exportJson,
  importJson,
  resetToDemo,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleDownload = () => {
    const data = exportJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `petalnote-backup-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ kind: 'ok', text: 'Backup downloaded. Keep it handy to move entries between desktop and Android.' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importJson(String(reader.result ?? ''));
      if (result.ok) {
        setFeedback({ kind: 'ok', text: 'Backup restored successfully.' });
      } else {
        setFeedback({ kind: 'err', text: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242422]/40 backdrop-blur-xs p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="backup-modal-title"
        className="w-full max-w-md rounded-2xl bg-white border border-[#DEDCD4] p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="backup-modal-title" className="font-display text-xl font-semibold text-[#242422]">
              Backup &amp; App Setup
            </h2>
            <p className="mt-1 text-xs text-[#66645D]">
              Your journal is stored privately on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup dialog"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Install section */}
          <div className="rounded-xl bg-[#F7F6F2] p-4 border border-[#E6E3DB]">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#242422]">
              <Smartphone className="w-4 h-4 text-[#3F6A58]" />
              <span>Desktop &amp; Android App</span>
            </div>
            <p className="mt-1.5 text-xs text-[#66645D] leading-relaxed">
              {isInstalled
                ? 'PetalNote is installed and ready for offline use on this device.'
                : isIOS
                  ? 'In Safari, tap Share and choose "Add to Home Screen" for full-screen app access.'
                  : 'Install PetalNote directly to your Android home screen or desktop dock for fast offline journaling.'}
            </p>
            {isInstallable && (
              <button
                type="button"
                onClick={async () => {
                  await install();
                }}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#3F6A58] px-4 py-2 text-xs font-medium text-white hover:bg-[#2F5244] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install PetalNote Now</span>
              </button>
            )}
          </div>

          {/* Export / Import */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#3F6A58] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2F5244] cursor-pointer min-h-[44px]"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#DEDCD4] bg-white px-4 py-2.5 text-sm font-medium text-[#242422] hover:bg-[#F7F6F2] cursor-pointer min-h-[44px]"
            >
              <Upload className="w-4 h-4" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {feedback && (
            <p
              className={`rounded-lg px-3 py-2 text-xs font-medium ${
                feedback.kind === 'ok'
                  ? 'bg-[#E8F0EC] text-[#284639]'
                  : 'bg-[#FBECEF] text-[#7A3842]'
              }`}
            >
              {feedback.text}
            </p>
          )}

          {/* Reset demo */}
          <div className="pt-3 border-t border-[#ECEAE4] flex items-center justify-between gap-3">
            {confirmReset ? (
              <>
                <span className="text-xs text-[#7A3842]">Replace all data with sample pages?</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetToDemo();
                      setConfirmReset(false);
                      setFeedback({ kind: 'ok', text: 'Sample journal pages restored.' });
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#C96F7B] text-white hover:bg-[#B25C68] cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66645D] hover:text-[#242422] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore sample pages</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
