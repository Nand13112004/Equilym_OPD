package com.opd.service;

import com.opd.dto.AppointmentRequest;
import com.opd.model.*;
import com.opd.repository.*;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AppointmentService {
    private final AppointmentRepository appointments;
    private final PatientRepository patients;
    private final DoctorRepository doctors;

    public AppointmentService(AppointmentRepository a, PatientRepository p, DoctorRepository d) {
        this.appointments = a; this.patients = p; this.doctors = d;
    }

    public Appointment book(AppointmentRequest req) {
        Patient patient = patients.findById(req.getPatientId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));
        Doctor doctor = doctors.findById(req.getDoctorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));
        Appointment ap = new Appointment();
        ap.setPatient(patient);
        ap.setDoctor(doctor);
        ap.setAppointmentTime(req.getAppointmentTime());
        ap.setStatus(AppointmentStatus.BOOKED);
        return appointments.save(ap);
    }

    public List<Appointment> today() {
        LocalDate today = LocalDate.now();
        return appointments.findByAppointmentTimeBetweenOrderByAppointmentTimeAsc(
                today.atStartOfDay(), today.plusDays(1).atStartOfDay().minusNanos(1));
    }

    public List<Appointment> all() {
        return appointments.findAllByOrderByAppointmentTimeAsc();
    }
}
