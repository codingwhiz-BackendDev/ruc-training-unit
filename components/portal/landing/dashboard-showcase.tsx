"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
} from "lucide-react";
import { EASE } from "@/lib/motion";

export function DashboardShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const [allocated, setAllocated] = useState(false);
  const [attendance, setAttendance] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      setAllocated(true);
      setAttendance(86);
      return;
    }
    const statusTimer = window.setTimeout(() => setAllocated(true), 450);
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 800, 1);
      setAttendance(Math.round(progress * 86));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      window.clearTimeout(statusTimer);
      cancelAnimationFrame(frame);
    };
  }, [inView, reduceMotion]);
  const circumference = 2 * Math.PI * 24;
  return (
    <section aria-labelledby="dashboard-heading" className="dashboard-section">
      <div className="dashboard-layout">
        <div className="dashboard-copy">
          <p className="eyebrow">
            <span className="eyebrow-mark" />
            Your learning home
          </p>
          <h2 id="dashboard-heading" className="section-heading">
            Everything you need for your next Sunday.
          </h2>
          <p className="section-lede">
            Once you are registered, your dashboard keeps your class details,
            attendance and the latest Training Department updates in one calm,
            focused place.
          </p>
          <div className="dashboard-points" aria-label="Dashboard features">
            <span>
              <CheckCircle2 className="size-4" /> Class allocation
            </span>
            <span>
              <CheckCircle2 className="size-4" /> Attendance history
            </span>
            <span>
              <CheckCircle2 className="size-4" /> Department notices
            </span>
          </div>
        </div>
        <div
          ref={ref}
          className="dashboard-browser"
          aria-label="Sample preview of a student dashboard"
        >
          <div className="dashboard-browser-bar">
            <span />
            <span />
            <span />
            <small>chapelofpower / student</small>
          </div>
          <div className="dashboard-shell">
            <aside className="dashboard-sidebar">
              <div className="dashboard-mark">RUC</div>
              <span className="dashboard-active">Overview</span>
              <span>My class</span>
              <span>Attendance</span>
              <span>Announcements</span>
              <div className="dashboard-sidebar-foot">
                Training
                <br />
                Department
              </div>
            </aside>
            <div className="dashboard-main">
              <div className="dashboard-topline">
                <div>
                  <p className="dashboard-overline">Sample student view</p>
                  <h3>
                    {/* TODO: replace with approved demo profile */}Good
                    morning, Amina.
                  </h3>
                </div>
                <div className="dashboard-avatar">AO</div>
              </div>
              <div className="dashboard-welcome">
                <div>
                  <motion.span
                    className="dashboard-status"
                    animate={
                      reduceMotion
                        ? undefined
                        : { opacity: allocated ? 1 : 0.6 }
                    }
                    transition={{ duration: 0.2, ease: EASE }}
                  >
                    {allocated ? "ALLOCATED" : "WAITING LIST"}
                  </motion.span>
                  <h4>
                    {allocated ? "Your class is ready" : "Finding your class"}
                  </h4>
                  <p>Believers Class · Room B12</p>
                </div>
                <BookOpen className="size-7" />
              </div>
              <div className="dashboard-grid">
                <div className="dashboard-widget">
                  <span className="widget-label">Your teacher</span>
                  <strong>
                    {/* TODO: replace with approved demo teacher */}Daniel
                    Adeyemi
                  </strong>
                  <small>
                    <CheckCircle2 className="size-3" /> Head Teacher
                  </small>
                </div>
                <div className="dashboard-widget attendance-widget">
                  <span className="widget-label">Attendance</span>
                  <div className="attendance-ring">
                    <svg viewBox="0 0 56 56" aria-hidden="true">
                      <circle cx="28" cy="28" r="24" />
                      <motion.circle
                        cx="28"
                        cy="28"
                        r="24"
                        initial={{ strokeDashoffset: circumference }}
                        animate={{
                          strokeDashoffset:
                            circumference - (attendance / 100) * circumference,
                        }}
                        transition={{ duration: 0.8, ease: EASE }}
                      />
                    </svg>
                    <strong>{attendance}%</strong>
                  </div>
                  <small>6 of 7 Sundays</small>
                </div>
                <div className="dashboard-widget dashboard-schedule">
                  <span className="widget-label">Next session</span>
                  <strong>
                    <CalendarDays className="size-4" /> Sunday · 6:45 AM
                  </strong>
                  <small>
                    <MapPin className="size-3" /> Chapel Annex, Room B12{" "}
                    <Clock3 className="ml-2 size-3" /> 60 mins
                  </small>
                </div>
              </div>
              <motion.div
                className="dashboard-announcement"
                initial={reduceMotion ? false : { x: 18, opacity: 0 }}
                animate={inView ? { x: 0, opacity: 1 } : undefined}
                transition={{ delay: 0.5, duration: 0.5, ease: EASE }}
              >
                <Bell className="size-4" />
                <span>
                  <strong>Training Department</strong>
                  <small>
                    Remember to bring your Bible and notebook this Sunday.
                  </small>
                </span>
                <motion.span
                  className="dashboard-new"
                  animate={reduceMotion ? undefined : { scale: [1, 1.08, 1] }}
                  transition={{ delay: 1, duration: 0.6, ease: EASE }}
                >
                  New
                </motion.span>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
