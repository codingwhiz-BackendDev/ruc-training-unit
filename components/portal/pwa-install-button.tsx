"use client";

import { Download, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type InstallHelp = { title: string; instructions: string };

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

function getInstallHelp(): InstallHelp {
  const userAgent = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(userAgent);
  const isAndroid = /Android/.test(userAgent);

  if (isIOS) {
    return {
      title: "Add to your Home Screen",
      instructions:
        "In Safari, tap Share, then Add to Home Screen. Other iPhone browsers do not support installing this app.",
    };
  }
  if (isAndroid) {
    return {
      title: "Install from your browser",
      instructions:
        "Open the browser menu and choose Install app or Add to Home screen.",
    };
  }
  return {
    title: "Install from your browser",
    instructions:
      "Use the install icon in the address bar or open the browser menu and choose Install app.",
  };
}

export function PwaInstallButton() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(
    null,
  );
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState<InstallHelp | null>(null);
  const [status, setStatus] = useState("");
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    setInstalled(isInstalled());

    const handleInstallPrompt = (event: InstallPromptEvent) => {
      event.preventDefault();
      setInstallEvent(event);
      setHelp(null);
      setStatus("");
    };
    const handleInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
      setHelp(null);
      setStatus("Training Portal installed.");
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
      setHelp(getInstallHelp());
      setStatus("");
      return;
    }

    setIsInstalling(true);
    setHelp(null);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      setInstallEvent(null);
      setStatus(
        choice.outcome === "accepted"
          ? "Training Portal installed."
          : "Installation was cancelled. You can try again from your browser menu.",
      );
      if (choice.outcome === "accepted") setInstalled(true);
    } catch {
      setInstallEvent(null);
      setHelp(getInstallHelp());
    } finally {
      setIsInstalling(false);
    }
  }

  return (
    <div className="hero-install-wrap" aria-live="polite">
      <button
        type="button"
        className="hero-install-button"
        onClick={install}
        disabled={isInstalling}
      >
        <Download aria-hidden="true" className="size-4" />
        {isInstalling ? "Installing…" : "Install Training Portal"}
      </button>
      {help ? (
        <p className="hero-install-help">
          <Smartphone aria-hidden="true" className="size-4 shrink-0" />
          <span>
            <strong>{help.title}.</strong> {help.instructions}
          </span>
        </p>
      ) : null}
      {status ? <p className="hero-install-help">{status}</p> : null}
    </div>
  );
}
