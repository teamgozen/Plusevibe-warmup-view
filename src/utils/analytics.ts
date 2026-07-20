import type { WarmupAccount, DomainAnalytics } from '@/types/warmup';

export function extractDomain(email: string): string {
    const parts = email.split('@');
    return parts.length > 1 ? parts[1] : email;
}

export function calculateDomainAnalytics(accounts: WarmupAccount[]): DomainAnalytics[] {
    const domainMap = new Map<string, WarmupAccount[]>();

    // Group accounts by domain
    accounts.forEach((account) => {
        const domain = extractDomain(account.email);
        if (!domainMap.has(domain)) {
            domainMap.set(domain, []);
        }
        domainMap.get(domain)!.push(account);
    });

    // Calculate analytics for each domain
    const domainAnalytics: DomainAnalytics[] = [];

    domainMap.forEach((domainAccounts, domain) => {
        const count = domainAccounts.length;

        const analytics = domainAccounts.reduce(
            (acc, account) => {
                // Accounts can come back with a partial (or missing) analytics
                // payload; read every field defensively so one incomplete
                // account can't crash the whole domain calculation.
                const health = account.payload?.analytics?.health_scores;
                const replies = account.payload?.analytics?.reply_rates;
                const counters = account.payload?.analytics?.daily_counters;
                const replyRate = replies?.['7d_replyrate'] ?? -1;
                const oooReplyRate = replies?.['7d_ooo_replyrate'] ?? -1;
                return {
                    overallHealth: acc.overallHealth + (health?.['7d_overall_warmup_health'] ?? 0),
                    googleHealth: acc.googleHealth + (health?.['7d_google_warmup_health'] ?? 0),
                    microsoftHealth: acc.microsoftHealth + (health?.['7d_microsoft_warmup_health'] ?? 0),
                    otherHealth: acc.otherHealth + (health?.['7d_other_warmup_health'] ?? 0),
                    missRate: acc.missRate + (health?.['1d_miss_warmup_rate'] ?? 0),
                    bounceRate: acc.bounceRate + (health?.['3d_bounce_rate'] ?? 0),
                    replyRate: acc.replyRate + (replyRate >= 0 ? replyRate : 0),
                    oooReplyRate: acc.oooReplyRate + (oooReplyRate >= 0 ? oooReplyRate : 0),
                    emailsSent: acc.emailsSent + (counters?.email_sent_today ?? 0),
                    warmupEmailsSent: acc.warmupEmailsSent + (counters?.warmup_email_sent_today ?? 0),
                    validReplyRateCount: acc.validReplyRateCount + (replyRate >= 0 ? 1 : 0),
                    validOooReplyRateCount: acc.validOooReplyRateCount + (oooReplyRate >= 0 ? 1 : 0),
                };
            },
            {
                overallHealth: 0,
                googleHealth: 0,
                microsoftHealth: 0,
                otherHealth: 0,
                missRate: 0,
                bounceRate: 0,
                replyRate: 0,
                oooReplyRate: 0,
                emailsSent: 0,
                warmupEmailsSent: 0,
                validReplyRateCount: 0,
                validOooReplyRateCount: 0,
            }
        );

        domainAnalytics.push({
            domain,
            accountCount: count,
            avgOverallHealth: Math.round(analytics.overallHealth / count),
            avgGoogleHealth: Math.round(analytics.googleHealth / count),
            avgMicrosoftHealth: Math.round(analytics.microsoftHealth / count),
            avgOtherHealth: Math.round(analytics.otherHealth / count),
            avgMissRate: Math.round(analytics.missRate / count),
            avgBounceRate: Math.round(analytics.bounceRate / count),
            avgReplyRate: analytics.validReplyRateCount > 0
                ? Math.round(analytics.replyRate / analytics.validReplyRateCount)
                : -1,
            avgOooReplyRate: analytics.validOooReplyRateCount > 0
                ? Math.round(analytics.oooReplyRate / analytics.validOooReplyRateCount)
                : -1,
            totalEmailsSentToday: analytics.emailsSent,
            totalWarmupEmailsSentToday: analytics.warmupEmailsSent,
        });
    });

    return domainAnalytics.sort((a, b) => b.accountCount - a.accountCount);
}
