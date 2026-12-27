import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiError, ApiService } from '../core/api.service';
import { portfolio } from '../core/content';
import { InboxService } from '../core/inbox.service';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

/** Laid out like a check. Sends through Web3Forms or the .NET API, or opens the visitor's email app. */
@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  private readonly inbox = inject(InboxService);
  private readonly api = inject(ApiService);
  protected readonly canSend = computed(() => this.inbox.available() || this.api.available());
  protected readonly usesApi = computed(() => !this.inbox.available() && this.api.available());
  protected readonly profile = portfolio.profile;
  protected readonly status = signal<Status>('idle');
  protected readonly error = signal('');
  protected readonly copied = signal(false);
  protected readonly tried = signal(false);

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(200)],
    }),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(4000)],
    }),
    website: new FormControl('', { nonNullable: true }),
  });

  protected readonly action = computed(() => {
    if (this.status() === 'sending') return 'Sending';
    return this.canSend() ? 'Send message' : 'Open in email app';
  });

  protected invalid(field: 'name' | 'email' | 'message'): boolean {
    return this.tried() && this.form.controls[field].invalid;
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    this.tried.set(true);
    if (this.form.invalid) {
      const first = (['name', 'email', 'message'] as const).find((f) => this.form.controls[f].invalid);
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    if (!this.canSend()) {
      this.openEmailApp();
      return;
    }

    this.status.set('sending');
    try {
      await (this.usesApi() ? this.api : this.inbox).sendMessage(this.form.getRawValue());
      this.status.set('sent');
      this.form.reset();
      this.tried.set(false);
    } catch (error) {
      this.error.set(error instanceof ApiError ? error.message : 'Something went wrong.');
      this.status.set('failed');
    }
  }

  protected openEmailApp(): void {
    const { name, email, message } = this.form.getRawValue();
    const subject = encodeURIComponent(`Message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${this.profile.email}?subject=${subject}&body=${body}`;
  }

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.profile.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2500);
    } catch {
      this.openEmailApp();
    }
  }
}
