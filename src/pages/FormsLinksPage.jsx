import { useEffect, useState } from "react";
import { useAuthorizedApi } from "../api/Client.js";
import { motion } from "framer-motion";

export default function FormLinksPage() {
  const api = useAuthorizedApi();
  const [links, setLinks] = useState([]);
  const [statusFilter, setStatusFilter] = useState("active");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [visitorEmail, setVisitorEmail] = useState("");
  const [expiresInHours, setExpiresInHours] = useState(24);

  const loadLinks = async (status = statusFilter) => {
    setLoading(true);
    try {
      const res = await api.get(`/form-links/my-links?status=${status}`);
      setLinks(res.data.formLinks || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLinks(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post("/form-links/generate", {
        visitorEmail: visitorEmail || undefined,
        expiresInHours: Number(expiresInHours),
      });
      setVisitorEmail("");
      setExpiresInHours(24);
      // reload active links
      await loadLinks("active");
    } catch (e) {
      console.error(e);
    } finally {
      setCreating(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!confirm("Deactivate this link?")) return;
    try {
      await api.delete(`/form-links/${id}`);
      loadLinks(statusFilter);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Form Links</h2>
          <p className="text-sm text-gray-500">
            Generate and manage visitor pre-registration links.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {["active", "expired", "all"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                statusFilter === s
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary"
              }`}
            >
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* create form link */}
      <motion.form
        onSubmit={handleCreate}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3 md:items-end"
      >
        <div className="flex-1">
          <label className="text-xs font-medium text-gray-700">
            Visitor Email (optional)
          </label>
          <input
            value={visitorEmail}
            onChange={(e) => setVisitorEmail(e.target.value)}
            type="email"
            placeholder="visitor@example.com"
            className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            If provided, the link will be emailed directly to the visitor.
          </p>
        </div>
        <div>
          <label className="text-xs font-medium text-gray-700">
            Expires in (hours)
          </label>
          <input
            type="number"
            min={1}
            value={expiresInHours}
            onChange={(e) => setExpiresInHours(e.target.value)}
            className="mt-1 w-28 rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium shadow-sm hover:bg-primary-dark transition-colors disabled:opacity-70"
        >
          {creating ? "Generating..." : "Generate Link"}
        </button>
      </motion.form>

      {/* list */}
      {loading ? (
        <p className="text-sm text-gray-500">Loading links...</p>
      ) : links.length === 0 ? (
        <p className="text-sm text-gray-500">
          No form links found for this filter.
        </p>
      ) : (
        <div className="grid gap-3">
          {links.map((link) => {
            const url = `${window.location.origin}/visitor-form/${link.linkToken || link.token}`;
            const isExpired = link.expiresAt && new Date(link.expiresAt) < new Date();
            return (
              <motion.div
                key={link.id}
                whileHover={{ y: -1, boxShadow: "0 12px 30px rgba(15,23,42,0.06)" }}
                className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-medium text-gray-500">Form Link</p>
                  <p className="text-sm text-gray-900 break-all">{url}</p>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
                    <span>
                      Created: {new Date(link.createdAt).toLocaleString()}
                    </span>
                    <span>
                      Expires: {new Date(link.expiresAt).toLocaleString()}
                    </span>
                    {link.appointment && (
                      <span className="text-primary">
                        Appointment: {link.appointment.status}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      isExpired || !link.isActive
                        ? "bg-gray-100 text-gray-500"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {isExpired || !link.isActive ? "Inactive" : "Active"}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(url)}
                    className="text-xs px-3 py-1.5 rounded-full border border-gray-200 hover:border-primary hover:text-primary transition-colors"
                  >
                    Copy URL
                  </button>
                  {link.isActive && !isExpired && (
                    <button
                      type="button"
                      onClick={() => handleDeactivate(link.id)}
                      className="text-xs px-3 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
