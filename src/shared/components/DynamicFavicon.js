"use client";

import { useEffect } from "react";
import { useClinicSettings } from "@/lib/ClinicSettingsContext";

export default function DynamicFavicon() {
  const { clinicSettings } = useClinicSettings() || {};

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateFavicon = () => {
      try {
        if (clinicSettings?.logo_url) {
          // Remove all existing favicon links
          const existingLinks = document.querySelectorAll(
            "link[rel*='icon'], link[rel='apple-touch-icon']"
          );
          existingLinks.forEach((link) => link.remove());

          // Create new favicon link with cache buster
          const link = document.createElement("link");
          link.rel = "icon";
          link.type = "image/png";
          link.href = `${clinicSettings.logo_url}?t=${Date.now()}`;
          document.head.appendChild(link);

          // Also add shortcut icon
          const shortcutLink = document.createElement("link");
          shortcutLink.rel = "shortcut icon";
          shortcutLink.type = "image/png";
          shortcutLink.href = `${clinicSettings.logo_url}?t=${Date.now()}`;
          document.head.appendChild(shortcutLink);

          // Add apple-touch-icon for mobile
          const appleLink = document.createElement("link");
          appleLink.rel = "apple-touch-icon";
          appleLink.href = `${clinicSettings.logo_url}?t=${Date.now()}`;
          document.head.appendChild(appleLink);

          console.log("[DynamicFavicon] Updated favicon to:", clinicSettings.logo_url);
        }
      } catch (e) {
        console.error("[DynamicFavicon] Error updating favicon:", e);
      }
    };

    // Update immediately
    updateFavicon();

    // Also update after a short delay (to ensure DOM is ready)
    const timer = setTimeout(updateFavicon, 100);

    return () => clearTimeout(timer);
  }, [clinicSettings?.logo_url]);

  return null; // This component doesn't render anything
}
