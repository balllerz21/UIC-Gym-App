"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProfileDropdown from "@/components/ProfileDropdown";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchAllEvents } from "@/app/utils/events";

type AnyEvent = {
  id?: string;
  date: any;
  source: "user" | "school";
  [key: string]: any;
};

export default function CalendarPage() {
  const router = useRouter();
  const YEAR = 2025;
  const MONTH = 10;

  const [events, setEvents] = useState<AnyEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const daysInMonth = new Date(YEAR, MONTH + 1, 0).getDate();
  const firstDayOfMonth = new Date(YEAR, MONTH, 1).getDay();

  function toDate(d: any): Date {
    if (!d) return new Date(NaN);
    if (d.seconds) return new Date(d.seconds * 1000);
    return new Date(d);
  }

  useEffect(() => {
    async function load() {
      try {
        const { all } = await fetchAllEvents();
        setEvents(all as AnyEvent[]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const renderCalendar = () => {
    const days = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = events.filter((e) => {
        const d = toDate(e.date);
        return (
          d.getFullYear() === YEAR &&
          d.getMonth() === MONTH &&
          d.getDate() === day
        );
      });

      days.push(
        <div
          key={day}
          className="aspect-square border rounded-lg p-2 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-sm mb-1">{day}</div>

          <div className="space-y-1">
            {dayEvents.map((event, idx) => {
              const label =
                event.title ||
                event.name ||
                (Array.isArray(event.programming) &&
                  event.programming[0]) ||
                event.theme || event.holidays
                "Event";

              const color =
                event.source === "school" ? "#0033A0" : "#D50032";

              return (
                <div
                  key={idx}
                  className="text-xs px-2 py-1 rounded text-white truncate"
                  style={{ backgroundColor: color }}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return days;
  };

  const upcoming = [...events]
    .filter((e) => !Number.isNaN(toDate(e.date).getTime()))
    .sort((a, b) => toDate(a.date).getTime() - toDate(b.date).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: "#D50032" }}>
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/dashboard")}
              className="hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: "#D50032" }} />
            </Button>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#D50032" }}
              >
                <CalendarIcon className="w-6 h-6 text-white" />
              </div>
              <h1 style={{ color: "#D50032" }}>Calendar & Events</h1>
              
            </div>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex gap-6">
          <div className="flex-1">
            <Card className="p-6 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <h2 style={{ color: "#D50032" }}>November 2025</h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 mb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="text-center text-sm text-gray-600 pb-2"
                    >
                      {day}
                    </div>
                  )
                )}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {loading ? (
                  <div className="col-span-7 text-center text-sm text-gray-500 py-8">
                    Loading events...
                  </div>
                ) : (
                  renderCalendar()
                )}
              </div>

              <div className="flex items-center gap-6 mt-6 pt-6 border-t">
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: "#D50032" }}
                  ></div>
                  <span className="text-sm text-gray-700">Your Events</span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: "#0033A0" }}
                  ></div>
                  <span className="text-sm text-gray-700">
                    School Events
                  </span>
                </div>
              </div>
            </Card>
          </div>

          <aside className="w-96">
            <Card className="p-6 shadow-md">
              <h3 className="mb-4" style={{ color: "#0033A0" }}>
                Upcoming Events
              </h3>
              <div className="space-y-4">
                {upcoming.map((event, index) => {
                  const d = toDate(event.date);
                  const label =
                    event.title ||
                    event.name ||
                    (Array.isArray(event.programming) &&
                      event.programming[0]) ||
                    event.theme ||
                    "Event";

                  const badgeLabel =
                    event.source === "school" ? "School" : "You";

                  return (
                    <div
                      key={index}
                      className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 style={{ color: "#D50032" }}>{label}</h4>
                        <Badge
                          style={{
                            backgroundColor:
                              event.source === "school"
                                ? "#0033A0"
                                : "#D50032",
                            color: "white",
                          }}
                        >
                          {badgeLabel}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {d.toLocaleDateString()}
                      </p>
                      {event.notes && (
                        <p className="text-sm text-gray-700">
                          {event.notes}
                        </p>
                      )}
                    </div>
                  );
                })}

                {!loading && upcoming.length === 0 && (
                  <p className="text-sm text-gray-500">
                    No upcoming events.
                  </p>
                )}
              </div>

              <Button
                className="w-full mt-6 rounded-lg text-white transition-all hover:opacity-90"
                style={{ backgroundColor: "#D50032" }}
              >
                Add New Event
              </Button>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}

