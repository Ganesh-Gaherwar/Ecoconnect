const TZ = "Asia/Kolkata";

type Ev = { starts_at: string; ends_at: string | null };

const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });

// इव्हेंट अजून संपलेला नाही का (Upcoming / Today)
export function isLive(e: Ev) {
  const now = new Date();
  if (e.ends_at) return new Date(e.ends_at) >= now;
  return day(new Date(e.starts_at)) >= day(now);
}

export function isToday(iso: string) {
  return day(new Date(iso)) === day(new Date());
}

// येत्या ८ दिवसांतला शनिवार किंवा रविवार
export function isWeekend(iso: string) {
  const d = new Date(iso);
  const diff = (d.getTime() - Date.now()) / 86400000;
  const wd = d.toLocaleDateString("en-US", { timeZone: TZ, weekday: "short" });
  return (wd === "Sat" || wd === "Sun") && diff >= -1 && diff < 8;
}

export function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}