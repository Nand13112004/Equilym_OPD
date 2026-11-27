package com.opd.controller;

import com.opd.model.Doctor;
import com.opd.repository.DoctorRepository;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {
    private final DoctorRepository doctors;
    public DoctorController(DoctorRepository doctors) { this.doctors = doctors; }

    @GetMapping
    public List<Doctor> list() { return doctors.findAll(); }
}
