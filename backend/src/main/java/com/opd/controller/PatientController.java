package com.opd.controller;

import com.opd.model.Consultation;
import com.opd.model.Patient;
import com.opd.service.ConsultationService;
import com.opd.service.PatientService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients")
public class PatientController {
    private final PatientService patients;
    private final ConsultationService consultations;

    public PatientController(PatientService p, ConsultationService c) { this.patients = p; this.consultations = c; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Patient register(@Valid @RequestBody Patient patient) { return patients.register(patient); }

    @GetMapping
    public List<Patient> list(@RequestParam(required = false) String q) { return patients.list(q); }

    @GetMapping("/{id}/consultations")
    public List<Consultation> completedConsultations(@PathVariable Long id) {
        return consultations.completedForPatient(id);
    }
}
