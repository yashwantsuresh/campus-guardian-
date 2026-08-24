import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Phone, MapPin, Clock, ShieldAlert, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  EMERGENCY_CONTACTS,
  EMERGENCY_TYPES,
  mockGeolocation,
  useAlerts,
  type EmergencyType,
} from "@/lib/alerts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOS Portal — Emergency Alert & Safety System" },
      {
        name: "description",
        content:
          "Send an instant SOS alert with your live location, emergency type and description to nearby responders.",
      },
      { property: "og:title", content: "SOS Portal — Emergency Alert & Safety System" },
      {
        property: "og:description",
        content: "One tap sends your location and emergency details to responders instantly.",
      },
    ],
  }),
  component: UserPortal,
});

function UserPortal() {
  const { addAlert } = useAlerts();
  const [type, setType] = useState<EmergencyType>("Medical");
  const [description, setDescription] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  const [location, setLocation] = useState<ReturnType<typeof mockGeolocation> | null>(null);

  useEffect(() => {
    setLocation(mockGeolocation());
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const sendAlert = () => {
    const loc = location ?? mockGeolocation();
    addAlert({ type, description, location: loc });
    setDescription("");
    toast.success("SOS sent to responders", {
      description: `${type} · ${loc.label}`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="flex flex-col items-center gap-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Need help right now?</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Press and hold nothing — one tap alerts responders with your live location.
            </p>
          </div>

          <button
            onClick={sendAlert}
            aria-label="Send SOS emergency alert"
            className="sos-button flex h-56 w-56 flex-col items-center justify-center rounded-full text-primary-foreground sm:h-64 sm:w-64"
          >
            <ShieldAlert className="h-14 w-14" strokeWidth={2.2} />
            <span className="mt-2 text-5xl font-black tracking-widest">SOS</span>
            <span className="text-xs font-medium uppercase tracking-[0.3em] opacity-90">
              Tap to alert
            </span>
          </button>

          <div className="w-full space-y-3">
            <p className="text-sm font-semibold">Emergency type</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {EMERGENCY_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    type === t
                      ? "border-primary bg-primary text-primary-foreground shadow-lg"
                      : "border-border bg-card text-foreground hover:bg-accent"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Captured time</p>
                  <p className="truncate text-sm font-medium">
                    {now ? now.toLocaleString() : "Locating…"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                <MapPin className="h-5 w-5 text-destructive" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Your location</p>
                  <p className="truncate text-sm font-medium">
                    {location ? location.label : "Locating…"}
                  </p>
                </div>
              </div>
            </div>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the emergency (optional)…"
              rows={3}
            />
            <Button onClick={sendAlert} size="lg" className="w-full text-base font-semibold">
              Send {type} alert
            </Button>
          </div>
        </section>

        <aside className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Emergency contacts</h2>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Responder view <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-2">
            {EMERGENCY_CONTACTS.map((c) => (
              <li key={c.name}>
                <a
                  href={`tel:${c.number.replace(/\s/g, "")}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-accent"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Phone className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{c.name}</span>
                    <span className="block text-xs text-muted-foreground">{c.note}</span>
                  </span>
                  <span className="font-mono text-sm font-semibold">{c.number}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
