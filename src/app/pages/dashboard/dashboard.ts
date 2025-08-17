// src/app/pages/dashboard/dashboard.component.ts
import { Component } from '@angular/core';
import { StatsWidget } from './components/statswidget';
import { RecentSalesWidget } from './components/recentsaleswidget';
import { TopSellingWidget } from './components/topsellingwidger';


@Component({
    standalone: true,
    selector: 'app-dashboard',
    imports: [StatsWidget, RecentSalesWidget, TopSellingWidget],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <app-stats-widget class="contents" />
            <div class="col-span-12 xl:col-span-6">
                <app-recent-sales-widget />
            </div>
            <div class="col-span-12 xl:col-span-6">
                <app-top-selling-widget />
            </div>
        </div>
    `
})
export class Dashboard {}