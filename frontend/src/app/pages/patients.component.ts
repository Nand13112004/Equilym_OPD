import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errMsg } from '../core/api.service';
import { Patient } from '../core/models';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [FormsModule],
  template: `
    <h1>Patients</h1>
    <div class="grid">
      <section class="panel">
        <h2>Register a patient</h2>
        <form (ngSubmit)="save()" #f="ngForm">
          <label>Full name
            <input name="name" [(ngModel)]="form.name" required>
          </label>
          <label>Gender
            <select name="gender" [(ngModel)]="form.gender" required>
              <option value="" disabled>Select</option>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </label>
          <label>Age
            <input name="age" type="number" min="0" max="130" [(ngModel)]="form.age" required>
          </label>
          <label>Phone (10 digits)
            <input name="phone" [(ngModel)]="form.phone" required pattern="[0-9]{10}" maxlength="10">
          </label>
          <button class="primary" [disabled]="f.invalid">Register patient</button>
          @if (error) { <p class="msg error">{{ error }}</p> }
          @if (success) { <p class="msg ok">{{ success }}</p> }
        </form>
      </section>

      <section class="panel wide">
        <h2>Patient list</h2>
        <input class="search" placeholder="Search by name or phone" [(ngModel)]="query" (ngModelChange)="load()">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Gender</th><th>Age</th><th>Phone</th></tr></thead>
          <tbody>
            @for (p of patients; track p.id) {
              <tr><td>{{ p.id }}</td><td>{{ p.name }}</td><td>{{ p.gender }}</td><td>{{ p.age }}</td><td>{{ p.phone }}</td></tr>
            } @empty {
              <tr><td colspan="5" class="empty">No patients found. Register one using the form.</td></tr>
            }
          </tbody>
        </table>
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

  constructor(private api: ApiService) {}
  ngOnInit() { this.load(); }

  blank(): Patient { return { name: '', gender: '', age: null, phone: '' }; }

  load() {
    this.api.listPatients(this.query).subscribe({
      next: p => this.patients = p,
      error: e => this.error = errMsg(e)
    });
  }

  save() {
    this.error = ''; this.success = '';
    this.api.addPatient(this.form).subscribe({
      next: p => { this.success = `${p.name} registered (ID ${p.id}).`; this.form = this.blank(); this.load(); },
      error: e => this.error = errMsg(e)
    });
  }
}
