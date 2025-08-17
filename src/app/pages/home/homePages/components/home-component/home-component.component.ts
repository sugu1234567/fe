import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { RatingModule } from 'primeng/rating';
import { TabViewModule } from 'primeng/tabview';
import { FooterComponent } from '../../../home-layout/footer/footer.component';
import { HeaderComponent } from '../../../home-layout/header/header.component';
import { GalleriaModule } from 'primeng/galleria';
import { ProductListComponent } from '../product-list/product-list.component';
import { BannerComponent } from '../../../home-layout/banner/banner.component';
import { AppAbout } from '../../../home-layout/about/about.component';

@Component({
  selector: 'app-home-component',
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    RatingModule,
    TabViewModule,
    ButtonModule,
    HeaderComponent,
    FooterComponent,
    GalleriaModule,
    ProductListComponent,
    BannerComponent,
    AppAbout
  ],
  templateUrl: './home-component.component.html',
  styleUrl: './home-component.component.scss'
})
export class HomeComponent {

}
