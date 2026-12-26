import { NavLink } from "react-router-dom";
import { House, Map, CirclePlus, ClipboardList, ShieldCheck, LayoutDashboard, ListChecks, UserRound } from "lucide-react";
import "./MobileTabs.css";

export const icons = {
  "/": House, "/map": Map, "/citizen": CirclePlus, "/track": ClipboardList,
  "/privacy": ShieldCheck, "/authority": LayoutDashboard,
  "/authority/queue": ListChecks, "/authority/profile": UserRound,
};

export default function MobileTabs({ items }) {
  return (
    <nav className="mobile-tabs" aria-label="CitySeva">
      {items.map(({ to, end, label }) => {
        const Icon = icons[to];
        return (
          <NavLink key={to} to={to} end={end} onClick={() => window.scrollTo(0, 0)}>
            <span className={to === "/citizen" ? "report-tab" : undefined}>
              <Icon size={22} aria-hidden="true" />
            </span>
            {label}
          </NavLink>
        );
      })}
    </nav>
  );
}
import "./Phone.css";

