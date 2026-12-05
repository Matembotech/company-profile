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
    <div className="fixed top-6 right-6 z-[200] animate-in slide-in-from-right-10 fade-in duration-500">
      <div className="bg-surface border border-border rounded-2xl p-4 shadow-lift flex items-center gap-4 min-w-[300px]">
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
          className="p-1 hover:bg-surface-muted rounded-lg transition-colors text-muted hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
