"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
};

type NavigatorWithStandalone = Navigator & {
  standalone?: boolean;
};

export default function AdminInstallExperience() {
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isAndroidChrome, setIsAndroidChrome] = useState(false);
  const [installError, setInstallError] = useState("");

  useEffect(() => {
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const updateInstalledState = () => {
      setIsInstalled(
        displayMode.matches ||
          (navigator as NavigatorWithStandalone).standalone === true,
      );
    };

    const userAgent = navigator.userAgent;
    setIsAndroidChrome(
      /Android/i.test(userAgent) &&
        /Chrome\/\d+/i.test(userAgent) &&
        !/(EdgA|OPR|SamsungBrowser|Firefox)/i.test(userAgent),
    );
    updateInstalledState();
    displayMode.addEventListener("change", updateInstalledState);

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register("/admin/sw.js", { scope: "/admin/" })
        .then((registration) => {
          const expectedScope = new URL("/admin/", window.location.origin).href;

          if (registration.scope !== expectedScope) {
            throw new Error("The admin service worker has an unexpected scope.");
          }
        })
        .catch((error: unknown) => {
          console.error(
            "[Admin PWA] Service worker registration failed:",
            error instanceof Error ? error.message : "Unknown error",
          );
        });
    }

    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const markInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    window.addEventListener("appinstalled", markInstalled);

    return () => {
      displayMode.removeEventListener("change", updateInstalledState);
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
      window.removeEventListener("appinstalled", markInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) {
      return;
    }

    setInstallError("");

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;

      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
    } catch {
      setInstallError(
        "The install prompt could not be opened. Use Chrome's menu to install the app.",
      );
    } finally {
      setInstallPrompt(null);
    }
  }

  if (isInstalled) {
    return (
      <span
        role="status"
        className="inline-flex min-h-11 items-center rounded-md bg-[#eff6ff] px-3 text-sm font-semibold text-[#1d4ed8]"
      >
        App installed
      </span>
    );
  }

  if (installPrompt) {
    return (
      <div className="flex flex-col items-start">
        <button
          type="button"
          onClick={installApp}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#0057FF] px-4 text-sm font-semibold text-white hover:bg-[#0047d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF]"
        >
          Install inbox
        </button>
        {installError ? (
          <p role="alert" className="mt-1 max-w-xs text-xs text-[#b91c1c]">
            {installError}
          </p>
        ) : null}
      </div>
    );
  }

  if (isAndroidChrome) {
    return (
      <details className="max-w-xs text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center rounded-md px-2 font-semibold text-[#0057FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF]">
          Install help
        </summary>
        <p className="mt-1 rounded-md border border-[#bfdbfe] bg-[#eff6ff] p-3 text-xs leading-5 text-[#1e3a8a]">
          In Chrome, open the ⋮ menu and choose <strong>Install app</strong> or{" "}
          <strong>Add to Home screen</strong>. If neither option appears,
          refresh this page and try again.
        </p>
      </details>
    );
  }

  return null;
}
