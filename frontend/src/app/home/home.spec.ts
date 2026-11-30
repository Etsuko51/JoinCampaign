import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Home } from './home';
import { Campaign } from '../models/campaign';
import { CampaignService } from '../services/campaign.service';

const campaigns: Campaign[] = [
  {
    id: 1,
    name: 'JoinCampaign Live Concert',
    startDate: '2026-12-12T00:00:00',
    endDate: '2026-12-20T23:59:59',
    events: [
      {
        id: 1,
        eventType: 'Music & Culture',
        timestamp: '2026-12-20T19:00:00',
        campaignId: 1,
      },
    ],
  },
  {
    id: 2,
    name: 'Together Stronger',
    startDate: '2026-12-27T00:00:00',
    endDate: '2026-12-27T23:59:59',
    events: [
      {
        id: 2,
        eventType: 'Community',
        timestamp: '2026-12-27T10:00:00',
        campaignId: 2,
      },
    ],
  },
  {
    id: 3,
    name: 'Dream Bigger Workshop',
    startDate: '2026-12-30T00:00:00',
    endDate: '2026-12-30T23:59:59',
    events: [
      {
        id: 3,
        eventType: 'Lifestyle',
        timestamp: '2026-12-30T14:00:00',
        campaignId: 3,
      },
    ],
  },
];

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        {
          provide: CampaignService,
          useValue: { getAll: () => of(campaigns) },
        },
      ],
    })
      .compileComponents();
  });

  it('should create the homepage', () => {
    const fixture = TestBed.createComponent(Home);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the campaign homepage and featured campaigns', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Make every');
    expect(compiled.querySelectorAll('.event-card')).toHaveLength(3);
  });

  it('should render separate campaign and event sections', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.campaign-card')).toHaveLength(3);
    expect(compiled.querySelectorAll('.event-card')).toHaveLength(3);
  });

  it('should filter events when a campaign is selected', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const togetherCampaign = Array.from(
      compiled.querySelectorAll<HTMLElement>('.campaign-card'),
    ).find((card) => card.textContent?.includes('Together Stronger'));

    togetherCampaign?.click();
    fixture.detectChanges();

    expect(compiled.querySelectorAll('.campaign-card')).toHaveLength(3);
    expect(compiled.querySelectorAll('.event-card')).toHaveLength(1);
    expect(compiled.querySelector('.event-card h3')?.textContent).toContain(
      'Community',
    );
    expect(compiled.querySelector('.event-card .event-copy p')).toBeNull();

    togetherCampaign?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.campaign-card')).toHaveLength(3);
    expect(compiled.querySelectorAll('.event-card')).toHaveLength(3);
  });

  it('should render campaign and nested event model data', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.event-card h3')?.textContent).toContain(
      'Music & Culture',
    );
    expect(compiled.querySelector('.event-card .event-category')?.textContent).toContain(
      'JoinCampaign Live Concert',
    );
    expect(compiled.querySelector('.event-card .event-meta')?.textContent).not.toContain(
      'Music & Culture',
    );
    expect(compiled.querySelector('.campaign-card .image-arrow')).toBeNull();
    expect(compiled.querySelector('.event-card .image-arrow')).toBeNull();
  });

  it('should filter campaigns by event date and event type search', () => {
    const fixture = TestBed.createComponent(Home);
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
      'Community',
    );
  });
});
