import {Component} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import {passwordMatchValidator} from '../core/validators/password-match.validator';
import {ValidationErrorsComponent} from '../validation-errors/validation-errors.component';
import {NotificationService} from '../core/services/notification.service';
import {UserService} from '../core/services/user.service';
import {TranslateModule, TranslateService} from '@ngx-translate/core';
import {LanguageService} from '../core/services/language.service';

@Component({
  selector: 'app-register',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    ValidationErrorsComponent,
    NgOptimizedImage,
    TranslateModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  registerForm: FormGroup;


  constructor(
    private fb: FormBuilder,
    private authService: UserService,
    private router: Router,
    private notifyService: NotificationService,
    public languageService: LanguageService,
    private translate: TranslateService
  ) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
      password: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
      confirmPassword: ['', [Validators.required]],
    }, {validators: passwordMatchValidator});

  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          this.notifyService.success(this.translate.instant('AUTH.REGISTER.SUCCESS.REGISTERED'))
          this.authService.login({
            username: this.registerForm.value['username'],
            password: this.registerForm.value['password']
          }).subscribe( () => {
              this.router.navigate(['/home']);
          }
          );
        },
        error: err => {
          if (err.status === 400) {
            this.notifyService.error(this.translate.instant('AUTH.REGISTER.ERRORS.INVALID_DATA'));
          } else if (err.status === 409) {
            this.notifyService.error(this.translate.instant('AUTH.REGISTER.ERRORS.USERNAME_TAKEN'));
          } else {
            this.notifyService.error(this.translate.instant('AUTH.REGISTER.ERRORS.UNEXPECTED_ERROR'));
          }
        }
      });
    }
  }

  switchLanguage(lang: string): void {
    this.languageService.setLanguage(lang);
  }
}
