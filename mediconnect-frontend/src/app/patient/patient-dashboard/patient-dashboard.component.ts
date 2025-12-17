import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.scss'],
})
export class PatientDashboardComponent implements OnInit {
  user: any;
  patientId = '';
  upcoming: any[] = [];
  loading = false;
  error: string | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.user = this.api.getCurrentUser();
    console.log('patient dashboard user', this.user);
  }

  loadAppointments() {
    if (!this.patientId) {
      this.error = 'Please enter a patient id (for now I am not auto-loading it).';
      return;
    }

    this.error = null;
    this.loading = true;
    console.log('loading upcoming appointments for patient', this.patientId);

    this.api.getPatientUpcomingAppointments(this.patientId).subscribe({
      next: (data) => {
        console.log('upcoming appointments', data);
        this.upcoming = data || [];
      },
      error: (err) => {
        console.log('failed to load appointments', err);
        this.error =
          (err && err.error && err.error.message) ||
          'Could not load appointments';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }
}
