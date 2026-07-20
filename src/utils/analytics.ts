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
                const a = account.payload.analytics;
                return {
                    overallHealth: acc.overallHealth + a.health_scores['7d_overall_warmup_health'],
                    googleHealth: acc.googleHealth + a.health_scores['7d_google_warmup_health'],
                    microsoftHealth: acc.microsoftHealth + a.health_scores['7d_microsoft_warmup_health'],
                    otherHealth: acc.otherHealth + a.health_scores['7d_other_warmup_health'],
                    missRate: acc.missRate + a.health_scores['1d_miss_warmup_rate'],
                    bounceRate: acc.bounceRate + a.health_scores['3d_bounce_rate'],
                    replyRate: acc.replyRate + (a.reply_rates['7d_replyrate'] >= 0 ? a.reply_rates['7d_replyrate'] : 0),
                    oooReplyRate: acc.oooReplyRate + (a.reply_rates['7d_ooo_replyrate'] >= 0 ? a.reply_rates['7d_ooo_replyrate'] : 0),
                    emailsSent: acc.emailsSent + a.daily_counters.email_sent_today,
                    warmupEmailsSent: acc.warmupEmailsSent + a.daily_counters.warmup_email_sent_today,
                    validReplyRateCount: acc.validReplyRateCount + (a.reply_rates['7d_replyrate'] >= 0 ? 1 : 0),
                    validOooReplyRateCount: acc.validOooReplyRateCount + (a.reply_rates['7d_ooo_replyrate'] >= 0 ? 1 : 0),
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
