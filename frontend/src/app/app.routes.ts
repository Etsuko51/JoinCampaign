import { Routes } from '@angular/router';
import { Home } from './home/home';
import { CampaignDetail } from './campaign-detail/campaign-detail';
import { CampaignForm } from './campaign-form/campaign-form';

export const routes: Routes = [
  { path: '', component: Home, title: 'JoinCampaign — Find your next moment' },
  { path: 'campaigns/new', component: CampaignForm, title: 'Create a campaign' },
  { path: 'campaigns/:id', component: CampaignDetail, title: 'Campaign details' },
  { path: '**', redirectTo: '' },
];
