import RoleGuard from "@/components/RoleGuard";
import DoctorsList from "@/components/doctors/DoctorsList";

export default function DoctorsPage() {
  return (
    <RoleGuard allowed={["RECEPTIONIST", "ADMIN"]}>
      <DoctorsList />
    </RoleGuard>
  );
}
