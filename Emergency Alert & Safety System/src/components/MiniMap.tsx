import { MapPin } from "lucide-react";

type Props = {
  lat: number;
  lng: number;
  label: string;
};

export function MiniMap({ lat, lng, label }: Props) {
  // Deterministic pin placement from coordinates (mock map view).
  const left = 20 + ((Math.abs(lng * 1000) % 60) as number);
  const top = 20 + ((Math.abs(lat * 1000) % 55) as number);

  return (
    <div className="relative h-36 w-full overflow-hidden rounded-lg border border-border bg-muted">
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="absolute -left-6 top-10 h-3 w-[140%] -rotate-6 rounded-full bg-accent/60" />
      <div className="absolute left-1/3 -top-6 h-[140%] w-3 rotate-12 rounded-full bg-accent/60" />
      <div
        className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center transition-all duration-500"
        style={{ left: `${left}%`, top: `${top}%` }}
      >
        <span className="absolute -bottom-1 h-8 w-8 animate-ping rounded-full bg-destructive/30" />
        <MapPin className="relative h-7 w-7 text-destructive" strokeWidth={2.5} />
      </div>
      <div className="absolute bottom-0 left-0 right-0 bg-card/90 px-3 py-1.5 text-xs backdrop-blur">
        <p className="truncate font-medium text-foreground">{label}</p>
        <p className="font-mono text-[10px] text-muted-foreground">
          {lat.toFixed(4)}, {lng.toFixed(4)}
        </p>
      </div>
    </div>
  );
}
