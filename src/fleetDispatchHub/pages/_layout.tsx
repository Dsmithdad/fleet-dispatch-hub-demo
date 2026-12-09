import * as React from "react";
import { Outlet, NavLink, Link } from "react-router-dom";
import { LayoutDashboard, ClipboardList, HardHat, Truck, BellRing, Wrench } from "lucide-react";
import { Toaster } from "../components/toaster";

const navItems = [
    { to: "/", label: "Dispatch Board", icon: ClipboardList, end: true },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/foremen", label: "Foremen", icon: HardHat },
    { to: "/vehicles", label: "Vehicles", icon: Truck },
    { to: "/notifications", label: "Notification Log", icon: BellRing },
];

export default function Layout(): JSX.Element {
    return (
        <div className="bg-background text-foreground flex min-h-svh">
            {/* Sidebar */}
            <aside className="hidden md:flex md:w-64 bg-sidebar text-sidebar-foreground flex-col shrink-0 border-r border-sidebar-border">
                <div className="h-16 px-5 flex items-center gap-2.5 border-b border-sidebar-border">
                    <div className="size-9 rounded-lg bg-primary text-primary-foreground grid place-items-center shadow-md">
                        <Wrench className="size-5" />
                    </div>
                    <div className="leading-tight">
                        <Link to="/" className="font-bold tracking-tight text-base">Fleet Dispatch</Link>
                        <div className="text-[11px] uppercase tracking-wider text-sidebar-foreground/60">Hub</div>
                    </div>
                </div>
                <nav className="flex-1 p-3 space-y-1">
                    {navItems.map(({ to, label, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${isActive
                                    ? "bg-primary text-primary-foreground shadow-sm"
                                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                }`
                            }
                        >
                            <Icon className="size-4" />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="p-3 border-t border-sidebar-border text-[11px] text-sidebar-foreground/50">
                    Public demo • Sample records only
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 border-b bg-card/80 backdrop-blur sticky top-0 z-30">
                    <div className="h-full px-4 md:px-8 flex items-center gap-3">
                        {/* Mobile logo */}
                        <div className="md:hidden flex items-center gap-2">
                            <div className="size-8 rounded-lg bg-primary text-primary-foreground grid place-items-center">
                                <Wrench className="size-4" />
                            </div>
                            <span className="font-bold text-sm">Fleet Dispatch</span>
                        </div>
                        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 font-medium text-amber-800">
                                Synthetic data
                            </span>
                        </div>
                    </div>
                </header>
                {/* Mobile nav */}
                <nav className="md:hidden flex overflow-x-auto gap-1 px-3 py-2 border-b bg-card/50">
                    {navItems.map(({ to, label, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `shrink-0 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${isActive ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-muted"
                                }`
                            }
                        >
                            <Icon className="size-3.5" />
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <main className="flex-1 p-4 md:p-8 min-w-0">
                    <Outlet />
                </main>
            </div>
            <Toaster />
        </div>
    );
}
