import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment, Consultation, ConsultationForm, Doctor, Patient } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  listPatients(q = ''): Observable<Patient[]> {
    let params = new HttpParams();
    if (q.trim()) params = params.set('q', q.trim());
    return this.http.get<Patient[]>('/api/patients', { params });
  }
  addPatient(p: Patient): Observable<Patient> { return this.http.post<Patient>('/api/patients', p); }

  listDoctors(): Observable<Doctor[]> { return this.http.get<Doctor[]>('/api/doctors'); }

  bookAppointment(body: { patientId: number; doctorId: number; appointmentTime: string }): Observable<Appointment> {
    return this.http.post<Appointment>('/api/appointments', body);
  }
  allAppointments(): Observable<Appointment[]> { return this.http.get<Appointment[]>('/api/appointments'); }
  todaysAppointments(): Observable<Appointment[]> { return this.http.get<Appointment[]>('/api/appointments/today'); }

  getConsultation(appointmentId: number): Observable<Consultation | null> {
    return this.http.get<Consultation | null>(`/api/appointments/${appointmentId}/consultation`);
  }
  saveConsultation(appointmentId: number, f: ConsultationForm): Observable<Consultation> {
    return this.http.put<Consultation>(`/api/appointments/${appointmentId}/consultation`, f);
  }
  completeConsultation(appointmentId: number, f: ConsultationForm): Observable<Consultation> {
    return this.http.post<Consultation>(`/api/appointments/${appointmentId}/consultation/complete`, f);
  }
  patientHistory(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`/api/patients/${patientId}/consultations`);
  }
}

export function errMsg(e: any): string {
  return e?.error?.message || 'Something went wrong. Check that the backend is running.';
}
