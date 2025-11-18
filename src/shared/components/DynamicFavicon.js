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
          const href = `${clinicSettings.logo_url}?t=${Date.now()}`;

          const upsertLink = (id, attrs) => {
            let el = document.head.querySelector(`link#${id}`);
            if (!el) {
              el = document.createElement("link");
              el.id = id;
              document.head.appendChild(el);
            }
            Object.entries(attrs).forEach(([k, v]) => {
              if (v == null) return;
              el.setAttribute(k, v);
            });
          };

          // Only manage our own favicon links; do not remove React-managed ones
          upsertLink("dynamic-favicon", {
            rel: "icon",
            type: "image/png",
            href,
          });
          upsertLink("dynamic-shortcut-icon", {
            rel: "shortcut icon",
            type: "image/png",
            href,
          });
          upsertLink("dynamic-apple-touch-icon", {
            rel: "apple-touch-icon",
            href,
          });

          console.log(
            "[DynamicFavicon] Updated favicon to:",
            clinicSettings.logo_url
          );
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
