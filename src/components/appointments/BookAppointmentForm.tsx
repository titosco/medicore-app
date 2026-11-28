"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { date, z } from "zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import { appointmentService } from "@/services/appointment.service";
import { doctorService } from "@/services/doctor.service";
import { Doctor } from "@/types/doctor";

const bookSchema = z.object({
  doctorId: z.string().min(1, "Please select a doctor"),
  scheduleAt: z
    .string()
    .min(1, "please select a date and time")
    .refine(
      (v) => new Date(v).getTime() > Date.now(),
      "the appointment must be in the future",
    ),

  //   kept as a string: html inputs always gives string values
  //  we then convert to a number in the backend because the api requires a number
  duration: z.enum(["15", "30", "45", "60", "90", "120"]),
  reason: z.string().min(5, "Please give a reason (minimum of 5 words)"),
  notes: z.string().optional(),
});

type BookForm = z.infer<typeof bookSchema>;

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in LOCAL time
const toLocalInputValue = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
};

const inputClass =
  "w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white text-gray-600";

export default function BookAppointmentForm() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookForm>({
    resolver: zodResolver(bookSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { duration: "30" },
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await doctorService.list();
        // booking an unavailable doctor is rejected by the API(400),
        // so we can only offer and show the ones available for booking
        if (!cancelled) setDoctors(res.data.filter((d) => d.isAvailable));
      } catch {
        if (!cancelled) setServerError("could not load list of doctors");
      } finally {
        if (!cancelled) setDoctorsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (values: BookForm) => {
    try {
      setIsSubmitting(true);
      setServerError("");
      const notes = values.notes?.trim();
      const res = await appointmentService.create({
        doctorId: values.doctorId,
        // local time from the picker -> UTC ISO string, which the API requires
        scheduledAt: new Date(values.scheduleAt).toISOString(),
        duration: Number(values.duration),
        reason: values.reason.trim(),
        notes: notes ? notes : undefined,
      });
      if (res.success) router.push("/appointments");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      setServerError(
        e.response?.data?.error || "Could not book the appointment",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl">
      <Link
        href="/appointments"
        className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 mb-4"
      >
        <ArrowLeft size={16} />
        Back to appointments
      </Link>

      <h1 className="text-2xl font-bold text-gray-900"> Book an Appointment</h1>
      <p className="text-gray-500 text-sm mt-1 mb-6">
        Choose a doctor and select a time suitable for you
      </p>

      {serverError && (
        <div className="mb-4 p-3 rounded-lg bg-red-100 border border-red-200 text-red-700 text-sm">
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded-xl border border-gray-100 space-y-5"
      >
        {/* Doctor selection process*/}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Doctor
          </label>
          <select
            {...register("doctorId")}
            className={inputClass}
            defaultValue=""
          >
            <option value="">
              {doctorsLoading ? "Loading Doctors..." : "Select a doctor"}
            </option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.user?.name ?? "Doctor"}
                {d.department?.name ? `(${d.department.name})` : ""}
              </option>
            ))}
          </select>
          {!doctorsLoading && doctors.length === 0 && (
            <p className="mt-1 text-xs text-gray-600">
              No doctors available for booking right now!!
            </p>
          )}
          {errors.doctorId && (
            <p className="mt-1 text-xs text-red-600">
              {errors.doctorId.message}
            </p>
          )}
        </div>

        {/* date and time */}
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">
            Date and Time
          </label>
          <input
            {...register("scheduleAt")}
            type="datetime-local"
            min={toLocalInputValue(new Date())}
            className={inputClass}
          />
          {errors.scheduleAt && (
            <p className="mt-1 text-xs text-red-600">
              {errors.scheduleAt.message}
            </p>
          )}
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">
            Duration
          </label>
          <select {...register("duration")} className={inputClass}>
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1 hour 30 minutes</option>
            <option value="120">2 hours</option>
          </select>
        </div>

        {/* Reason */}
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">
            Reason for visit
          </label>
          <input
            {...register("reason")}
            type="text"
            placeholder="e.g. Annual checkup"
            className={inputClass}
          />
          {errors.reason && (
            <p className="mt-1 text-xs text-red-600">{errors.reason.message}</p>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <textarea
            {...register("notes")}
            rows={3}
            className={inputClass}
            placeholder="Anything the doctor should know beforehand"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || doctorsLoading}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-medium py-2.5 rounded-lg text-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting && <Loader2 size={18} className="animate-spin" />}
          {isSubmitting ? "Booking..." : "Book Appointment"}
        </button>
      </form>
    </div>
  );
}
