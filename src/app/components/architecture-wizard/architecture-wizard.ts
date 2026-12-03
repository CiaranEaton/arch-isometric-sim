import { ChangeDetectionStrategy, Component, ElementRef, effect, inject } from '@angular/core';
import { StepOption, layerColor } from '../../models/architecture.models';
import { ArchitectureStateService } from '../../services/architecture-state.service';

@Component({
  selector: 'app-architecture-wizard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './architecture-wizard.html',
  styleUrl: './architecture-wizard.css'
})
export class ArchitectureWizardComponent {
  protected readonly state = inject(ArchitectureStateService);
  protected readonly layerColor = layerColor;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    effect(() => {
      this.state.step();
      requestAnimationFrame(() => this.revealCurrentStep());
    });
  }

  onRadioKeydown(event: KeyboardEvent): void {
    const options = this.state.activeStep().options;
    const current = Math.max(0, options.findIndex((o: StepOption) => o.id === this.state.selectedId()));
    let next = current;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight': next = (current + 1) % options.length; break;
      case 'ArrowUp':
      case 'ArrowLeft': next = (current - 1 + options.length) % options.length; break;
      case 'Home': next = 0; break;
      case 'End': next = options.length - 1; break;
      default: return;
    }

    event.preventDefault();
    this.state.select(options[next].id);
    this.host.nativeElement.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
  }

  onIconError(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  next(): void {
    this.state.next();
  }

  prev(): void {
    this.state.back();
  }

  private revealCurrentStep(): void {
    const nav = this.host.nativeElement.querySelector<HTMLElement>('.sb-steps');
    const current = nav?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!nav || !current || typeof nav.scrollTo !== 'function') return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    nav.scrollTo({
      left: current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2,
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  }
}