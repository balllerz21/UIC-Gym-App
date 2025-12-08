"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProfileDropdown from "@/components/ProfileDropdown";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createUserEvent, fetchAllEvents } from "@/app/utils/events";
import { onAuthChanged } from "../utils/auth";
import { waitForAuthReady } from "@/app/utils/auth"; 
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type AnyEvent = {
  id?: string;
  date: any;
  source: "user" | "school";
  [key: string]: any;
};

export default function CalendarPage() {
  const router = useRouter();

  // Month + Year state 
  const [year, setYear] = useState(2025);
  const [month, setMonth] = useState(11); 

  const [events, setEvents] = useState<AnyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    notes: "",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  function toDate(d: any): Date {
    if (!d) return new Date(NaN);
    if (d.seconds) return new Date(d.seconds * 1000);
    return new Date(d);
  }

  // events
  useEffect(() => {
    async function load() {
      try {
        const user = await waitForAuthReady();
        if (!user) {
          setError("You must be logged in.");
          setLoading(false);
          return;
        }
        const { all } = await fetchAllEvents();
        setEvents(all as AnyEvent[]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  //  months
  const goToPreviousMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  // Create Event
  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.date) {
      alert("Please fill in all required fields.");
      return;
    }

    const user = await new Promise((resolve) => {
      const unsub = onAuthChanged((u) => {
        resolve(u);
        unsub();
      });
    });

    if (!user) {
      alert("You must be logged in to create an event.");
      return;
    }

    await createUserEvent({
      title: newEvent.title,
      date: new Date(newEvent.date),
      notes: newEvent.notes,
    });

    setShowAddModal(false);

    const { all } = await fetchAllEvents();
    setEvents(all as AnyEvent[]);

    setNewEvent({
      title: "",
      date: "",
      notes: "",
    });
  };

  // Calendar
  const renderCalendar = () => {
    const days = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = events.filter((e) => {
        const d = toDate(e.date);
        return (
          d.getFullYear() === year &&
          d.getMonth() === month &&
          d.getDate() === day
        );
      });

      days.push(
        <button
          key={day}
          type="button"
          className="aspect-square border rounded-lg p-2 hover:shadow-md transition-shadow cursor-pointer text-left"
          onClick={() => {
            setNewEvent({
              ...newEvent,
              date: `${year}-${String(month + 1).padStart(2, "0")}-${String(
                day
              ).padStart(2, "0")}`,
            });
            setShowAddModal(true);
          }}
        >
          <div className="text-sm mb-1">{day}</div>

          <div className="space-y-1">
            {dayEvents.map((event, idx) => {
              const label =
                event.title ||
                event.name ||
                (Array.isArray(event.programming) && event.programming[0]) ||
                event.theme ||
                "Event";

              const color =
                event.source === "school" ? "#0033A0" : "#D50032";
              const d = toDate(event.date);

              return ( <TooltipProvider delayDuration={75} key={idx}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className="text-xs px-2 py-1 rounded text-white truncate cursor-pointer"
                      style={{ backgroundColor: color }}
                    >
                      {label}
                    </div>
                  </TooltipTrigger>
              
                  <TooltipContent
                    className="max-w-xs p-3 space-y-1 rounded-lg shadow-lg border"
                    style={{
                      backgroundColor: "white",
                      color: "black",
                    }}
                  >
                    <p className="font-semibold text-sm">{label}</p>
              
                    <p className="text-xs text-gray-600">
                      {d.toLocaleDateString()}
                    </p>
              
                    {event.notes && (
                      <p className="text-xs text-gray-700 mt-1">
                        {event.notes}
                      </p>
                    )}
              
                    <p
                      className="text-[10px] uppercase tracking-wide mt-2"
                      style={{ color: color }}
                    >
                      {event.source === "school" ? "School Event" : "Your Event"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>              
              );
            })}
          </div>
        </button>
      );
    }

    return days;
  };

  // upcoming events
  const upcoming = [...events]
    .filter((e) => !Number.isNaN(toDate(e.date).getTime()))
    .sort((a, b) => toDate(a.date).getTime() - toDate(b.date).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      <header
        className="bg-white border-b-2 shadow-sm"
        style={{ borderBottomColor: "#D50032" }}
      >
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
          {/* LEFT SIDE - CALENDAR */}
          <div className="flex-1">
            <Card className="p-6 shadow-md">
              {/* MONTH HEADER */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-gray-100 rounded-lg"
                    onClick={goToPreviousMonth}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>

                  <h2 style={{ color: "#D50032" }}>
                    {new Date(year, month).toLocaleString("default", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h2>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-gray-100 rounded-lg"
                    onClick={goToNextMonth}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* WEEKDAY LABELS */}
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

              {/* CALENDAR GRID */}
              <div className="grid grid-cols-7 gap-2">
                {loading ? (
                  <div className="col-span-7 text-center text-sm text-gray-500 py-8">
                    Loading events...
                  </div>
                ) : (
                  renderCalendar()
                )}
              </div>

              {/* LEGEND */}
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
                  <span className="text-sm text-gray-700">School Events</span>
                </div>
              </div>
            </Card>
          </div>

          {/* RIGHT SIDE - UPCOMING EVENTS */}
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
                          {event.source === "school" ? "School" : "You"}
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
                onClick={() => setShowAddModal(true)}
              >
                Add New Event
              </Button>
            </Card>
          </aside>
        </div>
      </main>

      {/* ADD EVENT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96">
            <h2 className="text-lg font-semibold mb-4" style={{ color: "#D50032" }}>
              Add New Event
            </h2>

            <div className="space-y-4 mb-4">
              <div>
                <label className="text-sm font-medium">Event Title</label>
                <input
                  type="text"
                  className="w-full border rounded p-2"
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium">Date</label>
                <input
                  type="date"
                  className="w-full border rounded p-2"
                  value={newEvent.date}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, date: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium">Notes (optional)</label>
                <textarea
                  className="w-full border rounded p-2"
                  rows={3}
                  value={newEvent.notes}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, notes: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                className="flex-1"
                style={{ backgroundColor: "#D50032" }}
                onClick={handleCreateEvent}
              >
                Save Event
              </Button>

              <Button
                variant="outline"
                className="flex-1"
                style={{ borderColor: "#0033A0", color: "#0033A0" }}
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
