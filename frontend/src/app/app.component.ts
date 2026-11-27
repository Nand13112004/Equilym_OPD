import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="top">
      <div class="top-inner">
        <a class="brand" routerLink="/patients" aria-label="OPD Desk home">
          <span class="brand-mark" aria-hidden="true">+</span>
          <span class="brand-copy"><strong>OPD Desk</strong><small>Outpatient care</small></span>
        </a>
        <nav aria-label="Primary navigation">
          <a routerLink="/patients" routerLinkActive="active" ariaCurrentWhenActive="page">Patients</a>
          <a routerLink="/appointments" routerLinkActive="active" ariaCurrentWhenActive="page">Appointments</a>
          <a routerLink="/consultation" routerLinkActive="active" ariaCurrentWhenActive="page">Consultation</a>
        </nav>
        <div class="header-note"><span class="header-note-mark" aria-hidden="true"></span>Clinic workspace</div>
      </div>
    </header>
    <main><router-outlet /></main>
    <footer class="footer">OPD Desk <span aria-hidden="true">·</span> Patient care workspace</footer>
  `
})
export class AppComponent {}
