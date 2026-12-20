import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  fb = inject(FormBuilder);
  router = inject(Router);
  apiService = inject(ApiService);
  translationService = inject(TranslationService);

  loginForm!: FormGroup;
  loading = false;
  showError = false;
  showPassword = false;

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.loading = true;
    this.showError = false;
    
    const val = this.loginForm.value;
    
    this.apiService.login(val.email, val.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res && res.success && res.token && res.user) {
          localStorage.removeItem('mediaglow_client_token');
          localStorage.removeItem('mediaglow_token');
          localStorage.removeItem('mediaglow_user');
          sessionStorage.removeItem('mediaglow_client_token');
          sessionStorage.removeItem('mediaglow_token');
          sessionStorage.removeItem('mediaglow_user');

          const storage = val.rememberMe ? localStorage : sessionStorage;
          storage.setItem('mediaglow_client_token', res.token);
          storage.setItem('mediaglow_user', JSON.stringify(res.user));
          this.router.navigate(['/controller-dashboard']);
        } else {
          this.showError = true;
        }
      },
      error: () => {
        this.loading = false;
        this.showError = true;
      }
    });
  }
}
