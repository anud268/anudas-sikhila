import { useEffect, useState } from "react";

export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

export function useCountdown(targetIso: string): CountdownParts {
  const target = new Date(targetIso).getTime();
  const [remaining, setRemaining] = useState(() => Math.max(0, target - Date.now()));

  useEffect(() => {
    setRemaining(Math.max(0, target - Date.now()));
    const id = window.setInterval(
      () => setRemaining(Math.max(0, target - Date.now())),
      1000
    );
    return () => window.clearInterval(id);
  }, [target]);

  return {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor(remaining / 3_600_000) % 24,
    minutes: Math.floor(remaining / 60_000) % 60,
    seconds: Math.floor(remaining / 1000) % 60,
    done: remaining === 0,
  };
}
