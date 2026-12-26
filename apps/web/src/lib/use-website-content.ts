"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_WEBSITE_CONTENT,
  type WebsiteContentConfig,
} from "@brightnest/shared/website-content";

export function useWebsiteContent() {
  const [content, setContent] = useState<WebsiteContentConfig>(
    DEFAULT_WEBSITE_CONTENT
  );

  useEffect(() => {
    let active = true;
    fetch("/api/website-content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setContent(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return content;
}
