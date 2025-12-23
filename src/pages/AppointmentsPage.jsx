import { useEffect, useState } from "react";
import { useAuthorizedApi } from "../api/Client.js";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function AppointmentsPage() {
  const api = useAuthorizedApi();
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      const res = await api.get(`/appointments?${params.toString()}`);
      setAppointments(res.data.appointments || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Appointments</h2>
          <p className="text-sm text-gray-500">
            Review and manage visitor appointment requests.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">Filter:</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="text-xs border border-gray-200 rounded-full px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
          >
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <p className="text-sm text-gray-500">No appointments found.</p>
      ) : (
        <div className="grid gap-3">
          {appointments.map((a) => (
            <motion.div
              key={a.id}
              whileHover={{ y: -1, boxShadow: "0 12px 30px rgba(15,23,42,0.06)" }}
              className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2"
            >
              <div>
                <p className="font-medium text-sm text-gray-900">
                  {a.visitorName}
                </p>
                <p className="text-xs text-gray-500">
                  {a.visitorEmail} · {a.visitorPhone}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Purpose: {a.purposeOfVisit}
                </p>
                {a.appointmentTime && (
                  <p className="text-xs text-gray-500">
                    Time: {new Date(a.appointmentTime).toLocaleString()}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    a.status === "PENDING"
                      ? "bg-amber-50 text-amber-700"
                      : a.status === "APPROVED"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {a.status}
                </span>
                <Link
                  to={`/appointments/${a.id}`}
                  className="text-xs px-3 py-1.5 rounded-full border border-gray-200 hover:border-primary hover:text-primary transition-colors"
                >
                  View
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
