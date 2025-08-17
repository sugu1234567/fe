import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class ProductFilterComponent implements OnInit {
  @Output() filterChange = new EventEmitter<any>();
  @Output() resetFilter = new EventEmitter<void>(); // Thêm sự kiện reset
  
  filterForm: FormGroup;
  
  // Danh sách các danh mục cố định
  categories = [
    { id: 1, name: 'Vòng' },
    { id: 2, name: 'Đá' },
    { id: 3, name: 'Tượng' },
    { id: 4, name: 'Ngọc' },
    { id: 5, name: 'Phong thủy văn phòng' }
  ];
  
  // Danh sách các số sao đánh giá
  ratings = [5, 4, 3, 2, 1];
  
  constructor(private fb: FormBuilder) {
    this.filterForm = this.fb.group({
      name: [''],
      categoryName: [''],
      minPrice: [null],
      rating: [null]
    });
  }
  
  ngOnInit(): void {
    this.filterForm.valueChanges.subscribe(values => {
      this.filterChange.emit(values);
    });
  }
  
  resetFilters(): void {
    this.filterForm.reset();
    this.resetFilter.emit(); // Gửi sự kiện thông báo đã reset
  }
}