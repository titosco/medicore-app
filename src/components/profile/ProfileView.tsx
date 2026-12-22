"use client";

import { useAuth } from "@/providers/AuthProvider";
import DoctorProfile from "./DoctorProfile";

export default function ProfileView() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">
          {user.name}. {user.email}
        </p>
      </div>

      {user.role === "DOCTOR" ? (
        <DoctorProfile />
      ) : (
        <div className="bg-white p-5 rounded-xl border border-gray-200 text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Name</span>
            <span className="text-gray-900">{user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Email</span>
            <span className="text-gray-900">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Role</span>
            <span className="text-gray-900">{user.role}</span>
          </div>
        </div>
      )}
    </div>
  );
}
