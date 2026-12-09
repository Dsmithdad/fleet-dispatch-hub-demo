import * as React from "react";
import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useForemen, useTechnicians, useVehicles, useRepairJobs } from "../lib/hooks";
import { STATUSES, STATUS_COLORS, PRIORITY_COLORS, daysBetween, formatDate } from "../lib/status";
import { QueryErrorNotice } from "../components/QueryErrorNotice";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { Calendar, CheckCircle2, DollarSign, Filter, Truck, User, Wrench, X } from "lucide-react";
import type { RepairJob } from "../../data/types";
import { resolveLookup } from "../lib/relationships";

export default function DispatchBoardPage(): JSX.Element {
    const jobsQuery = useRepairJobs();
    const vehiclesQuery = useVehicles();
    const foremenQuery = useForemen();
    const techniciansQuery = useTechnicians();
    const jobs = jobsQuery.data ?? [];
    const vehicles = vehiclesQuery.data ?? [];
    const foremen = foremenQuery.data ?? [];
    const technicians = techniciansQuery.data ?? [];

    const [params, setParams] = useSearchParams();
    const foremanFilter = params.get("foreman");

    const [selectedJob, setSelectedJob] = useState<RepairJob | null>(null);

    const resolveVehicle = useCallback(
        (job: RepairJob) => resolveLookup(job.vehicleId, vehicles, "vehicleId"),
        [vehicles]
    );
    const activeForeman = foremanFilter
        ? foremen.find(
            foreman =>
                foreman.foremanId === foremanFilter ||
                String(foreman.ID) === foremanFilter
        )
        : undefined;

    const filteredJobs = useMemo(() => {
        if (!foremanFilter) return jobs;
        return jobs.filter(j => {
            const vehicle = resolveVehicle(j);
            const foreman = resolveLookup(vehicle?.foremanId, foremen, "foremanId");
            return foreman?.foremanId === foremanFilter ||
                (foreman !== undefined && String(foreman.ID) === foremanFilter);
        });
    }, [jobs, foremanFilter, foremen, resolveVehicle]);

    const columns = useMemo(() => {
        const map: Record<string, RepairJob[]> = {};
        for (const s of STATUSES) map[s] = [];
        for (const j of filteredJobs) {
            const s = j.status?.Value || "Intake";
            if (map[s]) map[s].push(j);
        }
        return map;
    }, [filteredJobs]);

    const openJob = (job: RepairJob): void => setSelectedJob(job);

    const closeDialog = (): void => setSelectedJob(null);

    const clearFilter = (): void => {
        const next = new URLSearchParams();
        params.forEach((value, key) => {
            if (key !== "foreman") {
                next.append(key, value);
            }
        });
        setParams(next);
    };

    const loading =
        jobsQuery.isLoading ||
        vehiclesQuery.isLoading ||
        foremenQuery.isLoading ||
        techniciansQuery.isLoading;
    const error =
        jobsQuery.error ??
        vehiclesQuery.error ??
        foremenQuery.error ??
        techniciansQuery.error;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dispatch Board</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Sample view of repair jobs. Select a card to view its read-only details.
                    </p>
                </div>
                {activeForeman && (
                    <div className="flex items-center gap-2">
                        <Badge className="bg-accent text-accent-foreground gap-1.5 px-2.5 py-1">
                            <Filter className="size-3" />
                            Filtered: {activeForeman.name}
                        </Badge>
                        <Button variant="ghost" size="sm" onClick={clearFilter}>
                            <X className="size-4" /> Clear
                        </Button>
                    </div>
                )}
            </div>
            <QueryErrorNotice resource="dispatch board data" error={error ?? undefined} />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
                {STATUSES.map(status => {
                    const colors = STATUS_COLORS[status];
                    const jobsInCol = columns[status] || [];
                    return (
                        <div key={status} className="flex flex-col min-w-0">
                            <div className={`rounded-t-lg px-3 py-2.5 ${colors.bg} border border-b-0`}>
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`size-2 rounded-full ${colors.dot}`} />
                                        <h2 className={`font-semibold text-sm ${colors.text}`}>{status}</h2>
                                    </div>
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white ${colors.text}`}>
                                        {jobsInCol.length}
                                    </span>
                                </div>
                            </div>
                            <div className="flex-1 border rounded-b-lg bg-muted/30 p-2 space-y-2 min-h-[200px]">
                                {loading && (
                                    <>
                                        <Skeleton className="h-24 w-full" />
                                        <Skeleton className="h-24 w-full" />
                                    </>
                                )}
                                {!loading && jobsInCol.length === 0 && (
                                    <div className="text-xs text-muted-foreground text-center py-6">
                                        No vehicles
                                    </div>
                                )}
                                {!loading && jobsInCol.map(job => {
                                    const vehicle = resolveVehicle(job);
                                    const foreman = vehicle
                                        ? resolveLookup(vehicle.foremanId, foremen, "foremanId")
                                        : undefined;
                                    const tech = resolveLookup(job.technicianId, technicians, "technicianId");
                                    const days = daysBetween(job.intakeDate, job.completedDate);
                                    const priority = job.priority?.Value || "Normal";
                                    return (
                                        <button
                                            key={job.ID}
                                            onClick={() => openJob(job)}
                                            className="w-full text-left bg-card border rounded-md p-3 shadow-sm hover:shadow-md hover:border-primary/40 transition-all group"
                                        >
                                            <div className="flex items-start justify-between gap-2 mb-1.5">
                                                <div className="font-bold text-sm text-foreground truncate">
                                                    {vehicle?.unitNumber || "—"}
                                                </div>
                                                <Badge className={`${PRIORITY_COLORS[priority]} text-[10px] px-1.5 py-0 h-5`}>
                                                    {priority}
                                                </Badge>
                                            </div>
                                            <div className="text-xs text-muted-foreground truncate">
                                                {vehicle?.makeModel}
                                            </div>
                                            <div className="text-xs font-medium mt-2 text-foreground line-clamp-2 min-h-[2rem]">
                                                {job.title}
                                            </div>
                                            <div className="mt-2 pt-2 border-t space-y-1">
                                                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                                    <User className="size-3" />
                                                    <span className="truncate">{tech?.name || "Unassigned"}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                                    <Wrench className="size-3" />
                                                    <span className="truncate">{foreman?.name || "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[11px]">
                                                    <Calendar className="size-3 text-muted-foreground" />
                                                    <span className={days > 5 ? "text-destructive font-semibold" : "text-muted-foreground"}>
                                                        {days} day{days === 1 ? "" : "s"} in shop
                                                    </span>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Read-only repair details */}
            <Dialog open={!!selectedJob} onOpenChange={(open) => !open && closeDialog()}>
                <DialogContent className="max-w-2xl">
                    {selectedJob && (() => {
                        const vehicle = resolveVehicle(selectedJob);
                        const foreman = vehicle
                            ? resolveLookup(vehicle.foremanId, foremen, "foremanId")
                            : undefined;
                        const tech = resolveLookup(selectedJob.technicianId, technicians, "technicianId");
                        const currentStatus = selectedJob.status?.Value || "Intake";
                        return (
                            <>
                                <DialogHeader>
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <DialogTitle className="text-xl">{selectedJob.title}</DialogTitle>
                                            <DialogDescription className="mt-1">
                                                Unit {vehicle?.unitNumber} • {vehicle?.makeModel}
                                            </DialogDescription>
                                        </div>
                                        <Badge className={`${PRIORITY_COLORS[selectedJob.priority?.Value || "Normal"]} px-2.5 py-1 text-sm font-semibold`}>
                                            {selectedJob.priority?.Value || "Normal"}
                                        </Badge>
                                    </div>
                                </DialogHeader>

                                <div className="grid grid-cols-2 gap-4 py-2">
                                    <InfoRow icon={<Truck className="size-4" />} label="Vehicle" value={`${vehicle?.unitNumber || "—"} • ${vehicle?.vehicleType?.Value || ""}`} />
                                    <InfoRow icon={<Wrench className="size-4" />} label="Foreman" value={foreman?.name || "—"} />
                                    <InfoRow icon={<User className="size-4" />} label="Technician" value={tech?.name || "Unassigned"} />
                                    <InfoRow icon={<Calendar className="size-4" />} label="Intake" value={formatDate(selectedJob.intakeDate)} />
                                    <InfoRow icon={<DollarSign className="size-4" />} label="Est. Cost" value={selectedJob.estimatedCost ? `$${selectedJob.estimatedCost.toLocaleString()}` : "—"} />
                                    <InfoRow icon={<CheckCircle2 className="size-4" />} label="Status" value={currentStatus} />
                                </div>

                                {selectedJob.description && (
                                    <div className="text-sm bg-muted/50 rounded-md p-3 border">
                                        <div className="font-semibold mb-1 text-xs text-muted-foreground uppercase tracking-wider">Description</div>
                                        {selectedJob.description}
                                    </div>
                                )}

                                <div className="space-y-1 rounded-md border bg-muted/30 p-3">
                                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Work Performed
                                    </div>
                                    <p className="whitespace-pre-wrap text-sm">
                                        {selectedJob.workPerformed || "—"}
                                    </p>
                                </div>

                                <div className="flex justify-end border-t pt-3">
                                    <Button variant="outline" size="sm" onClick={closeDialog}>
                                        Close
                                    </Button>
                                </div>
                            </>
                        );
                    })()}
                </DialogContent>
            </Dialog>
        </div>
    );
}

function InfoRow({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}): JSX.Element {
    return (
        <div className="flex items-start gap-2">
            <div className="text-muted-foreground mt-0.5">{icon}</div>
            <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</div>
                <div className="text-sm font-medium truncate">{value}</div>
            </div>
        </div>
    );
}
