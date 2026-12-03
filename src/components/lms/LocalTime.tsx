"use client";

import { useEffect, useState } from "react";

interface LocalTimeProps {
  iso: string;
  /** Server-formatted label in the student's time zone (rendered as-is to avoid hydration drift). */
  label: string;
  /** The time zone the label is expressed in. */
  timeZone: string;
  className?: string;
}

/**
 * Shows a session time as formatted on the server, then, after mount, adds
 * the equivalent on this device when the device's time zone differs.
 */
export function LocalTime({ iso, label, timeZone, className }: LocalTimeProps) {
  const [device, setDevice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (deviceZone && deviceZone !== timeZone) {
        setDevice(
          new Intl.DateTimeFormat("en-GB", {
            weekday: "short",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZoneName: "short",
          }).format(new Date(iso)),
        );
      }
    } catch {
      setDevice(null);
    }
  }, [iso, timeZone]);

  return (
    <span className={className}>
      <time dateTime={iso}>{label}</time>
      {device && <span className="block text-[0.8em] opacity-70">On this device: {device}</span>}
    </span>
  );
}
