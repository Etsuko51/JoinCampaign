import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, throwError } from 'rxjs';
import { Campaign } from '../models/campaign';
import { CampaignService } from '../services/campaign.service';
import { CampaignBanner } from '../shared/campaign-banner/campaign-banner';
import { SiteFooter } from '../shared/site-footer/site-footer';

@Component({
  imports: [CampaignBanner, DatePipe, RouterLink, SiteFooter],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private readonly campaignService = inject(CampaignService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly selectedCampaignId = signal<number | null>(null);
  protected readonly searchOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly searchDate = signal('');
  protected readonly menuOpen = signal(false);
  protected readonly campaigns = signal<Campaign[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly searchSummary = computed(() => {
    const filters = [this.searchQuery().trim(), this.searchDate()].filter(
      Boolean,
    );

    return filters.length
      ? `Showing campaigns matching ${filters.join(' · ')}`
      : '';
  });

  constructor() {
    this.campaignService
      .getAll()
      .pipe(
        map((campaigns) => ({ status: 'success' as const, campaigns })),
        catchError((error: unknown) => {
          if (!(error instanceof HttpErrorResponse)) {
            return throwError(() => error);
          }

          return of({
            status: 'error' as const,
            message: 'Unable to load campaigns. Please try again later.',
          });
        }),
        startWith({ status: 'loading' as const }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.loading.set(result.status === 'loading');
        if (result.status === 'success') {
          this.campaigns.set(result.campaigns);
        } else if (result.status === 'error') {
          this.errorMessage.set(result.message);
        }
      });
  }

  protected readonly filteredCampaigns = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const date = this.searchDate();

    return this.campaigns().filter((campaign) => {
      const matchesSearch =
        !query ||
        `${campaign.name} ${campaign.events.map((event) => event.eventType).join(' ')}`
          .toLowerCase()
          .includes(query);
      const matchesDate =
        !date ||
        campaign.events.some((event) => event.timestamp.startsWith(date));

      return matchesSearch && matchesDate;
    });
  });

  protected readonly filteredEvents = computed(() => {
    const selectedCampaignId = this.selectedCampaignId();

    return this.filteredCampaigns()
      .filter((campaign) =>
        selectedCampaignId === null
          ? true
          : campaign.id === selectedCampaignId,
      )
      .flatMap((campaign) =>
        campaign.events.map((event) => ({
          ...event,
          campaignName: campaign.name,
        })),
      );
  });

  protected selectCampaign(campaignId: number): void {
    this.selectedCampaignId.update((current) =>
      current === campaignId ? null : campaignId,
    );
    const featuredEvents = document.getElementById('featured-events');
    if (featuredEvents && typeof featuredEvents.scrollIntoView === 'function') {
      featuredEvents.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  protected toggleSearch(): void {
    this.searchOpen.update((open) => !open);
    if (this.searchOpen()) {
      setTimeout(() => document.querySelector<HTMLInputElement>('.search-field input')?.focus());
    } else {
      this.searchQuery.set('');
      this.searchDate.set('');
    }
  }

  protected clearFilters(): void {
    this.selectedCampaignId.set(null);
    this.searchQuery.set('');
    this.searchDate.set('');
    this.searchOpen.set(false);
  }
}
