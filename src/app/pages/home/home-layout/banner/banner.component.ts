import { Component, OnInit, OnDestroy } from '@angular/core';
import { NgFor, NgClass, CommonModule } from '@angular/common';

@Component({
  selector: 'app-banner',
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.scss'],
  standalone: true,
  imports: [CommonModule] // Hoặc [NgFor, NgClass] nếu chỉ muốn import các directive cụ thể
})
export class BannerComponent implements OnInit, OnDestroy {
  slides: string[] = [
    'https://phongthuyvantai.com/pic/banner/slide_638690995331340511.webp',
    'https://phongthuyvantai.com/pic/banner/1903x630-_638726213439908434.jpg',
    'https://phongthuyvantai.com/pic/banner/1040-px-10_638690994871352428.webp'
  ];

  currentSlide: number = 0;
  autoPlayInterval: any;
  
  ngOnInit(): void {
    this.startAutoPlay();
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  startAutoPlay(): void {
    this.autoPlayInterval = setInterval(() => {
      this.nextSlide();
    }, 5000); // Chuyển slide mỗi 5 giây
  }

  stopAutoPlay(): void {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
    }
  }

  prevSlide(): void {
    this.stopAutoPlay(); // Dừng tự động chạy khi người dùng nhấn
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
    this.startAutoPlay(); // Bật lại tự động chạy
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  goToSlide(index: number): void {
    this.stopAutoPlay();
    this.currentSlide = index;
    this.startAutoPlay();
  }
}