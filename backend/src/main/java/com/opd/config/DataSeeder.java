package com.opd.config;

import com.opd.model.Doctor;
import com.opd.repository.DoctorRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedDoctors(DoctorRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.save(new Doctor("Dr. Anita Sharma", "General Physician"));
                repo.save(new Doctor("Dr. Rahul Mehta", "Pediatrics"));
                repo.save(new Doctor("Dr. Priya Nair", "Orthopedics"));
            }
        };
    }
}
