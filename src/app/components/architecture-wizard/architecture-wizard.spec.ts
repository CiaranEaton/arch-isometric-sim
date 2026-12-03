import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArchitectureStateService } from '../../services/architecture-state.service';
import { ArchitectureWizardComponent } from './architecture-wizard';

describe('ArchitectureWizardComponent', () => {
  let fixture: ComponentFixture<ArchitectureWizardComponent>;
  let state: ArchitectureStateService;

  const continueButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('.sb-btn-primary') as HTMLButtonElement;
  const stepButtons = (): NodeListOf<HTMLButtonElement> =>
    fixture.nativeElement.querySelectorAll('.sb-step') as NodeListOf<HTMLButtonElement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ArchitectureWizardComponent] }).compileComponents();

    state = TestBed.inject(ArchitectureStateService);
    fixture = TestBed.createComponent(ArchitectureWizardComponent);
    fixture.detectChanges();
  });

  it('advances through the service so the next step is preselected', () => {
    continueButton().click();
    fixture.detectChanges();

    expect(state.step()).toBe(1);
    expect(state.reached()).toBe(1);
    expect(state.selection()['frontend']).toBe('react');
  });

  it('shows a recommendation badge for the suggested option', () => {
    continueButton().click();
    fixture.detectChanges();

    const badges = fixture.nativeElement.querySelectorAll('.sb-badge');

    expect(badges.length).toBe(1);
    expect(badges[0].textContent).toContain('Recomendado');
  });

  it('only enables stepper entries up to the furthest reached step', () => {
    expect(stepButtons()[1].disabled).toBe(true);

    continueButton().click();
    fixture.detectChanges();

    expect(stepButtons()[1].disabled).toBe(false);

    stepButtons()[0].click();
    fixture.detectChanges();

    expect(state.step()).toBe(0);
  });
});
