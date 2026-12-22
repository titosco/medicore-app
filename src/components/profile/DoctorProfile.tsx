"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { doctorService } from "@/services/doctor.service";
import { useAuth } from "@/providers/AuthProvider";
import { string } from "zod/v4";

const profileSchema = z.object({
  licenseNumber: z
    .string()
    .trim()
    .min(1, "Enter your medical license number!")
    .refine(
      (v) => v.toUpperCase() !== "PENDING",
      "Enter your real license number",
    ),
  // a string is here bescause HTML give strings; we can conver to number onsubmit
  yearsOfExperience: z
    .string()
    .regex(/^\d+$/, "Enter a whole number, 0 or more"),
  bio: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

const inputClass =
  "w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white";

const errorMessage = (err: unknown, fallback: string) => {
  const e = err as { response?: { data?: { error?: string } } };
  return e.response?.data?.error || fallback;
};

export default function DoctorProfile() {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [availError, setAvailError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { licenseNumber: "", yearsOfExperience: "0", bio: "" },
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await doctorService.getMe();
        if (cancelled) return;
        const d = res.data;
        reset({
          // "PENDING" is the placeholder forom registeration, so show an empty box
          licenseNumber: d.licenseNumber === "PENDING" ? "" : d.licenseNumber,
          yearsOfExperience: String(d.yearsOfExperience ?? 0),
          bio: d.bio ?? "",
        });
        setIsAvailable(d.isAvailable);
      } catch (err) {
        if (!cancelled)
          setLoadError(errorMessage(err, "Could not load your Profile"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reset]);

  const onSubmit = async (values: ProfileForm) => {
    try {
      setSaving(true);
      setSaveError("");
      setSaved(false);
      await doctorService.updateMe({
        licenseNumber: values.licenseNumber.trim(),
        yearsOfExperience: Number(values.yearsOfExperience),
        bio: (values.bio ?? "").trim(),
      });
      setSaved(true);
      refreshUser().catch(() => {});
    } catch (err) {
      setSaveError(errorMessage(err, "could not save your profile"));
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async () => {
    const next = !isAvailable;
    try {
      setToggling(true);
      setAvailError("");
      await doctorService.setAvailability(next);
      setIsAvailable(next);
    } catch (err) {
      setAvailError(errorMessage(err, "could not change your Availability!"));
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 flex justify-center">
        <Loader2 className="animate-spin text-blue-700" size={24} />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-3 rounded-lg bg-red-100 border border-red-200 text-red-700 text-sm">
        {loadError}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Availability */}
      <div className="bg-white p-5 rounded-xl border border-gray-200">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-900">
              Accepting Appointments
            </p>
            <p className="text-xs text-gray-600 mt-0.5">
              {isAvailable
                ? "Patient and Receptionist can book you if available"
                : "You are hidden from booking and cant be booked."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isAvailable}
            onClick={toggleAvailability}
            disabled={toggling}
            className={`relative w-11 h-6 rounded-full transition disabled:opacity-50 ${
              isAvailable ? "bg-blue-700" : "bg-gray-400"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                isAvailable ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>
        {availError && (
          <p className="mt-2 text-xs text-red-600">{availError}</p>
        )}
      </div>

      {/* Proflie Details */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded-xl border border-gray-200 space-y-5"
      >
        {saveError && (
          <div className="p-3 rounded-lg bg-red-100 border border-red-200 text-red-700 text-sm">
            {saveError}
          </div>
        )}
        {saved && (
          <div className="p-3 rounded-lg bg-green-100 border border-green-200 text-green-800 text-sm">
            Profile Saved!
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">
            Medical License Number
          </label>
          <input
            {...register("licenseNumber")}
            type="text"
            className={inputClass}
          />
          {errors.licenseNumber && (
            <p className="mt-1 text-xs text-red-600">
              {errors.licenseNumber.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">
            Years of Experince
          </label>
          <input
            {...register("yearsOfExperience")}
            type="text"
            min={0}
            step={1}
            className={inputClass}
          />
          {errors.yearsOfExperience && (
            <p className="mt-1 text-xs text-red-600">
              {errors.yearsOfExperience.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">
            Bio <span className="text-gray-500 font-normal">(Optional)</span>
          </label>
          <textarea
            {...register("bio")}
            rows={4}
            className={inputClass}
            placeholder="A short introduction patients will see"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-medium py-2.5 rounded-lg text-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {saving && <Loader2 size={18} className="animate-spin" />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
