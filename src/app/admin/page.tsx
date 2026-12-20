import { CalendarCheck, Flower2, Mail, HeartHandshake } from "lucide-react";
import { Topbar } from "@/components/admin/Topbar";
import { StatCard } from "@/components/admin/StatCard";
import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function AdminDashboardPage() {
  // Server components can query Prisma directly — no API round-trip
  // needed for read-only data used only within this page.
  const [serviceCount, pendingBookings, unreadMessages, contributionTotal] = await Promise.all([
    prisma.program.count({ where: { isActive: true } }),
    prisma.registration.count({ where: { status: "PENDING" } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.contribution.aggregate({ _sum: { amount: true } }),
  ]);

  const totalContributions = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(
    contributionTotal._sum.amount?.toNumber() ?? 0
  );

  return (
    <>
      <Topbar title="Dashboard" />
      <main className="flex-1 space-y-6 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/services">
            <StatCard label="Published programs" value={serviceCount} icon={Flower2} />
          </Link>
          <Link href="/admin/bookings">
            <StatCard label="Pending registrations" value={pendingBookings} icon={CalendarCheck} hint="" />
          </Link>
          <Link href="/admin/messages">
            <StatCard label="Unread messages" value={unreadMessages} icon={Mail} />
          </Link>
          <Link href="/admin/contributions">
            <StatCard label="Total contributions" value={totalContributions} icon={HeartHandshake} />
          </Link>
        </div>
      </main>
    </>
  );
}
