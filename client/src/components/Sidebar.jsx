import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";

const links = [
    { to: "/", label: "Home", icon: "⌂" },
    { to: "/top", label: "Top Games", icon: "★" },
    { to: "/trending", label: "Trending", icon: "↗" },
    { to: "/earning", label: "Top Earning", icon: "💲" },
    { to: "/player", label: "Player Lookup", icon: "☺" },
    { to: "/groups", label: "Group Lookup", icon: "👥" }
];

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(
        () => localStorage.getItem("sidebarCollapsed") === "true"
    );

    useEffect(() => {
        localStorage.setItem("sidebarCollapsed", collapsed);
    }, [collapsed]);

    return (
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
            <div className="sidebar-header">
                <Link to="/" className="brand">
                    <span className="brand-mark">RCA</span>
                    <span className="brand-name label">RoCreate Anything</span>
                </Link>
                <button
                    type="button"
                    className="sidebar-toggle"
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    onClick={() => setCollapsed((c) => !c)}
                >
                    ☰
                </button>
            </div>

            <nav className="sidebar-nav">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end
                        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                        title={collapsed ? link.label : undefined}
                    >
                        <span className="nav-icon">{link.icon}</span>
                        <span className="label">{link.label}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
