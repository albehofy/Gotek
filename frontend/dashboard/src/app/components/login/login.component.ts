import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { InputTextModule } from 'primeng/inputtext';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, InputTextModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  fb = inject(FormBuilder);
  router = inject(Router);
  apiService = inject(ApiService);
  toastService = inject(ToastService);

  websiteUrl = environment.websiteUrl;
  loginForm!: FormGroup;
  loading = false;
  showPassword = false;

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', Validators.required],
      password: ['', Validators.required],
      rememberMe: [true]
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  private clearAuthStorage() {
    localStorage.removeItem('mediaglow_client_token');
    localStorage.removeItem('mediaglow_token');
    localStorage.removeItem('mediaglow_user');
    sessionStorage.removeItem('mediaglow_client_token');
    sessionStorage.removeItem('mediaglow_token');
    sessionStorage.removeItem('mediaglow_user');
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.toastService.warning('يرجى كتابة البريد الإلكتروني وكلمة المرور بشكل صحيح');
      return;
    }

    this.loading = true;
    const val = this.loginForm.value;

    this.apiService.login(val.email, val.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res && res.success && res.token && res.user) {
          this.clearAuthStorage();
          const storage = val.rememberMe ? localStorage : sessionStorage;
          storage.setItem('mediaglow_client_token', res.token);
          storage.setItem('mediaglow_user', JSON.stringify(res.user));

          this.toastService.success(`مرحباً بك مجدداً ${res.user.name || ''}!`, 'تم تسجيل الدخول بنجاح');
          const user = res.user;
          if (user.role === 'client') {
            this.router.navigate(['/client-portal']);
          } else if (user.role === 'employee' || user.role === 'department_manager') {
            this.router.navigate(['/tasks']);
          } else if (user.role === 'account_manager') {
            this.router.navigate(['/finance']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        } else {
          this.clearAuthStorage();
          this.toastService.error(res?.message || 'بيانات الدخول غير صحيحة، يرجى التأكد من البريد وكلمة المرور');
        }
      },
      error: (err) => {
        this.loading = false;
        this.clearAuthStorage();
        this.toastService.error(err.error?.message || err.message || 'بيانات الدخول غير صحيحة، يرجى التأكد من البيانات');
      }
    });
  }
}
