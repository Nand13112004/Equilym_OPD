import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errMsg } from '../core/api.service';
import { Patient } from '../core/models';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [FormsModule],
  template: `
    <header class="page-header">
      <div>
        <p class="eyebrow">Front desk</p>
        <h1>Patients</h1>
        <p class="page-description">Register patients and quickly find their details.</p>
      </div>
    </header>
    <div class="grid">
      <section class="panel">
        <div class="section-heading">
          <div>
            <h2>Register a patient</h2>
            <p class="section-description">Add a patient to the clinic directory.</p>
          </div>
        </div>
        <form (ngSubmit)="save()" #f="ngForm">
          <label>Full name
            <input name="name" autocomplete="name" placeholder="e.g. Asha Patel" [(ngModel)]="form.name" required>
          </label>
          <label>Gender
            <select name="gender" [(ngModel)]="form.gender" required>
              <option value="" disabled>Select</option>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </label>
          <label>Age
            <input name="age" type="number" min="0" max="130" inputmode="numeric" placeholder="Age in years" [(ngModel)]="form.age" required>
          </label>
          <label>Phone (10 digits)
            <input name="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="10-digit phone number" [(ngModel)]="form.phone" required pattern="[0-9]{10}" maxlength="10">
          </label>
          <button class="primary" [disabled]="f.invalid || saving">{{ saving ? 'Registering…' : 'Register patient' }}</button>
          @if (error) { <p class="msg error" role="alert">{{ error }}</p> }
          @if (success) { <p class="msg ok" role="status">{{ success }}</p> }
        </form>
        <p class="hint">All fields are required. Phone numbers must contain 10 digits.</p>
      </section>

      <section class="panel wide">
        <div class="section-heading">
          <div>
            <h2>Patient directory</h2>
            <p class="section-description">Search registered patients by name or phone.</p>
          </div>
          <span class="count-pill">{{ patients.length }} {{ patients.length === 1 ? 'patient' : 'patients' }}</span>
        </div>
        <label class="search-label">Search patients
          <input class="search" type="search" aria-label="Search patients by name or phone" placeholder="Enter a name or phone number" [(ngModel)]="query" (ngModelChange)="load()">
        </label>
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Gender</th><th>Age</th><th>Phone</th></tr></thead>
            <tbody>
              @if (loadingPatients) {
                <tr><td colspan="5" class="empty">Loading patients…</td></tr>
              } @else if (listError) {
                <tr><td colspan="5" class="empty">{{ listError }}</td></tr>
              } @else {
                @for (p of patients; track p.id) {
                  <tr><td>{{ p.id }}</td><td><strong>{{ p.name }}</strong></td><td>{{ p.gender }}</td><td>{{ p.age }}</td><td>{{ p.phone }}</td></tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="empty">
                      <span class="empty-title">{{ query ? 'No matching patients' : 'No patients registered yet' }}</span>
                      {{ query ? 'Try another name or phone number.' : 'Register a patient using the form to get started.' }}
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
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  query = '';
  form: Patient = this.blank();
  error = '';
  success = '';
  listError = '';
  loadingPatients = true;
  saving = false;

  constructor(private api: ApiService) {}
  ngOnInit() { this.load(); }

  blank(): Patient { return { name: '', gender: '', age: null, phone: '' }; }

  load() {
    this.loadingPatients = true;
    this.listError = '';
    this.api.listPatients(this.query).subscribe({
      next: p => { this.patients = p; this.loadingPatients = false; },
      error: e => { this.listError = errMsg(e); this.loadingPatients = false; }
    });
  }

  save() {
    this.error = ''; this.success = '';
    this.saving = true;
    this.api.addPatient(this.form).subscribe({
      next: p => {
        this.success = `${p.name} registered (ID ${p.id}).`;
        this.form = this.blank();
        this.saving = false;
        this.load();
      },
      error: e => { this.error = errMsg(e); this.saving = false; }
    });
  }
}
