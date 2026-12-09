import * as React from "react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useForemen, useVehicles, useRepairJobs, useNotifications } from "../lib/hooks";
import { QueryErrorNotice } from "../components/QueryErrorNotice";
import { Skeleton } from "../components/ui/skeleton";
import { Button } from "../components/ui/button";
import { HardHat, Mail, Phone, MessageSquare, Truck, Filter, BellRing } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { resolveLookup } from "../lib/relationships";

export default function ForemenPage(): JSX.Element {
    const foremenQuery = useForemen();
    const vehiclesQuery = useVehicles();
    const jobsQuery = useRepairJobs();
    const notificationsQuery = useNotifications();
    const foremen = foremenQuery.data ?? [];
    const vehicles = vehiclesQuery.data ?? [];
    const jobs = jobsQuery.data ?? [];
    const notifications = notificationsQuery.data ?? [];
    const isDataLoading =
        foremenQuery.isLoading ||
        vehiclesQuery.isLoading ||
        jobsQuery.isLoading ||
        notificationsQuery.isLoading;

    const stats = useMemo(() => {
        return foremen.map(f => {
            const vehCount = vehicles.filter(
                v => resolveLookup(v.foremanId, foremen, "foremanId") === f
            ).length;
            const activeJobs = jobs.filter(j => {
                if (j.status?.Value === "Completed") return false;
                const vehicle = resolveLookup(j.vehicleId, vehicles, "vehicleId");
                return resolveLookup(vehicle?.foremanId, foremen, "foremanId") === f;
            }).length;
            const notifCount = notifications.filter(
                n => resolveLookup(n.foremanId, foremen, "foremanId") === f
            ).length;
            return { foreman: f, vehCount, activeJobs, notifCount };
        });
    }, [foremen, vehicles, jobs, notifications]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Foremen</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Fleet owners who receive notifications when their vehicles are repaired.
                </p>
            </div>
            <QueryErrorNotice
                resource="foreman data"
                error={
                    foremenQuery.error ??
                    vehiclesQuery.error ??
                    jobsQuery.error ??
                    notificationsQuery.error ??
                    undefined
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {isDataLoading && Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="bg-card border rounded-lg p-5 space-y-3">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-8 w-full" />
                    </div>
                ))}
                {!isDataLoading && stats.map(({ foreman, vehCount, activeJobs, notifCount }) => {
                    const initials = foreman.name.split(" ").map(p => p[0]).join("").slice(0, 2);
                    return (
                        <div key={foreman.ID} className="bg-card border rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-3">
                                <div className="size-12 rounded-full bg-gradient-to-br from-primary to-accent text-white grid place-items-center font-bold shadow-md">
                                    {initials}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-base truncate">{foreman.name}</h3>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <HardHat className="size-3" />
                                        <span className="truncate">{foreman.fleet}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 mt-4">
                                <StatBox icon={Truck} value={vehCount} label="Vehicles" />
                                <StatBox icon={HardHat} value={activeJobs} label="Active" accent={activeJobs > 0} />
                                <StatBox icon={BellRing} value={notifCount} label="Notified" />
                            </div>

                            <div className="mt-4 pt-4 border-t space-y-1.5 text-xs">
                                {foreman.email && (
                                    <div className="flex items-center gap-2 text-muted-foreground truncate">
                                        <Mail className="size-3.5 shrink-0" />
                                        <span className="truncate">{foreman.email}</span>
                                    </div>
                                )}
                                {foreman.phone && (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Phone className="size-3.5 shrink-0" />
                                        <span>{foreman.phone}</span>
                                    </div>
                                )}
                                {foreman.teamsHandle && (
                                    <div className="flex items-center gap-2 text-accent">
                                        <MessageSquare className="size-3.5 shrink-0" />
                                        <span className="truncate">{foreman.teamsHandle}</span>
                                    </div>
                                )}
                            </div>

                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="w-full mt-4"
                            >
                                <Link
                                    to={`/?foreman=${encodeURIComponent(
                                        foreman.foremanId ?? String(foreman.ID)
                                    )}`}
                                >
                                    <Filter className="size-3.5" /> View their board
                                </Link>
                            </Button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function StatBox({
    icon: Icon,
    value,
    label,
    accent,
}: {
    icon: LucideIcon;
    value: number;
    label: string;
    accent?: boolean;
}): JSX.Element {
    return (
        <div className={`rounded-md border p-2 text-center ${accent ? "bg-orange-50 border-orange-200" : "bg-muted/40"}`}>
            <Icon className={`size-3.5 mx-auto ${accent ? "text-orange-600" : "text-muted-foreground"}`} />
            <div className={`text-lg font-bold leading-tight mt-0.5 ${accent ? "text-orange-700" : ""}`}>{value}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
        </div>
    );
}
