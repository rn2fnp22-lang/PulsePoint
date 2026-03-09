import Link from "next/link";
import { prisma } from "@/lib/db";
import { Users, Calendar, Inbox, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default async function DashboardPage() {
  const [patientCount, appointmentCount, inboxCount] = await Promise.all([
    prisma.patient.count(),
    prisma.appointment.count({ where: { status: "scheduled", start: { gte: new Date() } } }),
    prisma.inboxItem.count({ where: { status: "pending" } }),
  ]);

  const todayAppointments = await prisma.appointment.findMany({
    where: {
      status: "scheduled",
      start: { gte: new Date(new Date().setHours(0, 0, 0, 0)), lt: new Date(new Date().setHours(23, 59, 59, 999)) },
    },
    include: { patient: true, provider: true },
    orderBy: { start: "asc" },
    take: 5,
  });

  return (
    <div className="p-6 max-w-6xl">
      <h1 className="text-2xl font-bold text-athena-navy mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link href="/patients" className="card hover:shadow-md transition flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-athena-teal-light flex items-center justify-center">
            <Users className="w-6 h-6 text-athena-teal" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Patients</p>
            <p className="text-2xl font-semibold">{patientCount}</p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 ml-auto" />
        </Link>
        <Link href="/schedule" className="card hover:shadow-md transition flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-athena-teal-light flex items-center justify-center">
            <Calendar className="w-6 h-6 text-athena-teal" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Upcoming Appointments</p>
            <p className="text-2xl font-semibold">{appointmentCount}</p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 ml-auto" />
        </Link>
        <Link href="/inbox" className="card hover:shadow-md transition flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-athena-teal-light flex items-center justify-center">
            <Inbox className="w-6 h-6 text-athena-teal" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Inbox Items</p>
            <p className="text-2xl font-semibold">{inboxCount}</p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 ml-auto" />
        </Link>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Today&apos;s Schedule</h2>
        {todayAppointments.length === 0 ? (
          <p className="text-gray-500">No appointments scheduled for today.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {todayAppointments.map((apt) => (
              <li key={apt.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium">{apt.patient.firstName} {apt.patient.lastName}</p>
                  <p className="text-sm text-gray-500">{apt.reason ?? apt.type} · {apt.provider.firstName} {apt.provider.lastName}</p>
                </div>
                <span className="text-sm text-gray-600">{format(apt.start, "h:mm a")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
