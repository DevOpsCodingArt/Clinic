"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { db } from "./supabase";

const ClinicSettingsContext = createContext({});

export function ClinicSettingsProvider({ children }) {
  const [clinicSettings, setClinicSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const arr = await db.settings.getByCategory("clinic");
      const parsed = (arr || []).reduce((acc, s) => {
        let v = s.setting_value;
        if (s.setting_type === "boolean") v = v === "true" || v === true;
        if (s.setting_type === "number") v = parseFloat(v);
        if (s.setting_type === "json") {
          try {
            v = JSON.parse(v);
          } catch (e) {}
        }
        acc[s.setting_key] = v;
        return acc;
      }, {});

      const cs = {
        clinic_name: parsed.clinic_name || "",
        address: parsed.address || "",
        phone: parsed.phone || "",
        email: parsed.email || "",
        registration_number: parsed.registration_number || "",
        logo_url: parsed.logo_url || "",
        ...parsed,
      };

      setClinicSettings(cs);
    } catch (err) {
      console.error("Failed to load clinic settings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <ClinicSettingsContext.Provider
      value={{ clinicSettings, loading, reload: load }}
    >
      {children}
    </ClinicSettingsContext.Provider>
  );
}

export const useClinicSettings = () => useContext(ClinicSettingsContext);

export default ClinicSettingsContext;
