import { useCallback, useEffect, useState } from "react";

export type EmergencyType = "Medical" | "Fire" | "Accident" | "Security" | "Other";
export type AlertStatus = "New" | "Acknowledged" | "Responding" | "Resolved";

export const EMERGENCY_TYPES: EmergencyType[] = [
  "Medical",
  "Fire",
  "Accident",
  "Security",
  "Other",
];

export const ALERT_STATUSES: AlertStatus[] = ["New", "Acknowledged", "Responding", "Resolved"];

export type EmergencyAlert = {
  id: string;
  type: EmergencyType;
  description: string;
  createdAt: string;
  status: AlertStatus;
  notified: boolean;
  location: {
    label: string;
    lat: number;
    lng: number;
  };
};

export const PRIORITY_BY_TYPE: Record<EmergencyType, "critical" | "high" | "medium"> = {
  Medical: "critical",
  Fire: "critical",
  Accident: "high",
  Security: "high",
  Other: "medium",
};

const STORAGE_KEY = "eas.alerts.v1";
const EVENT = "eas:alerts-changed";

const MOCK_PLACES = [
  "12 Marina Blvd, Riverside",
  "45 Oakwood Avenue, Midtown",
  "Central Metro Station, Platform 3",
  "88 Hillcrest Road, Northgate",
  "Grand Plaza Mall, Level 2",
];

export function mockGeolocation() {
  const lat = 13.0827 + (Math.random() - 0.5) * 0.08;
  const lng = 80.2707 + (Math.random() - 0.5) * 0.08;
  return {
    label: MOCK_PLACES[Math.floor(Math.random() * MOCK_PLACES.length)] ?? MOCK_PLACES[0]!,
    lat: Number(lat.toFixed(5)),
    lng: Number(lng.toFixed(5)),
  };
}

function read(): EmergencyAlert[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as EmergencyAlert[]) : [];
  } catch {
    return [];
  }
}

function write(alerts: EmergencyAlert[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);

  useEffect(() => {
    const sync = () => setAlerts(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const addAlert = useCallback(
    (input: { type: EmergencyType; description: string; location: EmergencyAlert["location"] }) => {
      const alert: EmergencyAlert = {
        id: crypto.randomUUID(),
        type: input.type,
        description: input.description.trim() || "No description provided.",
        createdAt: new Date().toISOString(),
        status: "New",
        notified: false,
        location: input.location,
      };
      write([alert, ...read()]);
      return alert;
    },
    [],
  );

  const updateStatus = useCallback((id: string, status: AlertStatus) => {
    write(read().map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  const markNotified = useCallback((ids: string[]) => {
    if (!ids.length) return;
    write(read().map((a) => (ids.includes(a.id) ? { ...a, notified: true } : a)));
  }, []);

  return { alerts, addAlert, updateStatus, markNotified };
}

export const EMERGENCY_CONTACTS = [
  { name: "Ambulance", number: "108", note: "Medical emergencies" },
  { name: "Fire & Rescue", number: "101", note: "Fire, gas leaks" },
  { name: "Police", number: "100", note: "Crime & security" },
  { name: "Disaster Helpline", number: "1078", note: "Floods, quakes" },
  { name: "Family — Priya", number: "+91 98765 43210", note: "Primary contact" },
];
