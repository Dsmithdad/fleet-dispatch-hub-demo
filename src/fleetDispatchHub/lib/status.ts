export const STATUSES = [
    "Intake",
    "Diagnosing",
    "In Repair",
    "Awaiting Parts",
    "QA",
    "Completed",
    "Hold",
] as const;

export type Status = typeof STATUSES[number];

export const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string; ring: string }> = {
    "Intake": { bg: "bg-slate-100", text: "text-slate-700", dot: "bg-slate-500", ring: "ring-slate-300" },
    "Diagnosing": { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500", ring: "ring-blue-300" },
    "In Repair": { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500", ring: "ring-orange-300" },
    "Awaiting Parts": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500", ring: "ring-amber-300" },
    "QA": { bg: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-500", ring: "ring-violet-300" },
    "Completed": { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", ring: "ring-emerald-300" },
    "Hold": { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500", ring: "ring-rose-300" },
};

export const PRIORITY_COLORS: Record<string, string> = {
    "Critical": "bg-destructive text-destructive-foreground",
    "High": "bg-orange-700 text-white",
    "Normal": "bg-blue-700 text-white",
    "Low": "bg-slate-700 text-white",
};

export function daysBetween(fromIso?: string, toIso?: string): number {
    if (!fromIso) return 0;
    const from = new Date(fromIso);
    const to = toIso ? new Date(toIso) : new Date();
    const ms = to.getTime() - from.getTime();
    return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

export function formatDateTime(iso?: string): string {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function formatDate(iso?: string): string {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
