"use client";

import React, { useEffect } from "react";
import { CheckCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  isOpen: boolean;
  onClose: () => void;
  type?: "success" | "error";
}

const Toast: React.FC<ToastProps> = ({
  message,
  isOpen,
  onClose,
  type = "success",
}) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed left-4 right-4 top-4 z-[200] animate-in slide-in-from-right-10 fade-in duration-500 sm:left-auto sm:right-6 sm:top-6 sm:w-full sm:max-w-sm">
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-lift w-full max-w-sm">
        <div
          className={`p-2 rounded-full ${type === "success" ? "bg-accent-soft" : "bg-red-50"}`}
        >
          {type === "success" ? (
            <CheckCircle className="w-6 h-6 text-accent" />
          ) : (
            <CheckCircle className="w-6 h-6 text-red-500 rotate-45" />
          )}
        </div>

        <div className="flex-1">
          <p className="text-foreground text-sm font-semibold">
            {type === "success" ? "Success" : "Error"}
          </p>
          <p className="text-muted text-xs">{message}</p>
        </div>

        <button
          onClick={onClose}
          aria-label="Dismiss notification"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
