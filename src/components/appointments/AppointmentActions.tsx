"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { appointmentService } from "@/services/appointment.service";
import { availableActions, ActionKey } from "@/config/appointmentActions";
import { Appointment } from "@/types/appointment";
import { Role } from "@/types/auth";

const labels: Record<ActionKey, string> = {
  confirm: "confirm",
  start: "start",
  complete: "complete",
  "no-show": "no-show",
  cancel: "cancel",
};

interface Props {
  appointment: Appointment;
  role: Role;
  onChanged: () => void;
  onError: (message: string) => void;
}

export default function AppointmentActions({
  appointment,
  role,
  onChanged,
  onError,
}: Props) {
  const [busy, setBusy] = useState<ActionKey | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  const actions = availableActions(appointment.status, role);
  if (actions.length === 0) return <span className="text-gray-400">-</span>;

  const fail = (err: unknown) => {
    const e = err as { response?: { data?: { error?: string } } };
    onError(e.response?.data?.error || "Sorry, something went wrong");
  };

  const run = async (action: Exclude<ActionKey, "cancel">) => {
    if (
      action === "no-show" &&
      !window.confirm(
        "Mark this appointment as a no-show. it can not be undone.",
      )
    ) {
      return;
    }
    try {
      setBusy(action);
      onError("");
      await appointmentService.updateStatus(appointment.id, action);
      onChanged();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  };

  const submitCancel = async () => {
    if (reason.trim().length < 5) {
      setReasonError("Please give a reason(More than 5 characters)");
      return;
    }
    try {
      setBusy("cancel");
      onError("");
      await appointmentService.cancel(appointment.id, reason.trim());
      setCancelOpen(false);
      setReason("");
      onChanged();
    } catch (err) {
      setCancelOpen(false);
      fail(err);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a}
            disabled={busy !== null}
            onClick={() => (a === "cancel" ? setCancelOpen(true) : run(a))}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition disabled:opacity-50 flex items-center gap-1 ${
              a === "cancel" || a === "no-show"
                ? "border-red-200 text-red-700 hover:bg-red-100"
                : "border-blue-200 text-blue-800 hover:bg-blue-100"
            }`}
          >
            {busy === a && <Loader2 size={14} className="animate-spin" />}
            {labels[a]}
          </button>
        ))}
      </div>
      {cancelOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => !busy && setCancelOpen(false)}
        >
          <div
            className="bg-white rounded-xl p-6 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-gray-900">
              Cancel Appointment
            </h2>
            <p className="text-sm text-gray-600 mt-1 mb-4">
              Please tel us why. this is recored with the cancellation.
            </p>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setReasonError("");
              }}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
              placeholder="Reason for cancelling"
            />
            {reasonError && (
              <p className="mt-1 text-xs text-red-600">{reasonError}</p>
            )}
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setCancelOpen(false)}
                disabled={busy !== null}
                className="px-3 py-2 text-sm text-gray-700 hover:text-gray-900"
              >
                Keep Appointment
              </button>
              <button
                onClick={submitCancel}
                disabled={busy !== null}
                className="px-3 py-2 rounded-lg text-sm font-medium bg-red-700 hover:bg-red-800 text-white disabled:opacity-50 flex items-center gap-2"
              >
                {busy === "cancel" && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Cancel Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
