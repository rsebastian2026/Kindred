import React from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';

interface GmailAuthControlProps {
  isSignedIn: boolean;
  authReady: boolean;
  isBusy: boolean;
  syncing?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  variant?: 'header' | 'sidebar';
}

const GoogleGIcon: React.FC = () => (
  <svg
    className="w-4 h-4 shrink-0"
    viewBox="0 0 48 48"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

export const GmailAuthControl: React.FC<GmailAuthControlProps> = ({
  isSignedIn,
  authReady,
  isBusy,
  syncing = false,
  onSignIn,
  onSignOut,
  variant = 'sidebar',
}) => {
  if (!authReady) {
    return (
      <div className="h-9 rounded-lg bg-slate-100 animate-pulse" aria-hidden="true" />
    );
  }

  if (variant === 'header') {
    if (isSignedIn) {
      return (
        <button
          type="button"
          onClick={onSignOut}
          disabled={isBusy}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-500" />
          <span>{isBusy ? 'Logging out...' : 'Log Out'}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={onSignIn}
        disabled={isBusy}
        className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
      >
        <GoogleGIcon />
        <span>{isBusy ? 'Connecting...' : 'Log in with Gmail'}</span>
      </button>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
      <div className="flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900">
            {isSignedIn
              ? syncing
                ? 'Syncing Cloud Backend...'
                : 'Cloud Backend Active'
              : 'Local Mode (Not Synced)'}
          </div>
          <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
            {isSignedIn
              ? 'Your schedule & moments sync privately in Firebase. Zero personal profile data stored.'
              : 'Log in with Gmail to sync your schedule & moments to Firebase without storing PII.'}
          </p>
        </div>
      </div>

      {isSignedIn ? (
        <button
          type="button"
          onClick={onSignOut}
          disabled={isBusy}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isBusy ? 'Logging out...' : 'Log Out'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onSignIn}
          disabled={isBusy}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
        >
          <GoogleGIcon />
          <span>{isBusy ? 'Signing in...' : 'Log in with Gmail'}</span>
        </button>
      )}
    </div>
  );
};
