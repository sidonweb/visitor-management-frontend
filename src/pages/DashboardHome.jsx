import { useEffect, useState } from "react";
import { useAuthorizedApi } from "../api/Client.js";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const cardVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: (i) => ({
    y: 0,
    opacity: 1,
    transition: { delay: i * 0.05 },
  }),
};

export default function DashboardHome() {
  const api = useAuthorizedApi();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/appointments/statistics");
        setStats(res.data.statistics);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [api]);

  const items = [
    { key: "total", label: "Total Appointments" },
    { key: "today", label: "Today" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
    { key: "checkedIn", label: "Checked-in" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Overview</h2>
          <p className="text-sm text-gray-500">
            Quick glance at your visitor activity.
          </p>
        </div>
        <Link
          to="/form-links"
          className="text-xs px-3 py-1.5 rounded-full bg-primary text-white hover:bg-primary-dark transition-colors"
        >
          + New Form Link
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading statistics...</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {items.map((item, index) => (
            <motion.div
              key={item.key}
              custom={index}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="rounded-xl bg-white shadow-sm border border-gray-100 p-3"
            >
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="mt-1 text-xl font-semibold text-gray-900">
                {stats?.[item.key] ?? 0}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
