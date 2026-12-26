"use client";

import { useEffect } from "react";
import { getPublicAnalytics } from "@brightnest/shared/firebase-client";

export function AnalyticsProvider() {
  useEffect(() => {
    void getPublicAnalytics();
  }, []);

  return null;
}
