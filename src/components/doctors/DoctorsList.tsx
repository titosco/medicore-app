"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { doctorService } from "@/services/doctor.service";
import { Doctor } from "@/types/doctor";
import { Pagination } from "@/types/api";
import { set } from "zod/v4";

export default function DoctorsList() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await doctorService.list(page, 12);
        if (!cancelled) {
          setDoctors(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const e = err as { response?: { data?: { error?: string } } };
          setError(e.response?.data?.error || "could not load Doctors!");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
        {pagination && pagination.total > 0 && (
          <p className="text-gray-600 text-sm mt-1">{pagination.total} total</p>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-100 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="p-10 flex justify-center">
          <Loader2 className="animate-spin text-blue-700" size={24} />
        </div>
      ) : doctors.length === 0 && !error ? (
        <p className="p-10 text-center text-sm text-gray-500 bg-white rounded-xl border border-gray-100">
          No doctors yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => (
            <div
              key={d.id}
              className="bg-white p-5 rounded-xl border border-gray-200 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {d.user?.name ?? "Doctor"}
                  </p>
                  <p className="text-xs text-gray-600">
                    {d.department?.name ?? "No department yet"}
                  </p>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
                    d.isAvailable
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {d.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>

              {d.yearsOfExperience > 0 && (
                <p className="text-xs text-gray-600">
                  {d.yearsOfExperience} years of experience
                </p>
              )}

              {d.specialisations && d.specialisations.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {d.specialisations.map((s) => (
                    <span
                      key={s.specialisation.id}
                      className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-xs"
                    >
                      {s.specialisation.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500">
                  No Specialisation Listed
                </p>
              )}

              {d.bio && (
                <p className="text-xs text-gray-600 line-clamp-3">{d.bio}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page <= 1 || isLoading}
            className="flex items-center gap-1 text-sm text-gray-700 disabled:opacity-40"
          >
            <ChevronLeft size={18} /> Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= pagination.totalPages || isLoading}
            className="flex items-center gap-1 text-sm text-gray-700 disabled:opacity-40"
          >
            Next <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
