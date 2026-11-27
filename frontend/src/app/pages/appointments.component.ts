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
    <header class="page-header">
      <div>
        <p class="eyebrow">Scheduling</p>
        <h1>Appointments</h1>
        <p class="page-description">Book visits and keep track of the clinic schedule.</p>
      </div>
    </header>
    <div class="grid">
      <section class="panel">
        <div class="section-heading">
          <div>
            <h2>Book an appointment</h2>
            <p class="section-description">Choose a patient, doctor, and visit time.</p>
          </div>
        </div>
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
          <button class="primary" [disabled]="f.invalid || booking">{{ booking ? 'Booking…' : 'Book appointment' }}</button>
          @if (error) { <p class="msg error" role="alert">{{ error }}</p> }
          @if (success) { <p class="msg ok" role="status">{{ success }}</p> }
        </form>
        @if (patients.length === 0) { <p class="hint">No patients yet. Register a patient first to book a visit.</p> }
      </section>

      <section class="panel wide">
        <div class="panel-heading">
          <div>
            <h2>{{ activeTab === 'today' ? "Today's appointments" : 'All appointments' }}</h2>
            <p class="section-description">{{ activeTab === 'today' ? 'Visits scheduled for today.' : 'Every visit in appointment-time order.' }}</p>
          </div>
          <div class="appointment-tabs" role="tablist" aria-label="Appointment list">
            <button type="button" role="tab" [attr.aria-selected]="activeTab === 'today'" [class.active]="activeTab === 'today'" (click)="selectTab('today')">Today's appointments</button>
            <button type="button" role="tab" [attr.aria-selected]="activeTab === 'all'" [class.active]="activeTab === 'all'" (click)="selectTab('all')">All appointments</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>{{ activeTab === 'all' ? 'Date & time' : 'Time' }}</th><th>Patient</th><th>Doctor</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @if (appointmentsLoading) {
                <tr><td colspan="5" class="empty">Loading appointments…</td></tr>
              } @else if (appointmentsError) {
                <tr><td colspan="5" class="empty" role="alert">{{ appointmentsError }}</td></tr>
              } @else {
                @for (a of visibleAppointments; track a.id) {
                  <tr>
                    <td>{{ a.appointmentTime | date:(activeTab === 'all' ? 'MMM d, y, h:mm a' : 'shortTime') }}</td>
                    <td><strong>{{ a.patient.name }}</strong></td>
                    <td>{{ a.doctor.name }}</td>
                    <td><span class="tag" [class.done]="a.status === 'COMPLETED'">{{ a.status === 'COMPLETED' ? 'Completed' : 'Booked' }}</span></td>
                    <td>
                      @if (a.status === 'BOOKED') { <a class="link" [routerLink]="['/consultation', a.id]">Start consultation</a> }
                      @else { <span class="hint">Visit complete</span> }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="empty">
                      <span class="empty-title">{{ activeTab === 'today' ? 'No appointments today' : 'No appointments yet' }}</span>
                      {{ activeTab === 'today' ? 'New bookings will appear here.' : 'Appointments will appear here after they are booked.' }}
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  patients: Patient[] = [];
  doctors: Doctor[] = [];
  today: Appointment[] = [];
  allAppointments: Appointment[] = [];
  activeTab: 'today' | 'all' = 'today';
  patientId: number | null = null;
  doctorId: number | null = null;
  time = '';
  error = '';
  success = '';
  appointmentsError = '';
  appointmentsLoading = true;
  booking = false;

  get visibleAppointments(): Appointment[] {
    return this.activeTab === 'today' ? this.today : this.allAppointments;
  }

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.listPatients().subscribe(p => this.patients = p);
    this.api.listDoctors().subscribe(d => this.doctors = d);
    this.loadToday();
  }

  loadToday() {
    this.appointmentsError = '';
    this.appointmentsLoading = true;
    this.api.todaysAppointments().subscribe({
      next: a => { this.today = a; this.appointmentsLoading = false; },
      error: e => { this.appointmentsError = errMsg(e); this.appointmentsLoading = false; }
    });
  }

  loadAll() {
    this.appointmentsError = '';
    this.appointmentsLoading = true;
    this.api.allAppointments().subscribe({
      next: a => { this.allAppointments = a; this.appointmentsLoading = false; },
      error: e => { this.appointmentsError = errMsg(e); this.appointmentsLoading = false; }
    });
  }

  selectTab(tab: 'today' | 'all') {
    this.activeTab = tab;
    if (tab === 'today') this.loadToday();
    else this.loadAll();
  }

  book() {
    this.error = ''; this.success = '';
    this.booking = true;
    this.api.bookAppointment({
      patientId: this.patientId!, doctorId: this.doctorId!,
      appointmentTime: this.time.length === 16 ? this.time + ':00' : this.time
    }).subscribe({
      next: a => {
        this.success = `Booked ${a.patient.name} with ${a.doctor.name}.`;
        this.booking = false;
        if (this.activeTab === 'all') this.loadAll();
        else this.loadToday();
      },
      error: e => { this.error = errMsg(e); this.booking = false; }
    });
  }
}
