import RoleGuard from "@/components/RoleGuard";
import BookAppointmentForm from "@/components/appointments/BookAppointmentForm";

export default function NewAppointmentPage() {
  // RECEPTIONIST will in added once it has been when the its role is added to the system with the patient id

  return (
    <RoleGuard allowed={["PATIENT"]}>
      <BookAppointmentForm />
    </RoleGuard>
  );
}
