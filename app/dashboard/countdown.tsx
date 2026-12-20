"use client";
import { useEffect, useState } from "react";
export default function Countdown({ date }: { date: string }) {
  const [remaining, set] = useState<number>();
  useEffect(() => {
    const update = () => set(Math.max(0, Date.parse(date) - Date.now()));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [date]);
  return (
    <div className="clock">
      <small>
        Destination classified · Opens{" "}
        {new Date(date).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
        IST
      </small>
      {remaining !== undefined &&
        (remaining > 0 ? (
          <h3 role="timer">
            {Math.floor(remaining / 86400000)}d{" "}
            {Math.floor(remaining / 3600000) % 24}h{" "}
            {Math.floor(remaining / 60000) % 60}m{" "}
            {Math.floor(remaining / 1000) % 60}s
          </h3>
        ) : (
          <button onClick={() => window.location.reload()}>
            Check release status
          </button>
        ))}
    </div>
  );
}
