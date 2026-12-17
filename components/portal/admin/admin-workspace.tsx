"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import {
  Activity,
  Bell,
  CalendarCheck2,
  ClipboardList,
  LayoutDashboard,
  School,
  Users,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";

type AdminTab = {
  id: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
  content: ReactNode;
};

type AdminWorkspaceProps = {
  overview: ReactNode;
  applications: ReactNode;
  appointments: ReactNode;
  classes: ReactNode;
  people: ReactNode;
  announcements: ReactNode;
  activity: ReactNode;
};

export function AdminWorkspace({
  overview,
  applications,
  appointments,
  classes,
  people,
  announcements,
  activity,
}: AdminWorkspaceProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const reduceMotion = useReducedMotion();
  const tabs: AdminTab[] = [
    {
      id: "overview",
      label: "Overview",
      shortLabel: "Home",
      icon: LayoutDashboard,
      content: overview,
    },
    {
      id: "applications",
      label: "Applications",
      shortLabel: "Apps",
      icon: ClipboardList,
      content: applications,
    },
    {
      id: "appointments",
      label: "Appointments",
      shortLabel: "Requests",
      icon: CalendarCheck2,
      content: appointments,
    },
    {
      id: "classes",
      label: "Classes",
      shortLabel: "Classes",
      icon: School,
      content: classes,
    },
    {
      id: "people",
      label: "People & placements",
      shortLabel: "People",
      icon: Users,
      content: people,
    },
    {
      id: "announcements",
      label: "Announcements",
      shortLabel: "News",
      icon: Bell,
      content: announcements,
    },
    {
      id: "activity",
      label: "Activity",
      shortLabel: "Audit",
      icon: Activity,
      content: activity,
    },
  ];
  const selected = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section className="admin-workspace" aria-label="Administration workspace">
      <div className="admin-tabbar" role="tablist" aria-label="Admin sections">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === selected.id;
          return (
            <button
              key={tab.id}
              id={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`admin-panel-${tab.id}`}
              className={`admin-tab ${isActive ? "is-active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon aria-hidden="true" className="size-4" />
              <span className="admin-tab-label">{tab.label}</span>
              <span className="admin-tab-short">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="admin-panel-frame">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected.id}
            id={`admin-panel-${selected.id}`}
            role="tabpanel"
            aria-labelledby={selected.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="admin-panel-content"
          >
            {selected.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
