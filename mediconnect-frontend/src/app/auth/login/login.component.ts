import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  error: string | null = null;

  constructor(
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  login() {
    console.log('login form submitted', this.email);
    this.error = null;
    this.loading = true;

    this.api.signIn(this.email, this.password).subscribe({
      next: () => {
        const user = this.api.getCurrentUser();
        console.log('login ok, user', user);

        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl) {
          this.router.navigateByUrl(returnUrl);
          return;
        }

        // quick and dirty redirect based on role
        if (user && user.role === 'doctor') {
          this.router.navigate(['/doctor']);
        } else {
          this.router.navigate(['/patient']);
        }
      },
      error: (err) => {
        console.log('login failed', err);
        this.loading = false;
        this.error =
          (err && err.error && err.error.message) ||
          'Login failed, please check email/password';
      },
      complete: () => {
        this.loading = false;
      },
    });
  }
}
