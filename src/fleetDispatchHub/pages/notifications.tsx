import * as React from "react";
import { useMemo, useState } from "react";
import { useNotifications } from "../lib/hooks";
import { QueryErrorNotice } from "../components/QueryErrorNotice";
import { Skeleton } from "../components/ui/skeleton";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { formatDateTime } from "../lib/status";
import { BellRing, Mail, MessageSquare, Smartphone, CheckCircle2, Clock, XCircle } from "lucide-react";

export default function NotificationsPage(): JSX.Element {
    const notificationsQuery = useNotifications();
    const notifications = notificationsQuery.data ?? [];
    const { isLoading, refetch, isFetching, error } = notificationsQuery;
    const [filter, setFilter] = useState<"All" | "Teams" | "Email" | "SMS">("All");

    const filtered = useMemo(() => {
        const sorted = [...notifications].sort((a, b) => {
            const ta = a.sentAt ? new Date(a.sentAt).getTime() : 0;
            const tb = b.sentAt ? new Date(b.sentAt).getTime() : 0;
            return tb - ta;
        });
        if (filter === "All") return sorted;
        return sorted.filter(n => n.channel?.Value === filter);
    }, [notifications, filter]);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Notification Log</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Audit trail of notification records created when vehicles are completed.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex gap-1 rounded-md bg-muted p-1">
                        {(["All", "Teams", "Email", "SMS"] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-2.5 py-1 text-xs font-medium rounded ${filter === f ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
                        Refresh
                    </Button>
                </div>
            </div>
            <QueryErrorNotice resource="notification data" error={error ?? undefined} />

            <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Timestamp</TableHead>
                            <TableHead>Recipient</TableHead>
                            <TableHead>Unit</TableHead>
                            <TableHead>Subject</TableHead>
                            <TableHead>Channel</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && Array.from({ length: 4 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell>
                            </TableRow>
                        ))}
                        {!isLoading && filtered.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                                    <BellRing className="size-8 mx-auto mb-2 opacity-30" />
                                    No notification records are currently available.
                                </TableCell>
                            </TableRow>
                        )}
                        {!isLoading && filtered.map(n => {
                            const channel = n.channel?.Value;
                            const status = n.status?.Value;
                            return (
                                <TableRow key={n.ID}>
                                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                        {formatDateTime(n.sentAt)}
                                    </TableCell>
                                    <TableCell className="text-sm font-medium">{n.recipientName || "—"}</TableCell>
                                    <TableCell className="text-sm font-bold">{n.unitNumber || "—"}</TableCell>
                                    <TableCell className="text-sm max-w-[300px] truncate">{n.subject}</TableCell>
                                    <TableCell>
                                        <ChannelBadge channel={channel} />
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={status} />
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

function ChannelBadge({ channel }: { channel?: string }): JSX.Element {
    if (channel === "Teams") {
        return <Badge className="bg-violet-100 text-violet-700 border-violet-200 border"><MessageSquare className="size-3" /> Teams</Badge>;
    }
    if (channel === "Email") {
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200 border"><Mail className="size-3" /> Email</Badge>;
    }
    if (channel === "SMS") {
        return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border"><Smartphone className="size-3" /> SMS</Badge>;
    }
    return <Badge variant="outline">{channel || "—"}</Badge>;
}

function StatusBadge({ status }: { status?: string }): JSX.Element {
    if (status === "Sent") {
        return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border"><CheckCircle2 className="size-3" /> Sent</Badge>;
    }
    if (status === "Pending") {
        return <Badge className="bg-amber-100 text-amber-700 border-amber-200 border"><Clock className="size-3" /> Pending</Badge>;
    }
    if (status === "Failed") {
        return <Badge className="bg-red-100 text-red-700 border-red-200 border"><XCircle className="size-3" /> Failed</Badge>;
    }
    return <Badge variant="outline">{status || "—"}</Badge>;
}
