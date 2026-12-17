"use client";

import { Download, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: InstallPromptEvent;
  }
}

function isInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

function getInstallInstructions() {
  const userAgent = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isIOS) return "In Safari, tap Share, then Add to Home Screen.";
  if (/Android/i.test(userAgent)) {
    return "In Chrome, open the menu and choose Install app or Add to Home screen.";
  }
  return "In Chrome or Edge, open the browser menu and choose Install Training Portal. On iPhone or iPad, use Safari’s Share menu, then Add to Home Screen.";
}

export function PwaInstallButton() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(
    null,
  );
  const [installed, setInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setInstalled(isInstalled());

    const handleInstallPrompt = (event: InstallPromptEvent) => {
      event.preventDefault();
      setInstallEvent(event);
      setShowHelp(false);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (installed) return null;

  async function install() {
    if (!installEvent) {
      setShowHelp(true);
      return;
    }

    setInstalling(true);
    setShowHelp(false);
    const promptEvent = installEvent;
    setInstallEvent(null);

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      else setShowHelp(true);
    } catch {
      setShowHelp(true);
    } finally {
      setInstalling(false);
    }
  }

  return (
    <div className="hero-install-wrap">
      <button
        type="button"
        className="hero-install-button"
        onClick={install}
        disabled={installing}
        aria-expanded={showHelp}
        aria-controls="pwa-install-help"
      >
        <Download aria-hidden="true" className="size-4" />
        {installing ? "Opening installer…" : "Install Training Portal"}
      </button>
      {showHelp ? (
        <p id="pwa-install-help" className="hero-install-help" role="status">
          <Smartphone aria-hidden="true" className="size-4" />
          {getInstallInstructions()}
        </p>
      ) : null}
    </div>
  );
}
