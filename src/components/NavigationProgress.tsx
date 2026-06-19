"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function NavigationProgress() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setLoading(true);
    setProgress(20);

    const step1 = setTimeout(() => setProgress(55), 120);
    const step2 = setTimeout(() => setProgress(85), 280);
    const done = setTimeout(() => {
      setProgress(100);
      setTimeout(() => setLoading(false), 200);
    }, 420);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(done);
    };
  }, [pathname]);

  if (!loading) return null;

  return (
    <div
      className="nav-progress"
      style={{ width: `${progress}%` }}
      aria-hidden="true"
    />
  );
}
