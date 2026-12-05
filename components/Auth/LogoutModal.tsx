"use client";

import React from "react";
import { LogOut } from "lucide-react";

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const LogoutModal: React.FC<LogoutModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-foreground/40"
      onClick={onClose}
    >
      <div
        className="relative bg-surface border border-border rounded-2xl p-7 max-w-sm w-full shadow-lift flex flex-col gap-5 animate-in zoom-in-95 fade-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center">
          <LogOut size={20} className="text-red-600" />
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="text-xl font-bold text-foreground tracking-tight">
            Sign out?
          </h2>
          <p className="text-muted text-sm leading-relaxed">
            You&apos;ll need to sign in again to access your account and
            projects.
          </p>
        </div>

        <div className="flex gap-2.5 mt-1">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-surface-muted hover:bg-border/60 border border-border text-muted-strong hover:text-foreground text-sm font-semibold rounded-xl transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.97] shadow-soft"
          >
            Yes, sign out
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutModal;
