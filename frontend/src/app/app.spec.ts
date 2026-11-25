import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the campaign homepage and featured campaigns', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Make every');
    expect(compiled.querySelectorAll('.event-card')).toHaveLength(3);
  });

  it('should filter campaigns by event type and restore them when toggled off', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const communityCategory = compiled.querySelector<HTMLButtonElement>(
      '.category-tile.community',
    );

    communityCategory?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.event-card')).toHaveLength(1);
    expect(compiled.querySelector('.event-card h3')?.textContent).toContain(
      'Together Stronger',
    );

    communityCategory?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.event-card')).toHaveLength(3);
  });

  it('should render campaign and nested event model data', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.event-card h3')?.textContent).toContain(
      'JoinCampaign Live Concert',
    );
    expect(compiled.querySelector('.event-card .event-meta')?.textContent).toContain(
      'Music & Culture',
    );
    expect(compiled.querySelector('.event-card .image-arrow')?.textContent).toContain(
      '#1',
    );
  });

  it('should filter campaigns by event date and event type search', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('.search-toggle')?.click();
    fixture.detectChanges();

    const dateInput = compiled.querySelector<HTMLInputElement>(
      'input[type="date"]',
    );
    const searchInput = compiled.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    dateInput!.value = '2026-12-27';
    dateInput!.dispatchEvent(new Event('input'));
    searchInput!.value = 'community';
    searchInput!.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.querySelectorAll('.event-card')).toHaveLength(1);
    expect(compiled.querySelector('.event-card h3')?.textContent).toContain(
      'Together Stronger',
    );
  });
});
