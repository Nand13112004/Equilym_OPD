package com.opd.controller;

import com.opd.dto.AppointmentRequest;
import com.opd.dto.ConsultationRequest;
import com.opd.model.Appointment;
import com.opd.model.Consultation;
import com.opd.service.AppointmentService;
import com.opd.service.ConsultationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
    private final AppointmentService appointments;
    private final ConsultationService consultations;

    public AppointmentController(AppointmentService a, ConsultationService c) { this.appointments = a; this.consultations = c; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Appointment book(@Valid @RequestBody AppointmentRequest req) { return appointments.book(req); }

    @GetMapping
    public List<Appointment> all() { return appointments.all(); }

    @GetMapping("/today")
    public List<Appointment> today() { return appointments.today(); }

    // ---- Consultation endpoints (nested under appointment) ----
    @GetMapping("/{id}/consultation")
    public Consultation getConsultation(@PathVariable Long id) { return consultations.get(id); }

    @PutMapping("/{id}/consultation")
    public Consultation saveConsultation(@PathVariable Long id, @RequestBody ConsultationRequest req) {
        return consultations.save(id, req);
    }

    @PostMapping("/{id}/consultation/complete")
    public Consultation completeConsultation(@PathVariable Long id, @RequestBody ConsultationRequest req) {
        return consultations.complete(id, req);
    }
}
