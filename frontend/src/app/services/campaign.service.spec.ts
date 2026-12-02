import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { CampaignService } from './campaign.service';

describe('CampaignService', () => {
  let service: CampaignService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        CampaignService,
      ],
    });
    service = TestBed.inject(CampaignService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('should request all campaigns with their related events', () => {
    const response = [
      {
        id: 4,
        name: 'Community day',
        startDate: '2026-12-20T00:00:00+08:00',
        endDate: '2026-12-20T23:59:00+08:00',
        events: [],
      },
    ];

    service.getAll().subscribe((campaigns) => {
      expect(campaigns).toEqual(response);
    });

    const request = httpTestingController.expectOne('/api/campaigns');
    expect(request.request.method).toBe('GET');
    request.flush(response);
  });

  it('should request a campaign with its related events by id', () => {
    const response = {
      id: 4,
      name: 'Community day',
      startDate: '2026-12-20T00:00:00+08:00',
      endDate: '2026-12-20T23:59:00+08:00',
      events: [],
    };

    service.getById(4).subscribe((campaign) => {
      expect(campaign).toEqual(response);
    });

    const request = httpTestingController.expectOne('/api/campaigns/4');
    expect(request.request.method).toBe('GET');
    request.flush(response);
  });

  it('should create a campaign with the supplied dates', () => {
    const payload = {
      name: 'Community day',
      startDate: '2026-12-20T00:00:00.000+08:00',
      endDate: '2026-12-20T23:59:59.999+08:00',
    };
    const response = {
      id: 8,
      ...payload,
      events: [],
    };

    service.create(payload).subscribe((campaign) => {
      expect(campaign).toEqual(response);
    });

    const request = httpTestingController.expectOne('/api/campaigns');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush(response);
  });
});
