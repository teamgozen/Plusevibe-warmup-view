import { useState, useMemo } from "react";
import { useLocalStorage } from "usehooks-ts";
import { Settings, RefreshCw, BarChart3, Mail, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfigDialog } from "@/components/ConfigDialog";
import { AccountsTable } from "@/components/AccountsTable";
import { DomainAnalyticsTable } from "@/components/DomainAnalyticsTable";
import { useWarmupQuery } from "@/hooks/useWarmupQuery";
import { useTagsQuery } from "@/hooks/useTagsQuery";
import { calculateDomainAnalytics } from "@/utils/analytics";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DashboardConfig } from "@/types/warmup";

function App() {
  const [config, setConfig] = useLocalStorage<DashboardConfig | null>(
    "warmup-dashboard-config",
    null,
  );
  const [configDialogOpen, setConfigDialogOpen] = useState(!config);
  const [activeTab, setActiveTab] = useLocalStorage<"accounts" | "domains">(
    "warmup-dashboard-active-tab",
    "accounts",
  );
  const [selectedTagId, setSelectedTagId] = useLocalStorage<string>(
    "warmup-dashboard-selected-tag",
    "all",
  );

  const { data, isLoading, error, refetch } = useWarmupQuery({ config });
  const { data: tags } = useTagsQuery({ config });

  // Filter accounts by selected tag
  const filteredAccounts = useMemo(() => {
    if (!data?.accounts) return [];
    if (selectedTagId === "all") return data.accounts;
    return data.accounts.filter((account) =>
      account.payload.tags.includes(selectedTagId),
    );
  }, [data?.accounts, selectedTagId]);

  // Calculate domain analytics from filtered accounts
  const domainAnalytics = useMemo(() => {
    if (!filteredAccounts.length) return [];
    return calculateDomainAnalytics(filteredAccounts);
  }, [filteredAccounts]);

  const handleConfigSave = (newConfig: DashboardConfig) => {
    setConfig(newConfig);
  };

  return (
    <div className="min-h-screen bg-background">
      <ConfigDialog
        open={configDialogOpen}
        onOpenChange={setConfigDialogOpen}
        onSave={handleConfigSave}
        initialConfig={config || undefined}
      />

      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Warmup Dashboard</h1>
              {config && (
                <p className="text-sm text-muted-foreground mt-1">
                  Workspace: {config.workspaceId}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isLoading || !config}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfigDialogOpen(true)}
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {!config ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Settings className="h-12 w-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              Configure Your Dashboard
            </h2>
            <p className="text-muted-foreground mb-4">
              Please set your workspace ID and API key to get started
            </p>
            <Button onClick={() => setConfigDialogOpen(true)}>
              Open Settings
            </Button>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-red-100 p-3 mb-4">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <title>Error Icon</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Error Loading Data</h2>
            <p className="text-muted-foreground mb-4">{error.message}</p>
            <Button type="button" onClick={() => refetch()}>
              Try Again
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Loading warmup data...</p>
          </div>
        ) : data?.accounts ? (
          <div className="space-y-6">
            {/* Tag Filter */}
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <Select value={selectedTagId} onValueChange={setSelectedTagId}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Filter by tag" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tags</SelectItem>
                  {tags
                    ?.filter((tag) => tag.status === "ACTIVE")
                    .map((tag) => (
                      <SelectItem key={tag._id} value={tag._id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: tag.color }}
                          />
                          {tag.name}
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {selectedTagId !== "all" && (
                <span className="text-sm text-muted-foreground">
                  Showing {filteredAccounts.length} of {data.accounts.length}{" "}
                  accounts
                </span>
              )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg border bg-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Accounts
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {filteredAccounts.length}
                    </p>
                  </div>
                  <Mail className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div className="rounded-lg border bg-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Unique Domains
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {domainAnalytics.length}
                    </p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div className="rounded-lg border bg-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Active Accounts
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {
                        filteredAccounts.filter((a) => a.status === "ACTIVE")
                          .length
                      }
                    </p>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                    <div className="h-4 w-4 rounded-full bg-green-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("accounts")}
                  className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                    activeTab === "accounts"
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Accounts ({filteredAccounts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("domains")}
                  className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                    activeTab === "domains"
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Domain Analytics ({domainAnalytics.length})
                </button>
              </div>
            </div>

            {/* Table Content */}
            <div>
              {activeTab === "accounts" ? (
                <div>
                  <h2 className="text-lg font-semibold mb-4">
                    Account Details
                  </h2>
                  <AccountsTable accounts={filteredAccounts} />
                </div>
              ) : (
                <div>
                  <h2 className="text-lg font-semibold mb-4">
                    Domain-wise Analytics
                  </h2>
                  <DomainAnalyticsTable domainAnalytics={domainAnalytics} />
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}

export default App;
