import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { CampaignDetail } from './campaign-detail';
import { Campaign } from '../models/campaign';
import { CampaignService } from '../services/campaign.service';

describe('CampaignDetail', () => {
  let component: CampaignDetail;
  let fixture: ComponentFixture<CampaignDetail>;
  const campaign: Campaign = {
    id: 1,
    name: 'Community Weekend',
    startDate: '2026-12-20T00:00:00+08:00',
    endDate: '2026-12-21T23:59:00+08:00',
    events: [
      {
        id: 101,
        eventType: 'Volunteer meetup',
        timestamp: '2026-12-20T10:00:00+08:00',
        campaignId: 1,
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampaignDetail],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '1' })) },
        },
        {
          provide: CampaignService,
          useValue: { getById: () => of(campaign) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CampaignDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the campaign and related events', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Community Weekend',
    );
    expect(compiled.querySelector('.related-event-card h3')?.textContent).toContain(
      'Volunteer meetup',
    );
  });
});
