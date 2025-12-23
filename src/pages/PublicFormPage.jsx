import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/Client.js";
import { motion } from "framer-motion";

export default function PublicFormPage() {
  const { token } = useParams();
  const [formLink, setFormLink] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: "" });
  const [form, setForm] = useState({
    visitorName: "",
    visitorEmail: "",
    visitorPhone: "",
    visitorCompany: "",
    purposeOfVisit: "",
    requestedTime: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const load = async () => {
      setStatus({ loading: true, error: "" });
      try {
        const res = await api.get(`/form-links/public/${token}`);
        setFormLink(res.data.formLink);
      } catch (e) {
        setStatus({
          loading: false,
          error: e.response?.data?.error || "Form not available",
        });
        return;
      }
      setStatus({ loading: false, error: "" });
    };
    load();
  }, [token]);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/form-links/public/${token}/submit`, {
        ...form,
        requestedTime: form.requestedTime || undefined,
      });
      setSubmitted(true);
    } catch (e) {
      alert(e.response?.data?.error || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  if (status.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-gray-500">Loading form...</p>
      </div>
    );
  }

  if (status.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 max-w-md text-center">
          <p className="text-sm text-red-600">{status.error}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 max-w-md text-center"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Request submitted
          </h2>
          <p className="text-sm text-gray-500">
            Your appointment request has been submitted. You will receive an
            email once it is approved or rejected.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-blue-100">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-lg bg-white/90 backdrop-blur-lg shadow-lg rounded-2xl p-8 border border-gray-100"
      >
        <p className="text-xs text-gray-500 mb-1">
          Meeting with {formLink.host.name} ({formLink.host.department})
        </p>
        <h1 className="text-xl font-semibold text-gray-900 mb-4">
          Visitor Registration
        </h1>
        <p className="text-xs text-gray-500 mb-4">
          Please fill in your details to request an appointment. The link
          expires at{" "}
          <span className="font-medium">
            {new Date(formLink.expiresAt).toLocaleString()}
          </span>
          .
        </p>

        <form className="space-y-3" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Full name
            </label>
            <input
              name="visitorName"
              value={form.visitorName}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="visitorEmail"
              value={form.visitorEmail}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">Phone</label>
            <input
              name="visitorPhone"
              value={form.visitorPhone}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Company (optional)
            </label>
            <input
              name="visitorCompany"
              value={form.visitorCompany}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Purpose of visit
            </label>
            <textarea
              name="purposeOfVisit"
              value={form.purposeOfVisit}
              onChange={handleChange}
              rows={3}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Preferred date & time (optional)
            </label>
            <input
              type="datetime-local"
              name="requestedTime"
              value={form.requestedTime}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center rounded-lg bg-primary text-white text-sm font-medium py-2.5 shadow-sm hover:bg-primary-dark transition-colors disabled:opacity-70"
          >
            {submitting ? "Submitting..." : "Submit request"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
