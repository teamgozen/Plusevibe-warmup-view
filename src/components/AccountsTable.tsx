import { useMemo } from "react";
import type { ColumnDef } from "@/components/kibo-ui/table";
import {
  TableProvider,
  TableHeader,
  TableHeaderGroup,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableColumnHeader,
} from "@/components/kibo-ui/table";
import type { WarmupAccount } from "@/types/warmup";
import { extractDomain } from "@/utils/analytics";

interface AccountsTableProps {
  accounts: WarmupAccount[];
}

export function AccountsTable({ accounts }: AccountsTableProps) {
  const columns = useMemo<ColumnDef<WarmupAccount>[]>(
    () => [
      {
        accessorKey: "id",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="ID" />
        ),
        cell: ({ row, table }) => (
          <div className="font-medium">
            {(table.getState().pagination?.pageIndex ?? 0) *
              (table.getState().pagination?.pageSize ?? 0) +
              table.getRowModel().rows.findIndex((r) => r.id === row.id) +
              1}
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => (
          <div className="font-medium">{row.original.email}</div>
        ),
      },
      {
        id: "domain",
        accessorFn: (row) => extractDomain(row.email),
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Domain" />
        ),
        cell: ({ row }) => (
          <div className="text-muted-foreground">
            {extractDomain(row.original.email)}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center">
            <span
              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                row.original.status === "ACTIVE"
                  ? "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20"
                  : "bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-600/20"
              }`}
            >
              {row.original.status}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "warmup_status",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Warmup Status" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center">
            <span
              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                row.original.warmup_status === "ACTIVE"
                  ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20"
                  : "bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-600/20"
              }`}
            >
              {row.original.warmup_status}
            </span>
          </div>
        ),
      },
      {
        id: "overall_health",
        accessorFn: (row) =>
          row.payload.analytics.health_scores["7d_overall_warmup_health"],
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Overall Health" />
        ),
        cell: ({ row }) => {
          const health =
            row.original.payload.analytics.health_scores[
              "7d_overall_warmup_health"
            ];
          return (
            <div className="text-center">
              <span
                className={`font-semibold ${
                  health >= 80
                    ? "text-green-600"
                    : health >= 60
                      ? "text-yellow-600"
                      : "text-red-600"
                }`}
              >
                {health}%
              </span>
            </div>
          );
        },
      },
      {
        id: "google_health",
        accessorFn: (row) =>
          row.payload.analytics.health_scores["7d_google_warmup_health"],
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Google Health" />
        ),
        cell: ({ row }) => {
          const health =
            row.original.payload.analytics.health_scores[
              "7d_google_warmup_health"
            ];
          return <div className="text-center">{health}%</div>;
        },
      },
      {
        id: "microsoft_health",
        accessorFn: (row) =>
          row.payload.analytics.health_scores["7d_microsoft_warmup_health"],
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Microsoft Health" />
        ),
        cell: ({ row }) => {
          const health =
            row.original.payload.analytics.health_scores[
              "7d_microsoft_warmup_health"
            ];
          return <div className="text-center">{health}%</div>;
        },
      },
      {
        id: "other_health",
        accessorFn: (row) =>
          row.payload.analytics.health_scores["7d_other_warmup_health"],
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Other Health" />
        ),
        cell: ({ row }) => {
          const health =
            row.original.payload.analytics.health_scores[
              "7d_other_warmup_health"
            ];
          return <div className="text-center">{health}%</div>;
        },
      },
      {
        id: "miss_rate",
        accessorFn: (row) =>
          row.payload.analytics.health_scores["1d_miss_warmup_rate"],
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Miss Rate (1d)" />
        ),
        cell: ({ row }) => {
          const rate =
            row.original.payload.analytics.health_scores["1d_miss_warmup_rate"];
          return <div className="text-center">{rate}%</div>;
        },
      },
      {
        id: "bounce_rate",
        accessorFn: (row) =>
          row.payload.analytics.health_scores["3d_bounce_rate"],
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Bounce Rate (3d)" />
        ),
        cell: ({ row }) => {
          const rate =
            row.original.payload.analytics.health_scores["3d_bounce_rate"];
          return <div className="text-center">{rate}%</div>;
        },
      },
      {
        id: "reply_rate",
        accessorFn: (row) => row.payload.analytics.reply_rates["7d_replyrate"],
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Reply Rate (7d)" />
        ),
        cell: ({ row }) => {
          const rate =
            row.original.payload.analytics.reply_rates["7d_replyrate"];
          return (
            <div className="text-center">{rate >= 0 ? `${rate}%` : "N/A"}</div>
          );
        },
      },
      {
        id: "emails_sent",
        accessorFn: (row) =>
          row.payload.analytics.daily_counters.email_sent_today,
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Emails Sent Today" />
        ),
        cell: ({ row }) => {
          const count =
            row.original.payload.analytics.daily_counters.email_sent_today;
          return <div className="text-center">{count}</div>;
        },
      },
      {
        id: "warmup_emails_sent",
        accessorFn: (row) =>
          row.payload.analytics.daily_counters.warmup_email_sent_today,
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Warmup Emails Today" />
        ),
        cell: ({ row }) => {
          const count =
            row.original.payload.analytics.daily_counters
              .warmup_email_sent_today;
          return <div className="text-center">{count}</div>;
        },
      },
    ],
    [],
  );

  return (
    <div className="rounded-md border">
      <TableProvider columns={columns} data={accounts}>
        <TableHeader>
          {({ headerGroup }) => (
            <TableHeaderGroup key={headerGroup.id} headerGroup={headerGroup}>
              {({ header }) => <TableHead key={header.id} header={header} />}
            </TableHeaderGroup>
          )}
        </TableHeader>
        <TableBody>
          {({ row }) => (
            <TableRow key={row.id} row={row}>
              {({ cell }) => <TableCell key={cell.id} cell={cell} />}
            </TableRow>
          )}
        </TableBody>
      </TableProvider>
    </div>
  );
}
