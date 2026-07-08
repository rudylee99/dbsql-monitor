import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { selector } from "@/lib/selector";
import {
  type Warehouse,
  sortWarehouses,
  toWarehouse,
  useWarehousesSuspense,
} from "@/components/warehouses/warehouse-data";
import { useMemo, useState } from "react";

const sparklineStyles: Record<Warehouse["state"], string> = {
  active: "text-emerald-500",
  idle: "text-amber-500",
  stopped: "text-slate-400",
};

const statusDotStyles: Record<Warehouse["state"], string> = {
  active: "bg-emerald-500",
  idle: "bg-amber-500",
  stopped: "bg-slate-400",
};

const statusBadgeStyles: Record<Warehouse["state"], string> = {
  active:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  idle: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  stopped: "border-border bg-muted/50 text-muted-foreground",
};

const statusLabels: Record<Warehouse["state"], string> = {
  active: "Active",
  idle: "Idle",
  stopped: "Stopped",
};

const GUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatOwner(ownerName: string | null): string {
  if (!ownerName) {
    return "Unknown owner";
  }
  if (GUID_PATTERN.test(ownerName.trim())) {
    return "Service principal";
  }
  return ownerName;
}

const COLUMN_GRID =
  "grid grid-cols-[110px_minmax(160px,1.6fr)_90px_120px_110px_minmax(140px,1fr)_150px] items-center gap-4";

export function WarehouseList() {
  const { data } = useWarehousesSuspense(selector());
  const [search, setSearch] = useState("");
  const warehouses = useMemo(() => data.map(toWarehouse), [data]);
  const filteredWarehouses = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    if (!normalized) {
      return warehouses;
    }

    return warehouses.filter((warehouse) => {
      const haystack = [
        warehouse.name,
        warehouse.size,
        warehouse.type,
        warehouse.ownerName ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [search, warehouses]);
  const sortedWarehouses = useMemo(
    () => sortWarehouses(filteredWarehouses),
    [filteredWarehouses],
  );
  const counts = useMemo(() => {
    return warehouses.reduce(
      (acc, warehouse) => {
        acc[warehouse.state] += 1;
        return acc;
      },
      { active: 0, idle: 0, stopped: 0 } as Record<Warehouse["state"], number>,
    );
  }, [warehouses]);

  return (
    <section className="rounded-2xl border bg-card/70 shadow-sm">
      <div className="flex flex-col gap-4 px-6 py-5 border-b sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            SQL Warehouses
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <StatusCount state="active" count={counts.active} />
            <StatusCount state="idle" count={counts.idle} />
            <StatusCount state="stopped" count={counts.stopped} />
            <span className="text-muted-foreground">
              · {warehouses.length} total
            </span>
          </div>
        </div>
        <input
          className="h-9 w-full rounded-md border bg-background px-3 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] sm:w-64"
          placeholder="Search warehouses…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search warehouses"
        />
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[820px]">
          <div
            className={cn(
              COLUMN_GRID,
              "px-6 py-2.5 text-xs font-medium text-muted-foreground border-b",
            )}
          >
            <span>Status</span>
            <span>Name</span>
            <span>Size</span>
            <span>Type</span>
            <span>Scaling</span>
            <span>Owner</span>
            <span className="text-right">Queries (1h)</span>
          </div>
          <ul className="divide-y">
            {sortedWarehouses.length === 0 ? (
              <li className="px-6 py-8 text-center text-sm text-muted-foreground">
                No warehouses match this search.
              </li>
            ) : (
              sortedWarehouses.map((warehouse) => (
                <li key={warehouse.id}>
                  <WarehouseRow warehouse={warehouse} />
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

function StatusCount({
  state,
  count,
}: {
  state: Warehouse["state"];
  count: number;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span
        className={cn("h-2 w-2 rounded-full", statusDotStyles[state])}
        aria-hidden="true"
      />
      <span className="font-medium text-foreground">{count}</span>
      {statusLabels[state].toLowerCase()}
    </span>
  );
}

export function WarehouseListSkeleton() {
  return (
    <section className="rounded-2xl border bg-card/70 shadow-sm">
      <div className="flex flex-col gap-4 px-6 py-5 border-b sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-9 w-full sm:w-64" />
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[820px]">
          <div className={cn(COLUMN_GRID, "px-6 py-2.5 border-b")}>
            <Skeleton className="h-3 w-14" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-14" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-20 justify-self-end" />
          </div>
          <div className="space-y-0">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={`warehouse-skeleton-${index}`}
                className={cn(COLUMN_GRID, "px-6 py-3 border-b last:border-b-0")}
              >
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-7 w-24 justify-self-end" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function WarehouseRow({ warehouse }: { warehouse: Warehouse }) {
  const ownerLabel = formatOwner(warehouse.ownerName);
  return (
    <Link
      to="/warehouse/$warehouseId"
      params={{ warehouseId: warehouse.id }}
      className={cn(
        COLUMN_GRID,
        "px-6 py-3 text-sm transition-colors hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
      )}
      aria-label={`Open ${warehouse.name} details`}
    >
      <span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
            statusBadgeStyles[warehouse.state],
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              statusDotStyles[warehouse.state],
            )}
            aria-hidden="true"
          />
          {statusLabels[warehouse.state]}
        </span>
      </span>
      <p className="truncate font-medium text-foreground">{warehouse.name}</p>
      <span className="text-muted-foreground">{warehouse.size}</span>
      <span className="text-muted-foreground">{warehouse.type}</span>
      <span className="text-muted-foreground">{warehouse.scalingStatus}</span>
      <span className="truncate text-muted-foreground" title={ownerLabel}>
        {ownerLabel}
      </span>
      <div className="flex items-center justify-end gap-2.5">
        <WarehouseSparkline
          activity={warehouse.activity}
          className={sparklineStyles[warehouse.state]}
        />
        <span className="w-6 text-right font-medium tabular-nums text-foreground">
          {warehouse.activeQueries}
        </span>
      </div>
    </Link>
  );
}

function WarehouseSparkline({
  activity,
  className,
}: {
  activity: number[];
  className?: string;
}) {
  const width = 120;
  const height = 28;
  const safeActivity =
    activity.length > 1 ? activity : [0, activity[0] ?? 0, 0];
  const min = Math.min(...safeActivity);
  const max = Math.max(...safeActivity);
  const range = Math.max(1, max - min);

  const points = safeActivity.map((value, index) => {
    const x = (index / (safeActivity.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  });

  const path = `M ${points[0]} ${points
    .slice(1)
    .map((point) => `L ${point}`)
    .join(" ")}`;

  return (
    <svg
      aria-hidden="true"
      className={cn("h-6 w-28 text-slate-400", className)}
      viewBox={`0 0 ${width} ${height}`}
    >
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={points[points.length - 1].split(",")[0]}
        cy={points[points.length - 1].split(",")[1]}
        r="2"
        fill="currentColor"
      />
    </svg>
  );
}
