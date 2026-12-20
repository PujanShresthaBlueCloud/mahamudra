// Re-exports the single PrismaClient instance from @/lib/db. Having two
// separate `new PrismaClient()` call sites risked two live connection
// pools in the same process (they only happened to collapse into one via
// shared globalThis caching if @/lib/db's module initialized first) — now
// there is exactly one instantiation, in @/lib/db.
export { prisma } from "@/lib/db";
