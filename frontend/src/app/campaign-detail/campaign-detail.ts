import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, distinctUntilChanged, map, of, startWith, switchMap, throwError } from 'rxjs';
import { CampaignService } from '../services/campaign.service';
import { Campaign } from '../models/campaign';
import { SiteFooter } from '../shared/site-footer/site-footer';

@Component({
  imports: [DatePipe, RouterLink, SiteFooter],
  selector: 'app-campaign-detail',
  styleUrl: './campaign-detail.css',
  templateUrl: './campaign-detail.html',
})
export class CampaignDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly campaignService = inject(CampaignService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly campaign = signal<Campaign | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        distinctUntilChanged(),
        switchMap((id) => {
          this.campaign.set(null);
          this.errorMessage.set(null);

          if (!Number.isSafeInteger(id) || id < 1) {
            return of({
              status: 'error' as const,
              message: 'Campaign not found.',
            });
          }

          return this.campaignService.getById(id).pipe(
            map((campaign) => ({ status: 'success' as const, campaign })),
            catchError((error: unknown) => {
              if (!(error instanceof HttpErrorResponse)) {
                return throwError(() => error);
              }

              return of({
                status: 'error' as const,
                message:
                  error.status === 404
                    ? 'Campaign not found.'
                    : 'Unable to load this campaign. Please try again later.',
              });
            }),
            startWith({ status: 'loading' as const }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.loading.set(result.status === 'loading');
        if (result.status === 'success') {
          this.campaign.set(result.campaign);
        } else if (result.status === 'error') {
          this.errorMessage.set(result.message);
        }
      });
  }
}
