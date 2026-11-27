import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, errMsg } from '../core/api.service';
import { Appointment, Doctor, Patient } from '../core/models';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink],
  template: `
    <h1>Appointments</h1>
    <div class="grid">
      <section class="panel">
        <h2>Book an appointment</h2>
        <form (ngSubmit)="book()" #f="ngForm">
          <label>Patient
            <select name="patientId" [(ngModel)]="patientId" required>
              <option [ngValue]="null" disabled>Select patient</option>
              @for (p of patients; track p.id) { <option [ngValue]="p.id">{{ p.name }} · {{ p.phone }}</option> }
            </select>
          </label>
          <label>Doctor
            <select name="doctorId" [(ngModel)]="doctorId" required>
              <option [ngValue]="null" disabled>Select doctor</option>
              @for (d of doctors; track d.id) { <option [ngValue]="d.id">{{ d.name }} ({{ d.specialization }})</option> }
            </select>
          </label>
          <label>Date and time
            <input name="time" type="datetime-local" [(ngModel)]="time" required>
          </label>
          <button class="primary" [disabled]="f.invalid">Book appointment</button>
          @if (error) { <p class="msg error">{{ error }}</p> }
          @if (success) { <p class="msg ok">{{ success }}</p> }
        </form>
        @if (patients.length === 0) { <p class="hint">No patients yet. Register a patient first.</p> }
      </section>

      <section class="panel wide">
        <h2>Today's appointments</h2>
        <table>
          <thead><tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Status</th><th></th></tr></thead>
          <tbody>
            @for (a of today; track a.id) {
              <tr>
                <td>{{ a.appointmentTime | date:'shortTime' }}</td>
                <td>{{ a.patient.name }}</td>
                <td>{{ a.doctor.name }}</td>
                <td><span class="tag" [class.done]="a.status === 'COMPLETED'">{{ a.status === 'COMPLETED' ? 'Completed' : 'Booked' }}</span></td>
                <td>
                  @if (a.status === 'BOOKED') { <a class="link" [routerLink]="['/consultation', a.id]">Start consultation</a> }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="empty">No appointments today. Book one using the form.</td></tr>
            }
          </tbody>
        </table>
      </section>
    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  patients: Patient[] = [];
  doctors: Doctor[] = [];
  today: Appointment[] = [];
  patientId: number | null = null;
  doctorId: number | null = null;
  time = '';
  error = '';
  success = '';

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.listPatients().subscribe(p => this.patients = p);
    this.api.listDoctors().subscribe(d => this.doctors = d);
    this.loadToday();
  }

  loadToday() {
    this.api.todaysAppointments().subscribe({ next: a => this.today = a, error: e => this.error = errMsg(e) });
  }

  book() {
    this.error = ''; this.success = '';
    this.api.bookAppointment({
      patientId: this.patientId!, doctorId: this.doctorId!,
      appointmentTime: this.time.length === 16 ? this.time + ':00' : this.time
    }).subscribe({
      next: a => { this.success = `Booked ${a.patient.name} with ${a.doctor.name}.`; this.loadToday(); },
      error: e => this.error = errMsg(e)
    });
  }
}
