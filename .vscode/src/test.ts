import prisma from "./lib/prisma";
import {
  createPatient,
  getPatient,
  searchPatients,
  updatePatientPhone,
  deletePatient,
} from "./patients";
import { createDoctor, listDoctorsBySpecialty, deleteDoctor } from "./doctors";
import {
  bookAppointment,
  getAppointmentFull,
  getDoctorUpcomingAppointments,
  setAppointmentStatus,
  cancelAllPatientAppointments,
  deleteAppointment,
} from "./appointments";

async function main() {
  console.log("\n-- Patients --------------------------");
  const patient = await createPatient({
    name: "Test Patient",
    email: `test.patient.${Date.now()}@example.com`,
    phone: "9999999999",
  });
  console.log("Created:", patient.name, patient.id);

  const found = await getPatient(patient.id);
  console.log("Found:", found.name);
  const updated = await updatePatientPhone(patient.id, "8888888888");
  console.log("Updated phone:", updated.phone);
  const results = await searchPatients("Test");
  console.log("Search results:", results.length);

  console.log("\n-- Doctors ---------------------------");
  const doctor = await createDoctor({
    name: "Dr. Test",
    specialty: "General Medicine",
    email: `dr.test.${Date.now()}@hospital.io`,
  });
  console.log("Created:", doctor.name, doctor.id);
  const specialists = await listDoctorsBySpecialty("General");
  console.log("General Medicine doctors:", specialists.length);

  console.log("\n-- Appointments ----------------------");
  const appointmentDate = new Date();
  appointmentDate.setDate(appointmentDate.getDate() + 1);
  const appointment = await bookAppointment(
    patient.id,
    doctor.id,
    appointmentDate,
    "Initial consultation",
  );
  console.log("Booked:", appointment.id, "for", appointment.patient.name);
  const full = await getAppointmentFull(appointment.id);
  console.log("Full fetch:", full.patient.name, "with", full.doctor.name);
  const schedule = await getDoctorUpcomingAppointments(doctor.id);
  console.log("Doctor schedule:", schedule.length, "appointment(s)");
  const cancelled = await setAppointmentStatus(appointment.id, "cancelled");
  console.log("Status updated to:", cancelled.status);
  console.log("Cancelled appointments:", await cancelAllPatientAppointments(patient.id));

  console.log("\n-- Cleanup ---------------------------");
  await deleteAppointment(appointment.id);
  await deletePatient(patient.id);
  await deleteDoctor(doctor.id);
  console.log("Test data cleaned up.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
