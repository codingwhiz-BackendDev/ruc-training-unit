import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
} from "lucide-react";

export function DashboardShowcase() {
  return (
    <section aria-labelledby="dashboard-heading" className="dashboard-section">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
        <div className="reveal-copy max-w-xl space-y-6">
          <p className="eyebrow">
            <span className="eyebrow-mark" />
            Your learning home
          </p>
          <h2 id="dashboard-heading" className="section-heading">
            Everything you need for your next Sunday.
          </h2>
          <p className="text-lg leading-8 text-muted-foreground">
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
          className="dashboard-browser reveal-image"
          aria-label="Preview of a student dashboard"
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
                  <p className="dashboard-overline">Sunday, 12 October</p>
                  <h3>Good morning, student.</h3>
                </div>
                <div className="dashboard-avatar">AO</div>
              </div>
              <div className="dashboard-welcome">
                <div>
                  <span className="dashboard-status">ALLOCATED</span>
                  <h4>Your class is ready</h4>
                  <p>Believers Class · Room B12</p>
                </div>
                <BookOpen className="size-7" />
              </div>
              <div className="dashboard-grid">
                <div className="dashboard-widget">
                  <span className="widget-label">Your teacher</span>
                  <strong>Assigned teacher</strong>
                  <small>
                    <CheckCircle2 className="size-3" /> Head Teacher
                  </small>
                </div>
                <div className="dashboard-widget">
                  <span className="widget-label">Attendance</span>
                  <strong>86%</strong>
                  <div className="attendance-bar">
                    <span />
                  </div>
                  <small>6 of 7 Sundays</small>
                </div>
                <div className="dashboard-widget dashboard-schedule">
                  <span className="widget-label">Next session</span>
                  <strong>
                    <CalendarDays className="size-4" /> Sunday · 8:00 AM
                  </strong>
                  <small>
                    <MapPin className="size-3" /> Chapel Annex, Room B12{" "}
                    <Clock3 className="ml-2 size-3" /> 60 mins
                  </small>
                </div>
              </div>
              <div className="dashboard-announcement">
                <Bell className="size-4" />
                <span>
                  <strong>Training Department</strong>
                  <small>
                    Remember to bring your Bible and notebook this Sunday.
                  </small>
                </span>
                <span className="dashboard-new">New</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
