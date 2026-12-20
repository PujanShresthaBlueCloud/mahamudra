import { Topbar } from "@/components/admin/Topbar";
import { ContributionsTable } from "@/components/admin/ContributionsTable";
import { prisma } from "@/lib/db";

export default async function AdminContributionsPage() {
  const contributions = await prisma.contribution.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Decimal fields from Prisma aren't directly serializable to a client
  // component prop — convert to a number first.
  const serialized = contributions.map((c) => ({ ...c, amount: c.amount.toNumber() }));

  return (
    <>
      <Topbar title="Contributions" />
      <main className="flex-1 p-6">
        <ContributionsTable initialContributions={serialized} />
      </main>
    </>
  );
}
