import { afterNextRender, Component, DestroyRef, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WaitlistService } from '../services/waitlist.service';

@Component({
  selector: 'app-waitlist',
  standalone: true,
  templateUrl: './waitlist.component.html',
  styleUrl: './waitlist.component.css'
})
export class WaitlistComponent {
  private readonly service = inject(WaitlistService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly emailField = viewChild<ElementRef<HTMLInputElement>>('emailField');
  private readonly resetButton = viewChild<ElementRef<HTMLButtonElement>>('resetButton');
  readonly pending = signal(false);
  readonly success = signal(false);
  readonly error = signal('');

  reset(): void {
    this.success.set(false);
    afterNextRender(() => this.emailField()?.nativeElement.focus(), { injector: this.injector });
  }

  submit(event: Event, form: HTMLFormElement): void {
    event.preventDefault();
    if (this.pending() || this.success() || !form.reportValidity()) return;

    const data = new FormData(form);
    const email = String(data.get('email')).trim().toLowerCase();
    const platform = data.get('platform');
    if (platform !== 'ios' && platform !== 'android') return;

    this.error.set('');
    this.pending.set(true);
    this.service.create({ email, platform, city: 'Uberaba - MG', name: 'Usuário RotaBus' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.pending.set(false);
          this.success.set(true);
          if (form.ownerDocument.activeElement === form.ownerDocument.body || form.matches(':focus-within')) {
            afterNextRender(() => this.resetButton()?.nativeElement.focus(), { injector: this.injector });
          }
        },
        error: ({ status }) => {
          this.pending.set(false);
          this.error.set(status === 409
            ? 'Este e-mail já está na lista de espera.'
            : status === 400
              ? 'Confira o endereço de e-mail e tente novamente.'
              : 'Não foi possível concluir a inscrição. Tente novamente em instantes.');
        }
      });
  }
}
