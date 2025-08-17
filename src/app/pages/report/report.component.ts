import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { CalendarModule } from 'primeng/calendar';
import { ChartModule } from 'primeng/chart';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ReportService, RevenueReport, TopProduct, RevenueReportRequest, TopProductsRequest } from '../service/report.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-reports-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    CalendarModule,
    ChartModule,
    DropdownModule,
    TableModule,
    TabViewModule,
    ToastModule,
    ToolbarModule,
    DividerModule,
    ProgressSpinnerModule
  ],
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
  providers: [MessageService]
})
export class ReportComponent implements OnInit {
  today = new Date();
  filterForm!: FormGroup;
  loading = signal<boolean>(false);
  exporting = signal<boolean>(false);
  revenueReport = signal<RevenueReport | null>(null);
  topProducts = signal<TopProduct[]>([]);
  
  reportTypes = [
    { label: 'Doanh thu & Sản phẩm', value: 'all' },
    { label: 'Chỉ doanh thu', value: 'revenue' },
    { label: 'Chỉ sản phẩm', value: 'products' }
  ];
  
  // Chart data
  productQuantityChartData: any;
  productRevenueChartData: any;
  categoryChartData: any;
  conversionChartData: any;
  revenueComparisonData: any;
  
  // Chart options
  barOptions: any;
  horizontalBarOptions: any;
  pieOptions: any;
  doughnutOptions: any;
  
  // Mock data for additional charts (would be replaced with real data)
  mockPrevPeriodRevenue = 18500000;
  mockConversionRate = 3.2;
  mockTotalVisits = 0; // Will be calculated

  constructor(
    private reportService: ReportService,
    private messageService: MessageService,
    private fb: FormBuilder,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.initForm();
    this.initChartOptions();
    this.setDateRangeLastMonth();
  }

  initForm() {
    this.filterForm = this.fb.group({
      reportType: ['all', Validators.required],
      startDate: [null, Validators.required],
      endDate: [null, Validators.required]
    });
  }

  setDateRangeLastMonth() {
    const today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    lastMonth.setDate(1); // First day of last month
    
    const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    
    this.filterForm.patchValue({
      startDate: lastMonth,
      endDate: lastDayOfLastMonth
    });
  }

  initChartOptions() {
    // Common chart options
    const commonOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1000
      },
      plugins: {
        tooltip: {
          backgroundColor: 'rgba(33, 33, 33, 0.9)',
          titleFont: {
            size: 13
          },
          bodyFont: {
            size: 12
          },
          padding: 12,
          cornerRadius: 6
        }
      }
    };
    
    // Bar chart options
    this.barOptions = {
      ...commonOptions,
      plugins: {
        ...commonOptions.plugins,
        legend: {
          display: true,
          position: 'top',
          labels: {
            usePointStyle: true,
            font: {
              weight: 'bold'
            }
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            callback: (value: any, index: any, values: any): string => {
              const label: string = this.formatAxisLabel(String(value));
              return label;
            },
            font: {
              weight: 'bold'
            }
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            font: {
              weight: 'bold'
            }
          }
        }
      }
    };
    
    // Horizontal bar options for product charts
    this.horizontalBarOptions = {
      ...commonOptions,
      indexAxis: 'y',
      plugins: {
        ...commonOptions.plugins,
        legend: {
          display: false
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            font: {
              weight: 'bold'
            }
          }
        },
        y: {
          grid: {
            display: false
          },
          ticks: {
            callback: (value: any, index: any, values: any): string => {
              const label: string = this.formatAxisLabel(String(value));
              return label;
            },
            font: {
              weight: 'bold'
            }
          }
        }
      }
    };
    
    // Pie chart options
    this.pieOptions = {
      ...commonOptions,
      plugins: {
        ...commonOptions.plugins,
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            padding: 20,
            font: {
              weight: 'bold'
            }
          }
        }
      }
    };
    
    // Doughnut chart options
    this.doughnutOptions = {
      ...commonOptions,
      cutout: '70%',
      plugins: {
        ...commonOptions.plugins,
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 20,
            font: {
              weight: 'bold'
            }
          }
        }
      }
    };
  }

  formatAxisLabel(label: string): string {
    return label.length > 15 ? label.substr(0, 15) + '...' : label;
  }

  loadReports() {
    if (this.filterForm.invalid) {
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Lỗi', 
        detail: 'Vui lòng chọn khoảng thời gian hợp lệ' 
      });
      return;
    }

    const formValues = this.filterForm.value;
    const reportType = formValues.reportType;
    
    const request = {
      startDate: this.formatDateForApi(formValues.startDate),
      endDate: this.formatDateForApi(formValues.endDate)
    };

    this.loading.set(true);
    
    // Reset data
    if (reportType !== 'all' && reportType !== 'revenue') {
      this.revenueReport.set(null);
    }
    
    if (reportType !== 'all' && reportType !== 'products') {
      this.topProducts.set([]);
    }
    
    // Load reports based on selected type
    const promises = [];
    
    if (reportType === 'all' || reportType === 'revenue') {
      promises.push(this.loadRevenueReportPromise(request));
    }
    
    if (reportType === 'all' || reportType === 'products') {
      promises.push(this.loadTopProductsPromise(request));
    }
    
    // Wait for all requests to complete
    Promise.all(promises)
      .finally(() => {
        this.loading.set(false);
      });
  }

  loadRevenueReportPromise(request: RevenueReportRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      this.reportService.getRevenueReport(request).subscribe({
        next: (data) => {
          this.revenueReport.set(data);
          this.updateRevenueCharts(data);
          resolve();
        },
        error: (err) => {
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Lỗi', 
            detail: 'Không thể tải báo cáo doanh thu. Vui lòng thử lại sau.' 
          });
          console.error('Error loading revenue report:', err);
          reject(err);
        }
      });
    });
  }

  loadTopProductsPromise(request: RevenueReportRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      const topProductsRequest: TopProductsRequest = {
        ...request,
        limit: 20 // Giới hạn lấy 20 sản phẩm bán chạy nhất
      };

      this.reportService.getTopSellingProducts(topProductsRequest).subscribe({
        next: (data) => {
          this.topProducts.set(data);
          this.updateProductCharts(data);
          resolve();
        },
        error: (err) => {
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Lỗi', 
            detail: 'Không thể tải dữ liệu sản phẩm. Vui lòng thử lại sau.' 
          });
          console.error('Error loading top products:', err);
          reject(err);
        }
      });
    });
  }

  updateRevenueCharts(data: RevenueReport) {
    // Calculate visits based on orders and conversion rate
    this.mockTotalVisits = Math.round(data.orderCount / (this.mockConversionRate / 100));
    
    // Conversion chart data
    this.conversionChartData = {
      labels: ['Chuyển đổi', 'Không chuyển đổi'],
      datasets: [
        {
          data: [data.orderCount, this.mockTotalVisits - data.orderCount],
          backgroundColor: ['#4CAF50', '#E0E0E0'],
          hoverBackgroundColor: ['#2E7D32', '#BDBDBD'],
          borderWidth: 0
        }
      ]
    };

    // Revenue comparison chart data
    this.revenueComparisonData = {
      labels: ['Kỳ hiện tại', 'Kỳ trước'],
      datasets: [
        {
          label: 'Doanh thu',
          data: [data.totalRevenue, this.mockPrevPeriodRevenue],
          backgroundColor: ['#2196F3', '#90CAF9'],
          borderWidth: 0,
          borderRadius: 6
        }
      ]
    };
  }

  updateProductCharts(products: TopProduct[]) {
    // Get top 5 products by quantity
    const topByQuantity = [...products]
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 5);
      
    // Get top 5 products by revenue
    const topByRevenue = [...products]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
      
    // Group by categories
    const categories = products.reduce((acc: any, product) => {
      if (!acc[product.category]) {
        acc[product.category] = 0;
      }
      acc[product.category] += product.revenue;
      return acc;
    }, {});
    
    // Product quantity chart - Reverse arrays for better horizontal bar display
    this.productQuantityChartData = {
      labels: topByQuantity.map(p => p.productName).reverse(),
      datasets: [
        {
          label: 'Số lượng bán',
          data: topByQuantity.map(p => p.quantitySold).reverse(),
          backgroundColor: '#42A5F5',
          borderWidth: 0,
          borderRadius: 6
        }
      ]
    };
    
    // Product revenue chart - Reverse arrays for better horizontal bar display
    this.productRevenueChartData = {
      labels: topByRevenue.map(p => p.productName).reverse(),
      datasets: [
        {
          label: 'Doanh thu',
          data: topByRevenue.map(p => p.revenue).reverse(),
          backgroundColor: '#66BB6A',
          borderWidth: 0,
          borderRadius: 6
        }
      ]
    };
    
    // Category chart
    this.categoryChartData = {
      labels: Object.keys(categories),
      datasets: [
        {
          data: Object.values(categories),
          backgroundColor: [
            '#42A5F5', '#66BB6A', '#FFA726', '#EF5350', '#AB47BC', 
            '#26C6DA', '#D4E157', '#78909C', '#FFD54F', '#7E57C2'
          ],
          borderWidth: 0
        }
      ]
    };
  }

  getRevenuePercentage(productRevenue: number): string {
    if (!this.revenueReport() || this.revenueReport()!.totalRevenue === 0) {
      return '0.0';
    }
    
    const percentage = (productRevenue / this.revenueReport()!.totalRevenue) * 100;
    return percentage.toFixed(1);
  }

  getRevenuePercentageValue(productRevenue: number): number {
    if (!this.revenueReport() || this.revenueReport()!.totalRevenue === 0) {
      return 0;
    }
    
    return (productRevenue / this.revenueReport()!.totalRevenue) * 100;
  }

  getCategorySummary() {
    if (!this.topProducts().length) return [];
    
    // Group by categories
    const categories = this.topProducts().reduce((acc: any, product) => {
      if (!acc[product.category]) {
        acc[product.category] = 0;
      }
      acc[product.category] += product.revenue;
      return acc;
    }, {});
    
    // Convert to array and sort by revenue
    return Object.entries(categories)
      .map(([name, revenue]) => ({
        name,
        revenue: revenue as number,
        percentage: ((revenue as number) / this.revenueReport()!.totalRevenue * 100).toFixed(1)
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }

  getGrowth(): string {
    if (!this.revenueReport() || !this.mockPrevPeriodRevenue) {
      return '0.0';
    }
    
    const currentRevenue = this.revenueReport()!.totalRevenue;
    const growth = ((currentRevenue - this.mockPrevPeriodRevenue) / this.mockPrevPeriodRevenue) * 100;
    return growth.toFixed(1);
  }

  formatDateForApi(date: Date): string {
    if (!date) return '';
    
    // Format as YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

  exportReport() {
    this.exporting.set(true);
    
    // Sử dụng PrimeNG ExportCSV cho bảng
    if (this.filterForm.value.reportType === 'products' || this.filterForm.value.reportType === 'all') {
      // Chuẩn bị dữ liệu cho xuất file
      const exportData = this.topProducts().map((product, index) => {
        return {
          'STT': index + 1,
          'Tên sản phẩm': product.productName,
          'Danh mục': product.category,
          'Số lượng bán': product.quantitySold,
          'Doanh thu': product.revenue,
          'Phần trăm đóng góp': this.getRevenuePercentage(product.revenue) + '%'
        };
      });

      // Xử lý xuất file bằng PrimeNG
      this.exportToCsv(exportData, 'san_pham');
      this.exporting.set(false);
      this.messageService.add({ 
        severity: 'success', 
        summary: 'Thành công', 
        detail: 'Báo cáo đã được xuất thành công' 
      });
    } else {
      // Xuất file bằng cách gọi API
      const apiUrl = `${environment.apiUrl}/api/v1/reports/export`;
      
      const request = {
        startDate: this.formatDateForApi(this.filterForm.value.startDate),
        endDate: this.formatDateForApi(this.filterForm.value.endDate),
        reportType: this.filterForm.value.reportType
      };
      
      this.http.post(apiUrl, request, {
        responseType: 'blob'
      }).subscribe({
        next: (blob: Blob) => {
          // Create a download link and trigger download
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          document.body.appendChild(a);
          a.style.display = 'none';
          a.href = url;
          a.download = `bao-cao-${new Date().getTime()}.xlsx`;
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          
          this.exporting.set(false);
          this.messageService.add({ 
            severity: 'success', 
            summary: 'Thành công', 
            detail: 'Báo cáo đã được xuất thành công' 
          });
        },
        error: (err) => {
          this.exporting.set(false);
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Lỗi', 
            detail: 'Không thể xuất báo cáo. Vui lòng thử lại sau.' 
          });
          console.error('Error exporting report:', err);
        }
      });
    }
  }

  // Phương thức xuất dữ liệu sang định dạng CSV
  exportToCsv(data: any[], fileName: string): void {
    // Tạo headers từ data
    const header = Object.keys(data[0]);
    
    // Chuyển đổi dữ liệu thành dòng CSV
    const rows = data.map(item => 
      header.map(fieldName => {
        const value = item[fieldName];
        // Escape các ký tự đặc biệt nếu cần
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    );
    
    // Thêm header vào đầu
    rows.unshift(header.join(','));
    
    // Tạo content CSV
    const csvContent = rows.join('\r\n');
    
    // Tạo blob và link download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}