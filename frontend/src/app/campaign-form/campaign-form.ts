import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CampaignService } from '../services/campaign.service';

const campaignNameValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const name = typeof control.value === 'string' ? control.value.trim() : '';

  if (!name) {
    return { required: true };
  }
  if (name.length > 120) {
    return { maxlength: true };
  }
  if (/[\u0000-\u001f\u007f-\u009f<>]/u.test(name)) {
    return { invalidCharacters: true };
  }

  return null;
};

const campaignDatesValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const startDate = control.get('startDate')?.value;
  const endDate = control.get('endDate')?.value;
  const errors: ValidationErrors = {};

  if (
    typeof startDate === 'string' &&
    startDate &&
    startDate < localDateString(new Date())
  ) {
    errors['startDateInPast'] = true;
  }
  if (
    typeof startDate === 'string' &&
    startDate &&
    typeof endDate === 'string' &&
    endDate &&
    endDate < startDate
  ) {
    errors['endDateNotAfterStart'] = true;
  }

  return Object.keys(errors).length ? errors : null;
};

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-campaign-form',
  styleUrl: './campaign-form.css',
  templateUrl: './campaign-form.html',
})
export class CampaignForm {
  private readonly campaignService = inject(CampaignService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  protected readonly today = localDateString(new Date());
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly apiErrors = signal<Record<string, string[]>>({});
  protected readonly form = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [campaignNameValidator],
      }),
      startDate: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      endDate: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [campaignDatesValidator] },
  );

  protected get endDateMinimum(): string {
    const startDate = this.form.controls.startDate.value;
    return startDate || this.today;
  }

  protected fieldErrors(field: string): string[] {
    return this.apiErrors()[field] ?? [];
  }

  protected create(): void {
    this.errorMessage.set(null);
    this.apiErrors.set({});

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set(
        'Please correct the highlighted fields before creating your campaign.',
      );
      return;
    }

    const { name, startDate, endDate } = this.form.getRawValue();
    this.saving.set(true);
    this.campaignService
      .create({
        name: name.trim(),
        startDate: localDateTimeOffset(startDate, false),
        endDate: localDateTimeOffset(endDate, true),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (campaign) => {
          this.saving.set(false);
          void this.router.navigate(['/campaigns', campaign.id]);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.handleError(error);
        },
      });
  }

  private handleError(error: unknown): void {
    if (!(error instanceof HttpErrorResponse)) {
      throw error;
    }

    const body = error.error;
    if (body && typeof body === 'object' && 'errors' in body) {
      const entries = body['errors'];
      if (entries && typeof entries === 'object') {
        const errors: Record<string, string[]> = {};
        for (const [field, messages] of Object.entries(entries)) {
          if (Array.isArray(messages)) {
            errors[field.charAt(0).toLowerCase() + field.slice(1)] =
              messages.filter(
                (message): message is string => typeof message === 'string',
              );
          }
        }
        this.apiErrors.set(errors);
        this.errorMessage.set('Please review the highlighted fields.');
        return;
      }
    }

    if (body && typeof body === 'object' && 'detail' in body) {
      const detail = body['detail'];
      if (typeof detail === 'string') {
        this.errorMessage.set(detail);
        return;
      }
    }

    this.errorMessage.set(
      'Unable to create the campaign. Please try again.',
    );
  }
}

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function localDateTimeOffset(date: string, endOfDay: boolean): string {
  const [year, month, day] = date.split('-').map(Number);
  const localDate = new Date(
    year,
    month - 1,
    day,
    endOfDay ? 23 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 999 : 0,
  );
  const offset = -localDate.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
  const minutes = String(Math.abs(offset) % 60).padStart(2, '0');
  const datePart = [
    localDate.getFullYear(),
    String(localDate.getMonth() + 1).padStart(2, '0'),
    String(localDate.getDate()).padStart(2, '0'),
  ].join('-');
  const timePart = [
    String(localDate.getHours()).padStart(2, '0'),
    String(localDate.getMinutes()).padStart(2, '0'),
    String(localDate.getSeconds()).padStart(2, '0'),
  ].join(':');
  const milliseconds = String(localDate.getMilliseconds()).padStart(3, '0');

  return `${datePart}T${timePart}.${milliseconds}${sign}${hours}:${minutes}`;
}
