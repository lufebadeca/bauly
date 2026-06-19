"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  endDate: string;
  className?: string;
  /** Compact "MM:SS" / "HH:MM" form for use inside small badges. */
  compact?: boolean;
}

function diffParts(endMs: number) {
  const now = Date.now();
  const diff = Math.max(0, endMs - now);

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { diff, days, hours, minutes, seconds };
}

const pad = (n: number) => n.toString().padStart(2, "0");

export function Countdown({ endDate, className, compact }: CountdownProps) {
  const endMs = new Date(endDate).getTime();
  const [parts, setParts] = useState(() => diffParts(endMs));

  useEffect(() => {
    const id = setInterval(() => setParts(diffParts(endMs)), 1000);
    return () => clearInterval(id);
  }, [endMs]);

  if (parts.diff <= 0) {
    return <span className={className}>Finalizada</span>;
  }

  const { days, hours, minutes, seconds } = parts;

  if (compact) {
    if (days > 0) return <span className={className}>{days}d {pad(hours)}h</span>;
    if (hours > 0) return <span className={className}>{pad(hours)}:{pad(minutes)}</span>;
    return <span className={className}>{pad(minutes)}:{pad(seconds)}</span>;
  }

  if (days > 0) {
    return (
      <span className={className}>
        {days}d {pad(hours)}:{pad(minutes)}:{pad(seconds)}
      </span>
    );
  }
  return (
    <span className={className}>
      {pad(hours)}:{pad(minutes)}:{pad(seconds)}
    </span>
  );
}
