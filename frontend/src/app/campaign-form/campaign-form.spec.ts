import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { CampaignForm } from './campaign-form';

describe('CampaignForm', () => {
  let component: CampaignForm;
  let fixture: ComponentFixture<CampaignForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampaignForm],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CampaignForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the campaign creation fields', () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;

    expect(form.querySelector('#campaign-name')).toBeTruthy();
    expect(form.querySelector('#campaign-start-date')).toBeTruthy();
    expect(form.querySelector('#campaign-end-date')).toBeTruthy();
  });

  it('requires a campaign name before submitting', () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.form-alert')?.textContent).toContain(
      'Please correct the highlighted fields before creating your campaign.',
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Enter a campaign name.',
    );
  });

  it('allows the campaign to start and end on the same local date', () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    const date = new Date();
    const today = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
    const startDate = form.querySelector(
      '#campaign-start-date',
    ) as HTMLInputElement;
    const endDate = form.querySelector(
      '#campaign-end-date',
    ) as HTMLInputElement;
    startDate.value = today;
    endDate.value = today;
    startDate.dispatchEvent(new Event('input'));
    endDate.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain(
      'The end date cannot be before the start date.',
    );
  });
});
