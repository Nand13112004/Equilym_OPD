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
    <header class="page-header">
      <div>
        <p class="eyebrow">Clinical notes</p>
        <h1>Consultation</h1>
        <p class="page-description">Record visit details and review a patient’s completed consultations.</p>
      </div>
    </header>
    <div class="grid">
      <section class="panel">
        <div class="section-heading">
          <div>
            <h2>Consultation form</h2>
            <p class="section-description">Select an open appointment to continue.</p>
          </div>
        </div>
        <label>Open appointment
          <select [ngModel]="selectedId" (ngModelChange)="select($event)">
            <option [ngValue]="null" disabled>Select appointment</option>
            @for (a of pending; track a.id) {
              <option [ngValue]="a.id">{{ a.appointmentTime | date:'shortTime' }} · {{ a.patient.name }} → {{ a.doctor.name }}</option>
            }
          </select>
        </label>
        @if (pendingLoading) { <p class="hint" role="status">Loading today’s appointments…</p> }
        @else if (pending.length === 0) { <p class="hint">No open appointments today. Book an appointment first.</p> }

        @if (selectedId) {
          @if (consultationLoading) {
            <p class="hint" role="status">Loading saved consultation…</p>
          } @else {
            <form (ngSubmit)="complete()" #f="ngForm">
              <label>Blood pressure <span class="hint">(mmHg)</span>
                <input name="bp" placeholder="e.g. 120/80" [(ngModel)]="form.bloodPressure">
              </label>
              <label>Temperature <span class="hint">(°C)</span>
                <input name="temp" type="number" step="0.1" placeholder="e.g. 37.0" [(ngModel)]="form.temperatureC">
              </label>
              <label>Consultation notes
                <textarea name="notes" rows="5" [(ngModel)]="form.notes" placeholder="Symptoms, assessment, and advice"></textarea>
              </label>
              <p class="hint">Notes are required before you can complete this consultation.</p>
              <div class="form-actions">
                <button type="button" [disabled]="draftSaving || completing" (click)="saveDraft()">{{ draftSaving ? 'Saving…' : 'Save draft' }}</button>
                <button class="primary" [disabled]="!form.notes.trim() || draftSaving || completing">{{ completing ? 'Completing…' : 'Mark complete' }}</button>
              </div>
            </form>
          }
        }
        @if (error) { <p class="msg error" role="alert">{{ error }}</p> }
        @if (success) { <p class="msg ok" role="status">{{ success }}</p> }
      </section>

      <section class="panel wide">
        <div class="section-heading">
          <div>
            <h2>Completed consultations</h2>
            <p class="section-description">Visit history for the selected patient.</p>
          </div>
        </div>
        <label>Patient
          <select [ngModel]="historyPatientId" (ngModelChange)="loadHistory($event)">
            <option [ngValue]="null" disabled>Select patient</option>
            @for (p of patients; track p.id) { <option [ngValue]="p.id">{{ p.name }} · {{ p.phone }}</option> }
          </select>
        </label>
        @if (historyLoading) {
          <p class="hint" role="status">Loading visit history…</p>
        } @else if (historyError) {
          <p class="msg error" role="alert">{{ historyError }}</p>
        } @else if (!historyPatientId) {
          <p class="hint">Choose a patient to view their completed visit history.</p>
        } @else if (history.length === 0) {
          <p class="empty">No completed consultations for this patient yet.</p>
        } @else {
          @for (c of history; track c.id) {
            <article class="note">
              <div class="note-head">
                <strong>{{ c.completedAt | date:'medium' }}</strong>
                <span>{{ c.appointment.doctor.name }}</span>
              </div>
              <div class="vitals">
                <span>BP: {{ c.bloodPressure || '—' }}</span>
                <span>Temp: {{ c.temperatureC ?? '—' }}{{ c.temperatureC !== null ? ' °C' : '' }}</span>
              </div>
              <p>{{ c.notes }}</p>
            </article>
          }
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
  historyError = '';
  pendingLoading = true;
  consultationLoading = false;
  historyLoading = false;
  draftSaving = false;
  completing = false;

  constructor(private api: ApiService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.api.listPatients().subscribe(p => this.patients = p);
    this.loadPending(() => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) this.select(Number(id));
    });
  }

  loadPending(done?: () => void) {
    this.pendingLoading = true;
    this.api.todaysAppointments().subscribe({
      next: a => { this.pending = a.filter(x => x.status === 'BOOKED'); this.pendingLoading = false; done?.(); },
      error: e => { this.error = errMsg(e); this.pendingLoading = false; }
    });
  }

  select(id: number) {
    this.selectedId = id; this.error = ''; this.success = '';
    this.form = { bloodPressure: '', temperatureC: null, notes: '' };
    this.consultationLoading = true;
    this.api.getConsultation(id).subscribe({
      next: c => {
        if (c) this.form = { bloodPressure: c.bloodPressure ?? '', temperatureC: c.temperatureC, notes: c.notes ?? '' };
        this.consultationLoading = false;
      },
      error: e => { this.error = errMsg(e); this.consultationLoading = false; }
    });
    const ap = this.pending.find(a => a.id === id);
    if (ap?.patient.id) this.loadHistory(ap.patient.id);
  }

  loadHistory(patientId: number) {
    this.historyPatientId = patientId;
    this.historyError = '';
    this.historyLoading = true;
    this.api.patientHistory(patientId).subscribe({
      next: h => { this.history = h; this.historyLoading = false; },
      error: e => { this.historyError = errMsg(e); this.historyLoading = false; }
    });
  }

  saveDraft() {
    this.error = ''; this.success = '';
    this.draftSaving = true;
    this.api.saveConsultation(this.selectedId!, this.form).subscribe({
      next: () => { this.success = 'Draft saved.'; this.draftSaving = false; },
      error: e => { this.error = errMsg(e); this.draftSaving = false; }
    });
  }

  complete() {
    this.error = ''; this.success = '';
    this.completing = true;
    const patientId = this.pending.find(a => a.id === this.selectedId)?.patient.id;
    this.api.completeConsultation(this.selectedId!, this.form).subscribe({
      next: () => {
        this.success = 'Consultation completed.';
        this.completing = false;
        this.selectedId = null;
        this.router.navigate(['/consultation']);
        this.loadPending();
        if (patientId) this.loadHistory(patientId);
      },
      error: e => { this.error = errMsg(e); this.completing = false; }
    });
  }
}
