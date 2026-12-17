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
  const isIOS =
    /iPad|iPhone|iPod/.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isIOS) {
    return {
      title: "Add to your Home Screen",
      instructions: "In Safari, tap Share, then Add to Home Screen.",
    };
  }
  if (/Android/i.test(userAgent)) {
    return {
      title: "Install from your browser",
      instructions:
        "In Chrome, open the menu and choose Install app or Add to Home screen.",
    };
  }
  return {
    title: "Install from your browser",
    instructions:
      "In Chrome or Edge, open the browser menu and choose Install Training Portal.",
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
      setStatus("");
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

    const promptEvent = installEvent;
    setInstallEvent(null);
    setIsInstalling(true);
    setHelp(null);
    setStatus("");

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      } else {
        setHelp(getInstallHelp());
        setStatus(
          "Installation was cancelled. You can try again from your browser menu.",
        );
      }
    } catch {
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
        aria-expanded={help !== null}
        aria-controls="pwa-install-help"
      >
        <Download aria-hidden="true" className="size-4" />
        {isInstalling ? "Opening installer…" : "Install Training Portal"}
      </button>
      {help ? (
        <p id="pwa-install-help" className="hero-install-help" role="status">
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
