package com.opd.service;

import com.opd.model.Patient;
import com.opd.repository.PatientRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PatientService {
    private final PatientRepository repo;
    public PatientService(PatientRepository repo) { this.repo = repo; }

    public Patient register(Patient p) {
        p.setId(null);
        p.setName(p.getName().trim());
        return repo.save(p);
    }

    /** Lists all patients, or filters by name/phone when q is given. */
    public List<Patient> list(String q) {
        if (q == null || q.isBlank()) return repo.findAll();
        String term = q.trim();
        return repo.findByNameContainingIgnoreCaseOrPhoneContaining(term, term);
    }
}
