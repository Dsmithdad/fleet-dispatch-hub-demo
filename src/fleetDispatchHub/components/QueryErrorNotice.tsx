import * as React from "react";

export function QueryErrorNotice({
  resource,
  error,
}: {
  resource: string;
  error: Error | undefined;
}): JSX.Element | undefined {
  if (error === undefined) {
    return undefined;
  }

  return (
    <div
      role="alert"
      className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      Unable to load {resource}: {error.message}
    </div>
  );
}
