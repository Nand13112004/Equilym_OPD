import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="top">
      <div class="brand">OPD Desk</div>
      <nav>
        <a routerLink="/patients" routerLinkActive="active">Patients</a>
        <a routerLink="/appointments" routerLinkActive="active">Appointments</a>
        <a routerLink="/consultation" routerLinkActive="active">Consultation</a>
      </nav>
    </header>
    <main><router-outlet /></main>
  `
})
export class AppComponent {}
