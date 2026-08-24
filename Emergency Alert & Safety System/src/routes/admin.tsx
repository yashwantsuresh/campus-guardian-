import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import { BellRing, Clock, MapPin, Mail, MessageSquare } from "lucide-react";
import { MiniMap } from "@/components/MiniMap";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ALERT_STATUSES,
  PRIORITY_BY_TYPE,
  useAlerts,
  type AlertStatus,
  type EmergencyAlert,
} from "@/lib/alerts";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Responder Dashboard — Emergency Alert & Safety System" },
      {
        name: "description",
        content:
          "Live responder dashboard with incoming SOS alerts, location mapping, status tracking and full alert history.",
      },
      { property: "og:title", content: "Responder Dashboard — Emergency Alert System" },
      {
        property: "og:description",
        content: "Track, acknowledge and resolve incoming emergency alerts in real time.",
      },
    ],
  }),
  component: AdminDashboard,
});

const priorityStyles = {
  critical: "border-critical/70 bg-critical/10",
  high: "border-high/70 bg-high/10",
  medium: "border-medium/70 bg-medium/10",
} as const;

const priorityBadge = {
  critical: "bg-critical text-critical-foreground",
  high: "bg-high text-high-foreground",
  medium: "bg-medium text-medium-foreground",
} as const;

const statusStyles: Record<AlertStatus, string> = {
  New: "text-critical",
  Acknowledged: "text-high",
  Responding: "text-medium",
  Resolved: "text-success",
};

function AdminDashboard() {
  const { alerts, updateStatus, markNotified } = useAlerts();
  const seen = useRef<Set<string>>(new Set());

  useEffect(() => {
    const fresh = alerts.filter((a) => !a.notified && !seen.current.has(a.id));
    if (!fresh.length) return;
    fresh.forEach((a) => {
      seen.current.add(a.id);
      toast(`🚨 SMS + Email dispatched — ${a.type} emergency`, {
        description: `${a.location.label} · ${new Date(a.createdAt).toLocaleTimeString()}`,
        duration: 6000,
      });
    });
    markNotified(fresh.map((a) => a.id));
  }, [alerts, markNotified]);

  const active = useMemo(() => alerts.filter((a) => a.status !== "Resolved"), [alerts]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Responder Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Live incident feed with location mapping and status tracking.
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5">
            <MessageSquare className="h-3.5 w-3.5" /> SMS relay active
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5">
            <Mail className="h-3.5 w-3.5" /> Email relay active
          </span>
        </div>
      </header>

      <Tabs defaultValue="live">
        <TabsList>
          <TabsTrigger value="live">Live alerts ({active.length})</TabsTrigger>
          <TabsTrigger value="history">Alert history ({alerts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="mt-6">
          {active.length === 0 ? (
            <EmptyState label="No active emergencies. All clear." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {active.map((a) => (
                <AlertCard key={a.id} alert={a} onStatus={updateStatus} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          {alerts.length === 0 ? (
            <EmptyState label="No alerts recorded yet." />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((a) => (
                    <tr key={a.id} className="border-b border-border/60 last:border-0">
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {new Date(a.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${priorityBadge[PRIORITY_BY_TYPE[a.type]]}`}
                        >
                          {a.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">{a.location.label}</td>
                      <td className="max-w-[240px] truncate px-4 py-3 text-muted-foreground">
                        {a.description}
                      </td>
                      <td className={`px-4 py-3 font-semibold ${statusStyles[a.status]}`}>
                        {a.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
      <BellRing className="h-8 w-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function AlertCard({
  alert,
  onStatus,
}: {
  alert: EmergencyAlert;
  onStatus: (id: string, s: AlertStatus) => void;
}) {
  const priority = PRIORITY_BY_TYPE[alert.type];
  return (
    <article
      className={`space-y-3 rounded-2xl border-2 p-4 transition-all duration-300 hover:shadow-lg ${priorityStyles[priority]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${priorityBadge[priority]}`}
          >
            {alert.type}
          </span>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {new Date(alert.createdAt).toLocaleString()}
          </p>
        </div>
        <span className={`text-xs font-semibold ${statusStyles[alert.status]}`}>
          {alert.status}
        </span>
      </div>

      <p className="text-sm text-foreground">{alert.description}</p>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <MapPin className="h-3.5 w-3.5" /> {alert.location.label}
      </p>

      <MiniMap lat={alert.location.lat} lng={alert.location.lng} label={alert.location.label} />

      <Select value={alert.status} onValueChange={(v) => onStatus(alert.id, v as AlertStatus)}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ALERT_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </article>
  );
}
