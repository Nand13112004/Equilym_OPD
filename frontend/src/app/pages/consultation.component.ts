import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, errMsg } from '../core/api.service';
import { Appointment, Consultation, ConsultationForm, Patient } from '../core/models';

@Component({
  selector: 'app-consultation',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <h1>Consultation</h1>
    <div class="grid">
      <section class="panel">
        <h2>Consultation form</h2>
        <label>Today's appointment
          <select [ngModel]="selectedId" (ngModelChange)="select($event)">
            <option [ngValue]="null" disabled>Select appointment</option>
            @for (a of pending; track a.id) {
              <option [ngValue]="a.id">{{ a.appointmentTime | date:'shortTime' }} · {{ a.patient.name }} → {{ a.doctor.name }}</option>
            }
          </select>
        </label>
        @if (pending.length === 0) { <p class="hint">No open appointments today. Book one first.</p> }

        @if (selectedId) {
          <form (ngSubmit)="complete()" #f="ngForm">
            <label>Blood pressure (mmHg)
              <input name="bp" placeholder="120/80" [(ngModel)]="form.bloodPressure">
            </label>
            <label>Temperature (°C)
              <input name="temp" type="number" step="0.1" [(ngModel)]="form.temperatureC">
            </label>
            <label>Notes
              <textarea name="notes" rows="5" [(ngModel)]="form.notes" placeholder="Symptoms, diagnosis, advice"></textarea>
            </label>
            <div class="row">
              <button type="button" (click)="saveDraft()">Save draft</button>
              <button class="primary" [disabled]="!form.notes.trim()">Mark complete</button>
            </div>
          </form>
        }
        @if (error) { <p class="msg error">{{ error }}</p> }
        @if (success) { <p class="msg ok">{{ success }}</p> }
      </section>

      <section class="panel wide">
        <h2>Completed consultations</h2>
        <label>Patient
          <select [ngModel]="historyPatientId" (ngModelChange)="loadHistory($event)">
            <option [ngValue]="null" disabled>Select patient</option>
            @for (p of patients; track p.id) { <option [ngValue]="p.id">{{ p.name }} · {{ p.phone }}</option> }
          </select>
        </label>
        @for (c of history; track c.id) {
          <article class="note">
            <div class="note-head">
              <strong>{{ c.completedAt | date:'medium' }}</strong>
              <span>{{ c.appointment.doctor.name }}</span>
            </div>
            <div class="vitals">
              <span>BP: {{ c.bloodPressure || '—' }}</span>
              <span>Temp: {{ c.temperatureC ?? '—' }}</span>
            </div>
            <p>{{ c.notes }}</p>
          </article>
        } @empty {
          @if (historyPatientId) { <p class="empty">No completed consultations for this patient yet.</p> }
        }
      </section>
    </div>
  `
})
export class ConsultationComponent implements OnInit {
  pending: Appointment[] = [];
  patients: Patient[] = [];
  history: Consultation[] = [];
  selectedId: number | null = null;
  historyPatientId: number | null = null;
  form: ConsultationForm = { bloodPressure: '', temperatureC: null, notes: '' };
  error = '';
  success = '';

  constructor(private api: ApiService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.api.listPatients().subscribe(p => this.patients = p);
    this.loadPending(() => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) this.select(Number(id));
    });
  }

  loadPending(done?: () => void) {
    this.api.todaysAppointments().subscribe({
      next: a => { this.pending = a.filter(x => x.status === 'BOOKED'); done?.(); },
      error: e => this.error = errMsg(e)
    });
  }

  select(id: number) {
    this.selectedId = id; this.error = ''; this.success = '';
    this.form = { bloodPressure: '', temperatureC: null, notes: '' };
    this.api.getConsultation(id).subscribe(c => {
      if (c) this.form = { bloodPressure: c.bloodPressure ?? '', temperatureC: c.temperatureC, notes: c.notes ?? '' };
    });
    const ap = this.pending.find(a => a.id === id);
    if (ap?.patient.id) this.loadHistory(ap.patient.id);
  }

  loadHistory(patientId: number) {
    this.historyPatientId = patientId;
    this.api.patientHistory(patientId).subscribe(h => this.history = h);
  }

  saveDraft() {
    this.error = ''; this.success = '';
    this.api.saveConsultation(this.selectedId!, this.form).subscribe({
      next: () => this.success = 'Draft saved.',
      error: e => this.error = errMsg(e)
    });
  }

  complete() {
    this.error = ''; this.success = '';
    const patientId = this.pending.find(a => a.id === this.selectedId)?.patient.id;
    this.api.completeConsultation(this.selectedId!, this.form).subscribe({
      next: () => {
        this.success = 'Consultation completed.';
        this.selectedId = null;
        this.router.navigate(['/consultation']);
        this.loadPending();
        if (patientId) this.loadHistory(patientId);
      },
      error: e => this.error = errMsg(e)
    });
  }
}
