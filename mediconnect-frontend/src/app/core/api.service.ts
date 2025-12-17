import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';

interface LoginResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  // keeping this hard coded is fine for now, I just want it working locally
  private baseUrl = 'http://localhost:5000';
  private tokenKey = 'mc_token';
  private userKey = 'mc_user';

  constructor(private http: HttpClient) {}

  signIn(email: string, password: string): Observable<LoginResponse> {
    const url = `${this.baseUrl}/auth/sign-in`;
    const body = { email, password };
    console.log('calling sign-in api', body);

    // backend wraps the result as { success, data, meta }, so I just unwrap it in a lazy way
    return this.http.post<any>(url, body).pipe(
      tap((res) => {
        console.log('login response', res);
        const data: LoginResponse = res && res.data ? res.data : res;
        if (data && data.accessToken) {
          localStorage.setItem(this.tokenKey, data.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(data.user));
        }
      }),
      map((res) => (res && res.data ? res.data : res))
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getCurrentUser(): any {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.log('failed to parse stored user', e);
      return null;
    }
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    console.log('logging out');
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  private authHeaders(): HttpHeaders {
    const token = this.getToken();
    if (!token) {
      return new HttpHeaders();
    }
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  getProfile(): Observable<any> {
    const url = `${this.baseUrl}/auth/profile`;
    return this.http.get(url, { headers: this.authHeaders() });
  }

  // patient helpers
  getPatientUpcomingAppointments(patientId: string): Observable<any[]> {
    const url = `${this.baseUrl}/appointments/patient/${patientId}/upcoming`;
    return this.http.get<any>(url, { headers: this.authHeaders() }).pipe(
      tap((res) => console.log('patient upcoming raw', res)),
      map((res) => (res && res.data ? res.data : res))
    );
  }

  // doctor helpers
  getDoctorUpcomingAppointments(doctorId: string): Observable<any[]> {
    const url = `${this.baseUrl}/appointments/doctor/${doctorId}/upcoming`;
    return this.http.get<any>(url, { headers: this.authHeaders() }).pipe(
      tap((res) => console.log('doctor upcoming raw', res)),
      map((res) => (res && res.data ? res.data : res))
    );
  }

  createClinicalNote(payload: any): Observable<any> {
    const url = `${this.baseUrl}/notes`;
    console.log('creating note', payload);
    return this.http
      .post<any>(url, payload, { headers: this.authHeaders() })
      .pipe(tap((res) => console.log('note create response', res)));
  }
}
