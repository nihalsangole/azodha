import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-doctor-dashboard',
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.scss'],
})
export class DoctorDashboardComponent implements OnInit {
  user: any;
  doctorId = '';
  upcoming: any[] = [];

  notePatientId = '';
  noteAppointmentId = '';
  noteTitle = '';
  noteContent = '';

  loadingAppointments = false;
  creatingNote = false;
  error: string | null = null;
  noteMessage: string | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.user = this.api.getCurrentUser();
    console.log('doctor dashboard user', this.user);
  }

  loadAppointments() {
    if (!this.doctorId) {
      this.error = 'Please enter a doctor id.';
      return;
    }

    this.error = null;
    this.loadingAppointments = true;
    console.log('loading upcoming appointments for doctor', this.doctorId);

    this.api.getDoctorUpcomingAppointments(this.doctorId).subscribe({
      next: (data) => {
        console.log('doctor upcoming appointments', data);
        this.upcoming = data || [];
      },
      error: (err) => {
        console.log('failed to load doctor appointments', err);
        this.error =
          (err && err.error && err.error.message) ||
          'Could not load appointments';
        this.loadingAppointments = false;
      },
      complete: () => {
        this.loadingAppointments = false;
      },
    });
  }

  createNote() {
    this.noteMessage = null;
    this.error = null;

    if (!this.notePatientId || !this.noteAppointmentId || !this.noteTitle) {
      this.error = 'Note needs patient id, appointment id and a title.';
      return;
    }

    const body = {
      patientId: this.notePatientId,
      appointmentId: this.noteAppointmentId,
      // backend CreateNoteDto expects doctorId, so I just use the current user id here
      doctorId: this.user && this.user.id ? this.user.id : this.doctorId,
      title: this.noteTitle,
      content: this.noteContent || '',
      type: 'clinical',
    };

    console.log('creating note payload', body);
    this.creatingNote = true;

    this.api.createClinicalNote(body).subscribe({
      next: (res) => {
        console.log('note created', res);
        this.noteMessage = 'Note created succesfully.';
      },
      error: (err) => {
        console.log('failed to create note', err);
        this.error =
          (err && err.error && err.error.message) || 'Could not create note';
        this.creatingNote = false;
      },
      complete: () => {
        this.creatingNote = false;
      },
    });
  }
}
