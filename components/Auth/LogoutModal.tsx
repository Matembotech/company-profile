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
            className="min-h-11 flex-1 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm font-semibold text-muted-strong transition-all duration-200 hover:bg-border/60 hover:text-foreground"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="min-h-11 flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:bg-red-700 active:scale-[0.97]"
          >
            Yes, sign out
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutModal;
