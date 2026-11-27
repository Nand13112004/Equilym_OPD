package com.opd.repository;

import com.opd.model.Consultation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    Optional<Consultation> findByAppointmentId(Long appointmentId);
    List<Consultation> findByAppointmentPatientIdAndCompletedTrueOrderByCompletedAtDesc(Long patientId);
}
