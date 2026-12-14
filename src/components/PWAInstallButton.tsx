import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--studio-text)] transition-colors hover:border-[var(--studio-accent)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--studio-accent)]"
      >
        <Download className="h-3.5 w-3.5 text-[var(--studio-accent)]" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--studio-text)] transition-colors hover:border-[var(--studio-accent)] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-[var(--studio-accent)]" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <div className="w-full max-w-sm rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5">
              <h3
                id="ios-install-title"
                className="text-base font-semibold text-[var(--studio-text)]"
              >
                Install LIGHTBOX on iPhone or iPad
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--studio-muted)]">
                1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-md bg-[var(--studio-accent)] px-4 py-2 text-sm font-medium text-[var(--studio-accent-contrast)]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--studio-warning)] whitespace-nowrap"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Ready</span>
    </div>
  );
};
