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
import type { DomainAnalytics } from "@/types/warmup";

interface DomainAnalyticsTableProps {
  domainAnalytics: DomainAnalytics[];
}

export function DomainAnalyticsTable({
  domainAnalytics,
}: DomainAnalyticsTableProps) {
  const columns = useMemo<ColumnDef<DomainAnalytics>[]>(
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
        accessorKey: "domain",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Domain" />
        ),
        cell: ({ row }) => (
          <div className="font-medium">{row.original.domain}</div>
        ),
      },
      {
        accessorKey: "accountCount",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Accounts" />
        ),
        cell: ({ row }) => (
          <div className="text-center font-semibold">
            {row.original.accountCount}
          </div>
        ),
      },
      {
        accessorKey: "avgOverallHealth",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Avg Overall Health" />
        ),
        cell: ({ row }) => {
          const health = row.original.avgOverallHealth;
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
        accessorKey: "avgGoogleHealth",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Avg Google Health" />
        ),
        cell: ({ row }) => (
          <div className="text-center">{row.original.avgGoogleHealth}%</div>
        ),
      },
      {
        accessorKey: "avgMicrosoftHealth",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Avg Microsoft Health" />
        ),
        cell: ({ row }) => (
          <div className="text-center">{row.original.avgMicrosoftHealth}%</div>
        ),
      },
      {
        accessorKey: "avgOtherHealth",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Avg Other Health" />
        ),
        cell: ({ row }) => (
          <div className="text-center">{row.original.avgOtherHealth}%</div>
        ),
      },
      {
        accessorKey: "avgMissRate",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Avg Miss Rate" />
        ),
        cell: ({ row }) => (
          <div className="text-center">{row.original.avgMissRate}%</div>
        ),
      },
      {
        accessorKey: "avgBounceRate",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Avg Bounce Rate" />
        ),
        cell: ({ row }) => (
          <div className="text-center">{row.original.avgBounceRate}%</div>
        ),
      },
      {
        accessorKey: "avgReplyRate",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Avg Reply Rate" />
        ),
        cell: ({ row }) => {
          const rate = row.original.avgReplyRate;
          return (
            <div className="text-center">{rate >= 0 ? `${rate}%` : "N/A"}</div>
          );
        },
      },
      {
        accessorKey: "totalEmailsSentToday",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Total Emails Today" />
        ),
        cell: ({ row }) => (
          <div className="text-center">{row.original.totalEmailsSentToday}</div>
        ),
      },
      {
        accessorKey: "totalWarmupEmailsSentToday",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Total Warmup Today" />
        ),
        cell: ({ row }) => (
          <div className="text-center">
            {row.original.totalWarmupEmailsSentToday}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="rounded-md border">
      <TableProvider columns={columns} data={domainAnalytics}>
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
