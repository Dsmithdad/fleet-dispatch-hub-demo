import * as React from "react";
import { useMemo, useState } from "react";
import { useVehicles, useForemen, useRepairJobs } from "../lib/hooks";
import { QueryErrorNotice } from "../components/QueryErrorNotice";
import { Skeleton } from "../components/ui/skeleton";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { STATUS_COLORS } from "../lib/status";
import { resolveLookup } from "../lib/relationships";
import { Search, Truck } from "lucide-react";

export default function VehiclesPage(): JSX.Element {
    const vehiclesQuery = useVehicles();
    const foremenQuery = useForemen();
    const jobsQuery = useRepairJobs();
    const vehicles = vehiclesQuery.data ?? [];
    const foremen = foremenQuery.data ?? [];
    const jobs = jobsQuery.data ?? [];
    const isLoading = vehiclesQuery.isLoading;
    const [search, setSearch] = useState("");

    const activeJobByVehicleId = useMemo(() => {
        const map = new Map<number, (typeof jobs)[number]>();
        for (const j of jobs) {
            if (j.status?.Value === "Completed") continue;
            const vehicle = resolveLookup(j.vehicleId, vehicles, "vehicleId");
            if (vehicle?.ID !== undefined) map.set(vehicle.ID, j);
        }
        return map;
    }, [jobs, vehicles]);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return vehicles;
        return vehicles.filter(v =>
            v.unitNumber.toLowerCase().includes(term) ||
            v.makeModel.toLowerCase().includes(term) ||
            (v.vin || "").toLowerCase().includes(term)
        );
    }, [vehicles, search]);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Vehicles</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Every unit in the fleet with its current status.
                    </p>
                </div>
                <div className="relative">
                    <Search className="size-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                    <Input
                        placeholder="Search by unit, make, VIN..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-8 w-[260px]"
                    />
                </div>
            </div>
            <QueryErrorNotice
                resource="vehicle data"
                error={vehiclesQuery.error ?? foremenQuery.error ?? jobsQuery.error ?? undefined}
            />

            <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Unit #</TableHead>
                            <TableHead>Make / Model</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Year</TableHead>
                            <TableHead>Foreman</TableHead>
                            <TableHead>Current Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell>
                            </TableRow>
                        ))}
                        {!isLoading && filtered.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                                    No vehicles match your search.
                                </TableCell>
                            </TableRow>
                        )}
                        {!isLoading && filtered.map(v => {
                            const foreman = resolveLookup(v.foremanId, foremen, "foremanId");
                            const activeJob = activeJobByVehicleId.get(v.ID);
                            const status = activeJob?.status?.Value;
                            const colors = status ? STATUS_COLORS[status] : null;
                            return (
                                <TableRow key={v.ID}>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="size-7 rounded-md bg-primary/10 text-primary grid place-items-center">
                                                <Truck className="size-3.5" />
                                            </div>
                                            <span className="font-bold">{v.unitNumber}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm">{v.makeModel}</TableCell>
                                    <TableCell className="text-sm text-muted-foreground">{v.vehicleType?.Value || "—"}</TableCell>
                                    <TableCell className="text-sm text-muted-foreground">{v.year || "—"}</TableCell>
                                    <TableCell className="text-sm">{foreman?.name || "—"}</TableCell>
                                    <TableCell>
                                        {status && colors ? (
                                            <Badge className={`${colors.bg} ${colors.text} border font-medium`}>
                                                <span className={`size-1.5 rounded-full ${colors.dot} mr-1.5`} />
                                                {status}
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline" className="text-emerald-700 border-emerald-200 bg-emerald-50">
                                                Available
                                            </Badge>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
