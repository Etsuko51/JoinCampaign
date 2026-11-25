import { DatePipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Campaign } from './models/campaign';
import { CampaignBanner } from './shared/campaign-banner/campaign-banner';
import { SiteFooter } from './shared/site-footer/site-footer';

@Component({
  imports: [CampaignBanner, DatePipe, RouterOutlet, SiteFooter],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly selectedCategory = signal<string | null>(null);
  protected readonly searchOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly searchDate = signal('');
  protected readonly menuOpen = signal(false);
  protected readonly searchSummary = computed(() => {
    const filters = [this.searchQuery().trim(), this.searchDate()].filter(
      Boolean,
    );

    return filters.length
      ? `Showing campaigns matching ${filters.join(' · ')}`
      : '';
  });

  protected readonly campaigns: Campaign[] = [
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

  protected readonly filteredCampaigns = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();
    const date = this.searchDate();

    return this.campaigns.filter((campaign) => {
      const matchesCategory =
        !category ||
        campaign.events.some((event) => event.eventType === category);
      const matchesSearch =
        !query ||
        `${campaign.name} ${campaign.events.map((event) => event.eventType).join(' ')}`
          .toLowerCase()
          .includes(query);
      const matchesDate =
        !date ||
        campaign.events.some((event) => event.timestamp.startsWith(date));

      return matchesCategory && matchesSearch && matchesDate;
    });
  });

  protected selectCategory(category: string): void {
    this.selectedCategory.update((current) =>
      current === category ? null : category,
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
    this.selectedCategory.set(null);
    this.searchQuery.set('');
    this.searchDate.set('');
    this.searchOpen.set(false);
  }
}
