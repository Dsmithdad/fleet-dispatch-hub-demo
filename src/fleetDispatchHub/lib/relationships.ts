import type { SharePointLookup } from "../../data/types";

type RelatedRecord = {
    ID: number;
};

export function resolveLookup<T extends RelatedRecord, K extends keyof T>(
    lookup: SharePointLookup | undefined,
    records: readonly T[],
    stringIdKey: K
): T | undefined {
    if (lookup === undefined) return undefined;

    if (lookup.Id !== undefined) {
        const byId = records.find(record => record.ID === lookup.Id);
        if (byId) return byId;
    }

    if (lookup.Value) {
        return records.find(record => record[stringIdKey] === lookup.Value);
    }

    return undefined;
}
