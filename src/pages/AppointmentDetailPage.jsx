import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthorizedApi } from "../api/Client.js";

export default function AppointmentDetailPage() {
  const { id } = useParams();
  const api = useAuthorizedApi();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [reason, setReason] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/appointments/${id}`);
      setAppointment(res.data.appointment);
      if (res.data.appointment.appointmentTime) {
        setAppointmentTime(
          new Date(res.data.appointment.appointmentTime).toISOString().slice(0, 16)
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleApprove = async () => {
    setProcessing(true);
    try {
      await api.patch(`/appointments/${id}/approve`, {
        appointmentTime: appointmentTime ? new Date(appointmentTime).toISOString() : undefined,
      });
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) return alert("Please provide a rejection reason");
    setProcessing(true);
    try {
      await api.patch(`/appointments/${id}/reject`, { reason });
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <p className="text-sm text-gray-500">Loading...</p>;
  if (!appointment) return <p className="text-sm text-gray-500">Not found.</p>;

  return (
    <div className="max-w-2xl space-y-4">
      <button
        onClick={() => navigate(-1)}
        className="text-xs text-gray-500 hover:text-primary"
      >
        ← Back to appointments
      </button>

      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {appointment.visitorName}
          </h2>
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              appointment.status === "PENDING"
                ? "bg-amber-50 text-amber-700"
                : appointment.status === "APPROVED"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {appointment.status}
          </span>
        </div>
        <p className="text-sm text-gray-500">
          {appointment.visitorEmail} · {appointment.visitorPhone}
        </p>
        {appointment.visitorCompany && (
          <p className="text-sm text-gray-500">
            Company: {appointment.visitorCompany}
          </p>
        )}
        <p className="text-sm text-gray-700 mt-2">
          <span className="font-medium">Purpose:</span>{" "}
          {appointment.purposeOfVisit}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Requested:{" "}
          {appointment.requestedTime &&
            new Date(appointment.requestedTime).toLocaleString()}
        </p>
        <p className="text-xs text-gray-500">
          Created: {new Date(appointment.createdAt).toLocaleString()}
        </p>
      </div>

      {appointment.status === "PENDING" && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700">
              Appointment Time
            </label>
            <input
              type="datetime-local"
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Rejection reason
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a short reason if you reject."
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={processing}
              onClick={handleApprove}
              className="text-xs px-3 py-1.5 rounded-full bg-green-600 text-white hover:bg-green-700 transition-colors disabled:opacity-70"
            >
              Approve & notify
            </button>
            <button
              disabled={processing}
              onClick={handleReject}
              className="text-xs px-3 py-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-70"
            >
              Reject & notify
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
