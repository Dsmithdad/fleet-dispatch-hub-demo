import * as React from "react";
import { useEffect, useMemo, useRef } from "react";
import * as d3 from "d3";
import { useRepairJobs, useNotifications, useVehicles, useForemen } from "../lib/hooks";
import { STATUSES, daysBetween } from "../lib/status";
import { QueryErrorNotice } from "../components/QueryErrorNotice";
import { Skeleton } from "../components/ui/skeleton";
import { Truck, CheckCircle2, Clock, BellRing } from "lucide-react";
import type { Foreman, RepairJob, Vehicle } from "../../data/types";
import { resolveLookup } from "../lib/relationships";

export default function DashboardPage(): JSX.Element {
    const jobsQuery = useRepairJobs();
    const notificationsQuery = useNotifications();
    const vehiclesQuery = useVehicles();
    const foremenQuery = useForemen();
    const jobs = jobsQuery.data ?? [];
    const notifications = notificationsQuery.data ?? [];
    const vehicles = vehiclesQuery.data ?? [];
    const foremen = foremenQuery.data ?? [];
    const jobsLoading = jobsQuery.isLoading;

    const vehiclesInShop = useMemo(
        () =>
            new Set(
                jobs
                    .filter(job => job.status?.Value !== "Completed")
                    .map(job => resolveLookup(job.vehicleId, vehicles, "vehicleId")?.ID)
                    .filter((id): id is number => id !== undefined)
            ).size,
        [jobs, vehicles]
    );
    const completedThisWeek = useMemo(() => {
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return jobs.filter(j => {
            if (j.status?.Value !== "Completed" || !j.completedDate) return false;
            const d = new Date(j.completedDate);
            return d >= weekAgo;
        });
    }, [jobs]);

    const avgRepairDays = useMemo(() => {
        const completed = jobs.filter(j => j.status?.Value === "Completed" && j.completedDate && j.intakeDate);
        if (completed.length === 0) return 0;
        const total = completed.reduce((sum, j) => sum + daysBetween(j.intakeDate, j.completedDate), 0);
        return Math.round((total / completed.length) * 10) / 10;
    }, [jobs]);

    const pendingNotif = notifications.filter(n => n.status?.Value === "Pending").length;
    const sentNotif = notifications.filter(n => n.status?.Value === "Sent").length;

    const kpis = [
        { label: "Vehicles In Shop", value: vehiclesInShop, icon: Truck, color: "text-orange-600", bg: "bg-orange-50", total: vehicles.length, totalLabel: `of ${vehicles.length} total` },
        { label: "Completed This Week", value: completedThisWeek.length, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", totalLabel: "last 7 days" },
        { label: "Avg Repair Time", value: avgRepairDays, suffix: " days", icon: Clock, color: "text-blue-600", bg: "bg-blue-50", totalLabel: "across all repairs" },
        { label: "Notifications Sent", value: sentNotif, icon: BellRing, color: "text-violet-600", bg: "bg-violet-50", totalLabel: `${pendingNotif} pending` },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Shop Dashboard</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Throughput, status breakdown, and operational metrics for the fleet repair shop.
                </p>
            </div>
            <QueryErrorNotice
                resource="dashboard data"
                error={
                    jobsQuery.error ??
                    notificationsQuery.error ??
                    vehiclesQuery.error ??
                    foremenQuery.error ??
                    undefined
                }
            />

            {/* KPI Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((k) => {
                    const Icon = k.icon;
                    return (
                        <div key={k.label} className="bg-card border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                                <div className={`size-10 rounded-md ${k.bg} ${k.color} grid place-items-center`}>
                                    <Icon className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3">
                                {jobsLoading ? (
                                    <Skeleton className="h-8 w-20" />
                                ) : (
                                    <div className="text-3xl font-bold tracking-tight">
                                        {k.value}{k.suffix || ""}
                                    </div>
                                )}
                                <div className="text-xs text-muted-foreground mt-1">{k.label}</div>
                                <div className="text-[11px] text-muted-foreground/70 mt-0.5">{k.totalLabel}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                <div className="lg:col-span-3 bg-card border rounded-lg p-4 shadow-sm">
                    <h3 className="font-semibold text-sm mb-1">Completed Jobs — Last 14 Days</h3>
                    <p className="text-xs text-muted-foreground mb-4">Daily throughput of completed repairs</p>
                    {jobsLoading ? <Skeleton className="h-64 w-full" /> : <ThroughputChart jobs={jobs} />}
                </div>
                <div className="lg:col-span-2 bg-card border rounded-lg p-4 shadow-sm">
                    <h3 className="font-semibold text-sm mb-1">Current Status Distribution</h3>
                    <p className="text-xs text-muted-foreground mb-4">Where every active job stands</p>
                    {jobsLoading ? <Skeleton className="h-64 w-full" /> : <StatusDonut jobs={jobs} />}
                </div>
            </div>

            {/* Foreman workload */}
            <div className="bg-card border rounded-lg p-4 shadow-sm">
                <h3 className="font-semibold text-sm mb-1">Active Jobs per Foreman</h3>
                <p className="text-xs text-muted-foreground mb-4">Open repairs by fleet owner</p>
                {jobsLoading ? <Skeleton className="h-40 w-full" /> : (
                    <ForemanWorkloadChart jobs={jobs} vehicles={vehicles} foremen={foremen} />
                )}
            </div>
        </div>
    );
}

// -------- Charts --------

function ThroughputChart({ jobs }: { jobs: RepairJob[] }): JSX.Element {
    const ref = useRef<SVGSVGElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const svgElement = ref.current;
        const tooltipElement = tooltipRef.current;
        if (!svgElement || !tooltipElement) return;
        const svg = d3.select(svgElement);
        svg.selectAll("*").remove();

        const width = svgElement.clientWidth || 600;
        const height = 240;
        const margin = { top: 10, right: 10, bottom: 28, left: 32 };
        const innerW = width - margin.left - margin.right;
        const innerH = height - margin.top - margin.bottom;

        // Build last 14 days
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const days: { date: Date; count: number; label: string }[] = [];
        for (let i = 13; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            days.push({ date: d, count: 0, label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) });
        }
        for (const j of jobs) {
            if (j.status?.Value !== "Completed" || !j.completedDate) continue;
            const d = new Date(j.completedDate);
            d.setHours(0, 0, 0, 0);
            const diff = Math.floor((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
            if (diff >= 0 && diff <= 13) {
                days[13 - diff].count++;
            }
        }

        const x = d3.scaleBand<string>()
            .domain(days.map(d => d.label))
            .range([0, innerW])
            .padding(0.25);

        const maxY = Math.max(3, d3.max(days, d => d.count) || 0);
        const y = d3.scaleLinear().domain([0, maxY]).nice().range([innerH, 0]);

        const g = svg.attr("viewBox", `0 0 ${width} ${height}`)
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // Grid
        g.append("g")
            .attr("class", "text-muted-foreground/30")
            .call(d3.axisLeft(y).ticks(4).tickSize(-innerW).tickFormat(() => ""))
            .call(sel => sel.select(".domain").remove())
            .call(sel => sel.selectAll("line").attr("stroke", "currentColor").attr("stroke-dasharray", "2,2"));

        // Axes
        g.append("g")
            .attr("transform", `translate(0,${innerH})`)
            .call(d3.axisBottom(x).tickSize(0).tickPadding(8))
            .call(sel => sel.select(".domain").attr("stroke", "currentColor").attr("stroke-opacity", 0.2))
            .selectAll("text")
            .attr("fill", "currentColor")
            .attr("font-size", "10")
            .style("opacity", (_d, i) => (i % 2 === 0 ? 1 : 0.5));

        g.append("g")
            .call(d3.axisLeft(y).ticks(4).tickSize(0).tickPadding(6))
            .call(sel => sel.select(".domain").remove())
            .selectAll("text")
            .attr("fill", "currentColor")
            .attr("font-size", "10");

        // Bars
        const tooltip = d3.select(tooltipElement);
        g.selectAll("rect.bar")
            .data(days)
            .enter()
            .append("rect")
            .attr("class", "bar")
            .attr("x", d => x(d.label) ?? 0)
            .attr("y", d => y(d.count))
            .attr("width", x.bandwidth())
            .attr("height", d => innerH - y(d.count))
            .attr("rx", 4)
            .attr("fill", "var(--color-primary)")
            .style("transition", "opacity .15s")
            .on("mouseenter", function (event, d) {
                d3.select(this).attr("fill", "var(--color-accent)");
                tooltip
                    .style("opacity", "1")
                    .text(`${d.label} — ${d.count} completed`);
            })
            .on("mousemove", function (event) {
                const [mx, my] = d3.pointer(event, svgElement.parentElement ?? svgElement);
                tooltip.style("left", `${mx + 10}px`).style("top", `${my - 10}px`);
            })
            .on("mouseleave", function () {
                d3.select(this).attr("fill", "var(--color-primary)");
                tooltip.style("opacity", "0");
            });

        // Legend
        const legend = svg.append("g").attr("transform", `translate(${width - 110},${8})`);
        legend.append("rect").attr("width", 10).attr("height", 10).attr("rx", 2).attr("fill", "var(--color-primary)");
        legend.append("text").attr("x", 16).attr("y", 9).attr("font-size", 11).attr("fill", "currentColor").text("Completed /day");
    }, [jobs]);

    return (
        <div className="relative">
            <svg ref={ref} className="w-full h-[240px] text-foreground" />
            <div
                ref={tooltipRef}
                className="pointer-events-none absolute bg-popover text-popover-foreground border rounded px-2 py-1 text-xs shadow-md transition-opacity"
                style={{ opacity: 0, position: "absolute" }}
            />
        </div>
    );
}

function StatusDonut({ jobs }: { jobs: RepairJob[] }): JSX.Element {
    const ref = useRef<SVGSVGElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const svgElement = ref.current;
        const tooltipElement = tooltipRef.current;
        if (!svgElement || !tooltipElement) return;
        const svg = d3.select(svgElement);
        svg.selectAll("*").remove();

        const width = svgElement.clientWidth || 300;
        const height = 240;
        const radius = Math.min(width, height) / 2 - 20;

        const counts: Record<string, number> = {};
        for (const s of STATUSES) counts[s] = 0;
        for (const j of jobs) {
            const s = j.status?.Value;
            if (counts[s] !== undefined) counts[s]++;
        }

        const data = STATUSES.map(s => ({ status: s, count: counts[s] })).filter(d => d.count > 0);
        const total = d3.sum(data, d => d.count);

        const palette: Record<string, string> = {
            "Intake": "#64748b",
            "Diagnosing": "#3b82f6",
            "In Repair": "#f97316",
            "Awaiting Parts": "#f59e0b",
            "QA": "#8b5cf6",
            "Completed": "#10b981",
            "Hold": "#f43f5e",
        };

        const g = svg.attr("viewBox", `0 0 ${width} ${height}`)
            .append("g")
            .attr("transform", `translate(${width / 2 - 60},${height / 2})`);

        const pie = d3.pie<{ status: string; count: number }>().value(d => d.count).sort(null);
        const arc = d3.arc<d3.PieArcDatum<{ status: string; count: number }>>().innerRadius(radius * 0.55).outerRadius(radius);

        const tooltip = d3.select(tooltipElement);

        g.selectAll("path")
            .data(pie(data))
            .enter()
            .append("path")
            .attr("d", datum => arc(datum) ?? "")
            .attr("fill", d => palette[d.data.status])
            .attr("stroke", "white")
            .attr("stroke-width", 2)
            .style("cursor", "pointer")
            .on("mouseenter", function (event, d) {
                d3.select(this).attr("opacity", 0.8);
                const pct = Math.round((d.data.count / total) * 100);
                tooltip.style("opacity", "1").text(`${d.data.status} — ${d.data.count} jobs (${pct}%)`);
            })
            .on("mousemove", function (event) {
                const [mx, my] = d3.pointer(event, svgElement.parentElement ?? svgElement);
                tooltip.style("left", `${mx + 10}px`).style("top", `${my - 10}px`);
            })
            .on("mouseleave", function () {
                d3.select(this).attr("opacity", 1);
                tooltip.style("opacity", "0");
            });

        // Center text
        g.append("text")
            .attr("text-anchor", "middle")
            .attr("dy", -4)
            .attr("font-size", 24)
            .attr("font-weight", 700)
            .attr("fill", "currentColor")
            .text(total);
        g.append("text")
            .attr("text-anchor", "middle")
            .attr("dy", 14)
            .attr("font-size", 10)
            .attr("fill", "currentColor")
            .attr("opacity", 0.6)
            .text("TOTAL JOBS");

        // Legend
        const legend = svg.append("g").attr("transform", `translate(${width - 115},${20})`);
        data.forEach((d, i) => {
            const row = legend.append("g").attr("transform", `translate(0, ${i * 18})`);
            row.append("rect").attr("width", 10).attr("height", 10).attr("rx", 2).attr("fill", palette[d.status]);
            row.append("text").attr("x", 14).attr("y", 9).attr("font-size", 10).attr("fill", "currentColor").text(`${d.status} (${d.count})`);
        });
    }, [jobs]);

    return (
        <div className="relative">
            <svg ref={ref} className="w-full h-[240px] text-foreground" />
            <div
                ref={tooltipRef}
                className="pointer-events-none absolute bg-popover text-popover-foreground border rounded px-2 py-1 text-xs shadow-md transition-opacity"
                style={{ opacity: 0, position: "absolute" }}
            />
        </div>
    );
}

function ForemanWorkloadChart({
    jobs,
    vehicles,
    foremen,
}: {
    jobs: RepairJob[];
    vehicles: Vehicle[];
    foremen: Foreman[];
}): JSX.Element {
    const ref = useRef<SVGSVGElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const svgElement = ref.current;
        const tooltipElement = tooltipRef.current;
        if (!svgElement || !tooltipElement) return;
        const svg = d3.select(svgElement);
        svg.selectAll("*").remove();

        const foremanActiveCount: { name: string; count: number }[] = foremen.map(f => {
            const count = jobs.filter(j => {
                if (j.status?.Value === "Completed") return false;
                const vehicle = resolveLookup(j.vehicleId, vehicles, "vehicleId");
                return resolveLookup(vehicle?.foremanId, foremen, "foremanId") === f;
            }).length;
            return { name: f.name, count };
        }).sort((a, b) => b.count - a.count);

        const width = svgElement.clientWidth || 600;
        const height = Math.max(120, foremanActiveCount.length * 36 + 20);
        const margin = {
            top: 10,
            right: Math.min(40, width * 0.15),
            bottom: 10,
            left: Math.min(140, Math.max(60, width * 0.35)),
        };
        const innerW = width - margin.left - margin.right;
        const innerH = height - margin.top - margin.bottom;

        const maxCount = Math.max(1, d3.max(foremanActiveCount, d => d.count) || 0);
        const x = d3.scaleLinear().domain([0, maxCount]).range([0, innerW]);
        const y = d3.scaleBand<string>().domain(foremanActiveCount.map(d => d.name)).range([0, innerH]).padding(0.25);

        const g = svg.attr("viewBox", `0 0 ${width} ${height}`)
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        g.append("g")
            .call(d3.axisLeft(y).tickSize(0).tickPadding(8))
            .call(sel => sel.select(".domain").remove())
            .selectAll("text")
            .attr("fill", "currentColor")
            .attr("font-size", 11);

        const tooltip = d3.select(tooltipElement);

        g.selectAll("rect")
            .data(foremanActiveCount)
            .enter()
            .append("rect")
            .attr("x", 0)
            .attr("y", d => y(d.name) ?? 0)
            .attr("height", y.bandwidth())
            .attr("width", d => x(d.count))
            .attr("rx", 4)
            .attr("fill", "var(--color-accent)")
            .on("mouseenter", function (event, d) {
                d3.select(this).attr("fill", "var(--color-primary)");
                tooltip.style("opacity", "1").text(`${d.name} — ${d.count} active job${d.count === 1 ? "" : "s"}`);
            })
            .on("mousemove", function (event) {
                const [mx, my] = d3.pointer(event, svgElement.parentElement ?? svgElement);
                tooltip.style("left", `${mx + 10}px`).style("top", `${my - 10}px`);
            })
            .on("mouseleave", function () {
                d3.select(this).attr("fill", "var(--color-accent)");
                tooltip.style("opacity", "0");
            });

        g.selectAll("text.val")
            .data(foremanActiveCount)
            .enter()
            .append("text")
            .attr("class", "val")
            .attr("x", d => x(d.count) + 6)
            .attr("y", d => y(d.name)! + y.bandwidth() / 2 + 4)
            .attr("font-size", 11)
            .attr("font-weight", 600)
            .attr("fill", "currentColor")
            .text(d => d.count);
    }, [jobs, vehicles, foremen]);

    return (
        <div className="relative">
            <svg ref={ref} className="w-full text-foreground" style={{ minHeight: 120 }} />
            <div
                ref={tooltipRef}
                className="pointer-events-none absolute bg-popover text-popover-foreground border rounded px-2 py-1 text-xs shadow-md transition-opacity"
                style={{ opacity: 0, position: "absolute" }}
            />
        </div>
    );
}
