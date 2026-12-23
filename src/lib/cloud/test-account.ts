/**
 * A login shared with friends who try the builder. It can't publish, and can't change the login itself, as that would lock
 * the others out. The mark is in Supabase's app metadata, which people can't change about themselves.
 * The database has the same rules: supabase/migrations/0007_test_accounts.sql.
 */
export const isTestAccount = (user: { app_metadata?: Record<string, unknown> } | null | undefined) => user?.app_metadata?.test_account === true;
