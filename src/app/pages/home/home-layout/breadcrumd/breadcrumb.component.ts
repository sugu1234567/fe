import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';

@Component({
    selector: 'app-breadcrumb',
    templateUrl: './breadcrumb.component.html',
    styleUrls: ['./breadcrumb.component.scss'],
    standalone: true,
    imports: [BreadcrumbModule]
})
export class BreadcrumbComponent implements OnInit {
    items: MenuItem[] | undefined;

    home: MenuItem | undefined;

    ngOnInit() {
        this.items = [
            { label: 'Electronics' }, 
            { label: 'Computer' }, 
            { label: 'Accessories' }, 
            { label: 'Keyboard' }, 
            { label: 'Wireless' }
        ];

        this.home = { icon: 'pi pi-home', routerLink: '/homes' };
    }
}