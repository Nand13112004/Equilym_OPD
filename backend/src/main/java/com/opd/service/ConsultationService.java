package com.opd.service;

import com.opd.dto.ConsultationRequest;
import com.opd.model.*;
import com.opd.repository.*;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ConsultationService {
    private final ConsultationRepository consultations;
    private final AppointmentRepository appointments;

    public ConsultationService(ConsultationRepository c, AppointmentRepository a) {
        this.consultations = c; this.appointments = a;
    }

    public Consultation get(Long appointmentId) {
        return consultations.findByAppointmentId(appointmentId).orElse(null);
    }

    /** Create or update the consultation draft for an appointment. */
    @Transactional
    public Consultation save(Long appointmentId, ConsultationRequest req) {
        Consultation c = loadOrCreate(appointmentId);
        if (c.isCompleted())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Consultation is already completed");
        c.setBloodPressure(req.getBloodPressure());
        c.setTemperatureC(req.getTemperatureC());
        c.setNotes(req.getNotes());
        return consultations.save(c);
    }

    /** Save the latest values and mark the consultation + appointment as completed. */
    @Transactional
    public Consultation complete(Long appointmentId, ConsultationRequest req) {
        if (req.getNotes() == null || req.getNotes().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Notes are required to complete a consultation");
        Consultation c = save(appointmentId, req);
        c.setCompleted(true);
        c.setCompletedAt(LocalDateTime.now());
        Appointment ap = c.getAppointment();
        ap.setStatus(AppointmentStatus.COMPLETED);
        appointments.save(ap);
        return consultations.save(c);
    }

    public List<Consultation> completedForPatient(Long patientId) {
        return consultations.findByAppointmentPatientIdAndCompletedTrueOrderByCompletedAtDesc(patientId);
    }

    private Consultation loadOrCreate(Long appointmentId) {
        return consultations.findByAppointmentId(appointmentId).orElseGet(() -> {
            Appointment ap = appointments.findById(appointmentId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
            Consultation c = new Consultation();
            c.setAppointment(ap);
            return c;
        });
    }
}
