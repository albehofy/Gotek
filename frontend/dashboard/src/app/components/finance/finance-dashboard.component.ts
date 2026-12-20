import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PrimePickerSelectComponent } from '../shared/prime-picker-select/prime-picker-select.component';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { DatePickerModule } from 'primeng/datepicker';
import { ToastService } from '../../services/toast.service';
import { ConfirmService } from '../../services/confirm.service';
import { PageSkeletonComponent } from '../shared/page-skeleton/page-skeleton.component';

@Component({
  selector: 'app-finance-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    PrimePickerSelectComponent,
    DialogModule,
    InputTextModule,
    TextareaModule,
    DropdownModule,
    DatePickerModule,
    PageSkeletonComponent
  ],
  template: `
    <!-- Access Denied for Client Role -->
    <div class="access-denied-shell" *ngIf="isClient()" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:70vh; text-align:center; gap:16px; direction:rtl; padding:30px;">
      <i class="fa-solid fa-shield-halved" style="font-size:3.5rem; color:var(--rose-light, #f43f5e);"></i>
      <h2 style="color:var(--text, #fff); font-weight:900; font-size:1.4rem; margin:0;">غير مسموح بفتح الإدارة والمالية العامة</h2>
      <p style="color:var(--text-2, #94a3b8); font-size:0.9rem; max-width:450px; margin:0;">هذه الصفحة خاصة بحسابات وإدارة الوكالة فقط ولا تتاح لحسابات العملاء.</p>
      <button class="btn btn-primary" (click)="redirectToDashboard()" style="padding:10px 24px; border-radius: 8px; font-weight:700; cursor:pointer; background:linear-gradient(135deg, #2caaa0, #1a756e); color:#fff; border:none;">
        <i class="fa-solid fa-arrow-right"></i> الرجوع للوحة التحكم
      </button>
    </div>

    <div class="crm-module-container" *ngIf="!isClient()">
      <!-- Print Only Official Header -->
      <div class="print-only-header">
        <div style="text-align:right;">
          <h2 style="font-size:1.4rem; font-weight:800; color:#0f172a; margin:0;">شركة ميديا جلو للإعلانات والحلول الرقمية</h2>
          <p style="font-size:0.9rem; color:#475569; margin:4px 0 0 0;">التقرير المالي والحسابات الشاملة - {{ getActiveTabTitle() }}</p>
        </div>
        <div style="text-align:left; font-size:0.82rem; color:#475569;">
          <div>تاريخ الطباعة: {{ currentDate | date:'yyyy-MM-dd HH:mm' }}</div>
          <div>طُبع بواسطة: {{ currentUser?.name || 'مدير النظام' }}</div>
          <div *ngIf="filterFromDate || filterToDate">الفترة: {{ filterFromDate ? formatDatePayload(filterFromDate) : 'البداية' }} إلى {{ filterToDate ? formatDatePayload(filterToDate) : 'اليوم' }}</div>
        </div>
      </div>

      <div class="module-header">
        <div>
          <h2><i class="fa-solid fa-chart-line" style="color:var(--emerald-light);"></i> المالية والحسابات العامة</h2>
          <p class="subtitle">سجل العمليات المالية، المصروفات، العهد المالية، توزيع أرباح الشركاء، المرتبات والأصول</p>
        </div>

        <div class="header-actions no-print" style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <div class="quick-header-date-presets" style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="hdr-date-chip" [class.active]="datePreset === 'today'" (click)="setDatePreset('today')">هذا اليوم</button>
            <button type="button" class="hdr-date-chip" [class.active]="datePreset === 'week'" (click)="setDatePreset('week')">هذا الأسبوع</button>
            <button type="button" class="hdr-date-chip" [class.active]="datePreset === 'month'" (click)="setDatePreset('month')">هذا الشهر</button>
            <button type="button" class="hdr-date-chip" [class.active]="datePreset === 'year'" (click)="setDatePreset('year')">هذه السنة</button>
          </div>

          <button type="button" class="btn btn-action primary" (click)="showFilterSidebar = true">
            <i class="fa-solid fa-sliders"></i> الفلترة والبحث المتقدم
            <span *ngIf="hasActiveFilters()" style="background:#f43f5e; color:#fff; font-size:0.7rem; padding:2px 6px; border-radius: 8px; margin-right:4px; font-weight:800;">
              {{ activeFilterCount }}
            </span>
          </button>
          <button type="button" class="btn btn-action primary" (click)="exportToExcel()" title="تصدير بيانات الجدول المعروض حالياً إلى ملف Excel">
            <i class="fa-solid fa-file-excel" style="color:#10b981;"></i> تصدير إكسل Excel
          </button>
          <button class="btn btn-primary" (click)="openAddLedgerModal()">
            <i class="fa-solid fa-plus"></i> تسجيل معاملة مالية
          </button>
        </div>
      </div>

      <!-- Navigation Sub-Tabs -->
      <div class="finance-tabs-nav glass-panel">
        <button [class.active]="activeTab === 'summary'" (click)="activeTab = 'summary'"><i class="fa-solid fa-chart-line"></i> الملخص المالي</button>
        <button [class.active]="activeTab === 'ledger'" (click)="activeTab = 'ledger'"><i class="fa-solid fa-book"></i> دفتر الحسابات</button>
        <button [class.active]="activeTab === 'custody'" (click)="activeTab = 'custody'"><i class="fa-solid fa-hand-holding-dollar"></i> عهدة الموظفين</button>
        <button [class.active]="activeTab === 'partners'" (click)="activeTab = 'partners'"><i class="fa-solid fa-users-rectangle"></i> أرباح الشركاء</button>
        <button [class.active]="activeTab === 'payroll'" (click)="activeTab = 'payroll'"><i class="fa-solid fa-money-check-dollar"></i> المرتبات المستحقة</button>
        <button [class.active]="activeTab === 'assets'" (click)="activeTab = 'assets'"><i class="fa-solid fa-vault"></i> الأصول ورأس المال</button>
      </div>



      <!-- Skeleton Loader -->
      <app-page-skeleton *ngIf="pageLoading" type="finance" [showHeader]="false"></app-page-skeleton>

      <!-- TAB 1: SUMMARY -->
      <div class="tab-content" *ngIf="!pageLoading && activeTab === 'summary'">
        <div class="metrics-grid">
          <!-- Card 1: Revenue -->
          <div class="kpi-card kpi-emerald kpi-clickable" (click)="openKpiDrilldown('income')" title="اضغط لعرض تفاصيل وسجل الإيرادات والتحصيلات">
            <div class="kpi-card-head">
              <span class="kpi-label">إجمالي الإيرادات والدخل</span>
              <div class="kpi-icon-badge"><i class="fa-solid fa-arrow-trend-up"></i></div>
            </div>
            <div class="kpi-value text-emerald">{{ summary.total_income | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="kpi-subtext"><i class="fa-solid fa-circle-check"></i> المحصل وإجمالي مبيعات الصفقات والخدمات</span>
              <span class="kpi-drill-pill"><i class="fa-solid fa-magnifying-glass-chart"></i> التفاصيل</span>
            </div>
          </div>

          <!-- Card 2: Expenses -->
          <div class="kpi-card kpi-rose kpi-clickable" (click)="openKpiDrilldown('expenses')" title="اضغط لعرض تحليل وسجل المصروفات التفصيلي">
            <div class="kpi-card-head">
              <span class="kpi-label">إجمالي المصروفات</span>
              <div class="kpi-icon-badge"><i class="fa-solid fa-arrow-trend-down"></i></div>
            </div>
            <div class="kpi-value text-rose">{{ summary.total_expenses | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="kpi-subtext"><i class="fa-solid fa-receipt"></i> مصروفات التشغيل والعهد والخدمات العامة</span>
              <span class="kpi-drill-pill"><i class="fa-solid fa-magnifying-glass-chart"></i> التفاصيل</span>
            </div>
          </div>

          <!-- Card 3: Net Cashflow -->
          <div class="kpi-card kpi-teal kpi-clickable" (click)="openKpiDrilldown('net_balance')" title="اضغط لعرض تفاصيل السيولة النقدية وحركة الخزينة">
            <div class="kpi-card-head">
              <span class="kpi-label">صافي السيولة النقدية</span>
              <div class="kpi-icon-badge"><i class="fa-solid fa-scale-balanced"></i></div>
            </div>
            <div class="kpi-value text-teal">{{ summary.net_balance | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="kpi-subtext"><i class="fa-solid fa-wallet"></i> الرصيد الصافي (الإيرادات - المصروفات)</span>
              <span class="kpi-drill-pill"><i class="fa-solid fa-magnifying-glass-chart"></i> التفاصيل</span>
            </div>
          </div>

          <!-- Card 4: Capital & Assets -->
          <div class="kpi-card kpi-violet kpi-clickable" (click)="openKpiDrilldown('capital')" title="اضغط لعرض تفاصيل رأس المال والأصول الثابتة">
            <div class="kpi-card-head">
              <span class="kpi-label">رأس المال واحتياطي الأصول</span>
              <div class="kpi-icon-badge"><i class="fa-solid fa-vault"></i></div>
            </div>
            <div class="kpi-value text-violet">{{ summary.company_capital | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="kpi-subtext"><i class="fa-solid fa-boxes-packing"></i> الأصول الثابتة: <strong>{{ summary.total_fixed_assets | number:'1.2-2' }} ج.م</strong></span>
              <span class="kpi-drill-pill"><i class="fa-solid fa-magnifying-glass-chart"></i> التفاصيل</span>
            </div>
          </div>

          <!-- Card 5: Outstanding Receivables (Owed to Company) -->
          <div class="kpi-card kpi-amber kpi-clickable" (click)="openKpiDrilldown('receivables')" title="اضغط لعرض تفاصيل المديونيات والمبالغ المستحقة عند العملاء">
            <div class="kpi-card-head">
              <span class="kpi-label">المبالغ المستحقة للشركة بالخارج</span>
              <div class="kpi-icon-badge"><i class="fa-solid fa-file-invoice-dollar"></i></div>
            </div>
            <div class="kpi-value text-amber">{{ summary.total_receivables | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="kpi-subtext"><i class="fa-solid fa-clock-rotate-left"></i> آجل دفعات الصفقات والعقود المتبقية عند العملاء</span>
              <span class="kpi-drill-pill"><i class="fa-solid fa-magnifying-glass-chart"></i> التفاصيل</span>
            </div>
          </div>

          <!-- Card 6: Obligations (Owed by Company) -->
          <div class="kpi-card kpi-coral kpi-clickable" (click)="openKpiDrilldown('obligations')" title="اضغط لعرض تفاصيل التزامات الشركة والمرتبات والمستحقات">
            <div class="kpi-card-head">
              <span class="kpi-label">المستحقات والالتزامات على الشركة</span>
              <div class="kpi-icon-badge"><i class="fa-solid fa-hand-holding-dollar"></i></div>
            </div>
            <div class="kpi-value text-coral">{{ summary.monthly_obligations | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="kpi-subtext"><i class="fa-solid fa-user-group"></i> مرتبات + مهام ({{ summary.total_task_earnings | number:'1.2-2' }} ج.م) + عمولات ({{ summary.total_commissions | number:'1.2-2' }} ج.م)</span>
              <span class="kpi-drill-pill"><i class="fa-solid fa-magnifying-glass-chart"></i> التفاصيل</span>
            </div>
          </div>
        </div>

        <!-- Client Outstanding Balances Table -->
        <div class="section-card glass-panel margin-top">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <h3 style="font-size:1rem; font-weight:700; color:var(--text); display:flex; align-items:center; gap:8px; margin:0;"><i class="fa-solid fa-file-invoice-dollar" style="color:var(--amber-light);"></i> أرصدة العملاء المستحقة وكشف حساباتهم</h3>
              <p style="font-size:0.78rem; color:var(--text-2); margin:4px 0 0 0;">اضغط على أي عميل لعرض تفاصيل صفقاته، فواتيره، وسجل دفعاته المالية أو تسجيل تحصيل جديد</p>
            </div>
          </div>
          <div class="table-responsive" style="margin-top:14px;">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>العميل</th>
                  <th>عدد الصفقات</th>
                  <th>إجمالي الفواتير</th>
                  <th>المحصل (المدفوع)</th>
                  <th>الرصيد المستحق (المتبقي)</th>
                  <th style="text-align:center;">تفاصيل وسجل العميل</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of clientBalances" class="clickable-finance-row" (click)="openClientFinanceModal(item)" title="اضغط لعرض كشف حساب العميل التفصيلي وسجل دفعاته">
                  <td style="font-weight:700; color:var(--text);">
                    <div style="display:flex; align-items:center; gap:8px;">
                      <span class="row-avatar-mini">{{ (item.client_name || 'ع')[0] }}</span>
                      <div>
                        <div class="interactive-entity-link">{{ item.client_name }}</div>
                        <small *ngIf="item.phone || item.client_code" style="color:var(--text-3); font-size:0.72rem; font-weight:500;">{{ item.client_code ? '#' + item.client_code + ' • ' : '' }}{{ item.phone || '' }}</small>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge badge-v">{{ item.deals_count }} صفقات</span></td>
                  <td style="font-weight:700;">{{ item.total_billed | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--emerald-light); font-weight:700;">{{ item.total_paid | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--rose-light); font-weight:700;">{{ item.outstanding_balance | number:'1.2-2' }} ج.م</td>
                  <td style="text-align:center;" (click)="$event.stopPropagation()">
                    <button type="button" class="btn-action primary" (click)="openClientFinanceModal(item)">
                      <i class="fa-solid fa-eye"></i> كشف الحساب والدفعات
                    </button>
                  </td>
                </tr>
                <tr *ngIf="clientBalances.length === 0">
                  <td colspan="6">
                    <div class="empty-state">
                      <div class="empty-state-icon"><i class="fa-solid fa-receipt"></i></div>
                      <div class="empty-state-title">لا توجد أرصدة للعملاء</div>
                      <div class="empty-state-desc">لا توجد أرصدة نشطة مسجلة للعملاء في الدفتر المالي.</div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination Bar for Client Balances -->
          <div class="table-pagination-bar" *ngIf="clientBalances.length > 0">
            <div class="pagination-info-group">
              <div class="pagination-info">
                عرض {{ (clientBalancesPage - 1) * clientBalancesPageSize + 1 }} إلى {{ clientBalancesPage * clientBalancesPageSize > totalClientBalancesRecords ? totalClientBalancesRecords : clientBalancesPage * clientBalancesPageSize }} من أصل {{ totalClientBalancesRecords }} رصيد
              </div>
              <div class="pagination-per-page">
                <span>عرض</span>
                <select [(ngModel)]="clientBalancesPageSize" (change)="onClientBalancesPerPageChange()" class="pg-select">
                  <option [ngValue]="5">5</option>
                  <option [ngValue]="10">10</option>
                  <option [ngValue]="25">25</option>
                  <option [ngValue]="50">50</option>
                </select>
                <span>صفوف</span>
              </div>
            </div>
            <div class="pagination-controls">
              <button class="pg-btn" [disabled]="clientBalancesPage === 1" (click)="changeClientBalancesPage(clientBalancesPage - 1)">
                <i class="fa-solid fa-chevron-right"></i> السابق
              </button>
              <button
                *ngFor="let p of clientBalancesPageNumbers"
                class="pg-num-btn"
                [class.active]="p === clientBalancesPage"
                (click)="changeClientBalancesPage(p)"
              >
                {{ p }}
              </button>
              <button class="pg-btn" [disabled]="clientBalancesPage * clientBalancesPageSize >= totalClientBalancesRecords" (click)="changeClientBalancesPage(clientBalancesPage + 1)">
                التالي <i class="fa-solid fa-chevron-left"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: LEDGER (المصروفات والإيرادات) -->
      <div class="tab-content" *ngIf="!pageLoading && activeTab === 'ledger'">
        <!-- Quick Ledger Type Filter Bar & Summary Strip -->
        <div class="ledger-quick-bar glass-panel" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; padding:14px 20px; margin-bottom:16px; border-radius:12px; border:1px solid var(--border);">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:0.82rem; font-weight:800; color:var(--text-2); margin-left:4px;"><i class="fa-solid fa-filter" style="color:var(--teal-light);"></i> عرض سريع:</span>
            <button type="button" class="hdr-date-chip" [class.active]="!filterType" (click)="filterType = ''; onFilterChange()">
              الكل ({{ totalLedgerRecords }})
            </button>
            <button type="button" class="hdr-date-chip" [class.active]="filterType === 'expense'" (click)="filterType = 'expense'; onFilterChange()">
              <i class="fa-solid fa-arrow-trend-down" style="color:#f43f5e;"></i> المصروفات فقط
            </button>
            <button type="button" class="hdr-date-chip" [class.active]="filterType === 'income'" (click)="filterType = 'income'; onFilterChange()">
              <i class="fa-solid fa-arrow-trend-up" style="color:#10b981;"></i> الإيرادات فقط
            </button>

            <div style="min-width:170px;">
              <app-prime-picker-select
                [(ngModel)]="filterClientId"
                [ngModelOptions]="{standalone: true}"
                [items]="clientsList"
                optionLabel="name"
                optionValue="id"
                placeholder="فرز بالعميل..."
                (ngModelChange)="onFilterChange()"
              ></app-prime-picker-select>
            </div>

            <div style="min-width:170px;">
              <app-prime-picker-select
                [(ngModel)]="filterEmployeeId"
                [ngModelOptions]="{standalone: true}"
                [items]="employees"
                optionLabel="name"
                optionValue="id"
                placeholder="فرز بالموظف..."
                (ngModelChange)="onFilterChange()"
              ></app-prime-picker-select>
            </div>

            <button type="button" class="btn-action primary" (click)="openKpiDrilldown('expenses')" style="margin-right:6px;">
              <i class="fa-solid fa-chart-pie"></i> تحليل وتفاصيل المصروفات بالتصنيف
            </button>
          </div>
          <div style="font-size:0.78rem; color:var(--text-2);">
            <i class="fa-solid fa-circle-info" style="color:var(--teal-light);"></i> اضغط على أي حركة مالية أو مصروف لفتح بطاقة التفاصيل والسجل الكامل
          </div>
        </div>

        <div class="table-card glass-panel">
          <div class="table-responsive">
            <table class="crm-table">
              <thead>
                <tr>
                  <th (click)="toggleLedgerDateSort()" style="cursor:pointer; user-select:none;" title="اضغط لتبديل ترتيب التاريخ">
                    التاريخ
                    <i class="fa-solid" [ngClass]="ledgerSortDir === 'asc' ? 'fa-arrow-up-short-wide' : 'fa-arrow-down-wide-short'" style="color:var(--teal-light); margin-right:4px;"></i>
                  </th>
                  <th>نوع الحركة</th>
                  <th>التصنيف</th>
                  <th>الموظف / الجهة المرتبطة</th>
                  <th>طريقة الدفع</th>
                  <th>المبلغ (ج.م)</th>
                  <th>الوصف والبيان</th>
                  <th style="text-align:center; width:130px;">التفاصيل والإجراءات</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let entry of ledgerEntries" class="clickable-finance-row" (click)="openLedgerDetailModal(entry)" title="اضغط لعرض تفاصيل وسجل هذه المعاملة المالية">
                  <td style="color:var(--text-2); white-space:nowrap;">{{ entry.date }}</td>
                  <td>
                    <span class="badge" [ngClass]="entry.type === 'income' || entry.type === 'custody_returned' ? 'badge-e' : 'badge-r'">
                      {{ getLedgerTypeLabel(entry.type) }}
                    </span>
                  </td>
                  <td style="font-weight:700; color:var(--text);">{{ entry.category?.name_ar || entry.category?.name_en || 'عام' }}</td>
                  <td style="font-weight:600; color:var(--text);">
                    <span *ngIf="entry.employee" class="interactive-entity-pill" title="اضغط لفتح كشف حساب الموظف الكامل" (click)="$event.stopPropagation(); openEmployeeStatementById(entry.employee.id, entry.employee.name)">
                      <i class="fa-solid fa-user-tie" style="color:var(--violet-light); margin-left:4px;"></i>{{ entry.employee.name }}
                    </span>
                    <span *ngIf="!entry.employee && entry.client" class="interactive-entity-pill">
                      <i class="fa-solid fa-building" style="color:var(--amber-light); margin-left:4px;"></i>{{ entry.client.name }}
                    </span>
                    <span *ngIf="!entry.employee && !entry.client && entry.department" style="color:var(--text-2); font-size:0.82rem;">
                      <i class="fa-solid fa-sitemap" style="margin-left:4px;"></i>{{ entry.department.name }}
                    </span>
                    <span *ngIf="!entry.employee && !entry.client && !entry.department" style="color:var(--text-3); font-size:0.8rem;">-</span>
                  </td>
                  <td><span class="method-badge">{{ getPaymentMethodLabel(entry.payment_method) }}</span></td>
                  <td style="font-weight:800; white-space:nowrap;" [ngClass]="entry.type === 'income' || entry.type === 'custody_returned' ? 'text-success' : 'text-danger'">
                    {{ entry.type === 'income' || entry.type === 'custody_returned' ? '+' : '-' }}{{ entry.amount | number:'1.2-2' }} ج.م
                  </td>
                  <td style="color:var(--text-2); max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">{{ entry.description || '-' }}</td>
                  <td style="text-align:center;" (click)="$event.stopPropagation()">
                    <div style="display:flex; gap:6px; justify-content:center; align-items:center;">
                      <button type="button" class="action-icon-btn btn-emerald" (click)="openLedgerDetailModal(entry)" data-tooltip="عرض تفاصيل وسجل القيد" title="عرض تفاصيل وسجل القيد">
                        <i class="fa-solid fa-eye"></i>
                      </button>
                      <button type="button" class="action-icon-btn btn-teal" (click)="openEditLedgerModal(entry)" data-tooltip="تعديل المعاملة" title="تعديل المعاملة">
                        <i class="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button type="button" class="action-icon-btn btn-rose" (click)="deleteLedgerEntry(entry)" data-tooltip="حذف المعاملة" title="حذف المعاملة">
                        <i class="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="ledgerEntries.length === 0">
                  <td colspan="8">
                    <div class="empty-state">
                      <div class="empty-state-icon"><i class="fa-solid fa-folder-open"></i></div>
                      <div class="empty-state-title">لا توجد قيود مالية</div>
                      <div class="empty-state-desc">سجل أول حركة مصروفات أو إيرادات في النظام.</div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination Bar for Ledger -->
          <div class="table-pagination-bar" *ngIf="ledgerEntries.length > 0">
            <div class="pagination-info-group">
              <div class="pagination-info">
                عرض {{ (ledgerPage - 1) * pageSize + 1 }} إلى {{ ledgerPage * pageSize > totalLedgerRecords ? totalLedgerRecords : ledgerPage * pageSize }} من أصل {{ totalLedgerRecords }} قيد
              </div>
              <div class="pagination-per-page">
                <span>عرض</span>
                <select [(ngModel)]="pageSize" (change)="onLedgerPerPageChange()" class="pg-select">
                  <option [ngValue]="5">5</option>
                  <option [ngValue]="10">10</option>
                  <option [ngValue]="25">25</option>
                  <option [ngValue]="50">50</option>
                </select>
                <span>صفوف</span>
              </div>
            </div>
            <div class="pagination-controls">
              <button class="pg-btn" [disabled]="ledgerPage === 1" (click)="changeLedgerPage(ledgerPage - 1)">
                <i class="fa-solid fa-chevron-right"></i> السابق
              </button>
              <button
                *ngFor="let p of ledgerPageNumbers"
                class="pg-num-btn"
                [class.active]="p === ledgerPage"
                (click)="changeLedgerPage(p)"
              >
                {{ p }}
              </button>
              <button class="pg-btn" [disabled]="ledgerPage * pageSize >= totalLedgerRecords" (click)="changeLedgerPage(ledgerPage + 1)">
                التالي <i class="fa-solid fa-chevron-left"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 3: CUSTODY (بند العهدة) -->
      <div class="tab-content" *ngIf="!pageLoading && activeTab === 'custody'">
        <div class="tab-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; margin-bottom:20px;">
          <div>
            <h3 style="font-size:1.05rem; color:var(--text); font-weight:800; margin:0; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-hand-holding-dollar" style="color:var(--teal-light);"></i> حسابات عهدة الموظفين
            </h3>
            <p style="font-size:0.8rem; color:var(--text-2); margin-top:4px; margin-bottom:0;">
              متابعة وتسوية العهد المالية المباشرة والمسلمة لمدراء الأقسام والموظفين — اضغط على أي عهدة لعرض تفاصيلها أو على اسم الموظف لفتح كشف حسابه
            </p>
          </div>
          <button type="button" class="btn btn-action primary" (click)="openIssueCustodyModal()" style="padding:9px 18px; font-weight:700;">
            <i class="fa-solid fa-handshake-angle"></i> صرف عهدة جديدة
          </button>
        </div>
        <div class="table-card glass-panel">
          <div class="table-responsive">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>الموظف</th>
                  <th>العهدة المصروفة</th>
                  <th>المسترد للخزينة</th>
                  <th>المنصرف الفعلي</th>
                  <th>ملاحظات وبيان العهدة</th>
                  <th>الحالة</th>
                  <th style="text-align:center;">التفاصيل والإجراءات</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let custody of custodyAccounts" class="clickable-finance-row" (click)="openCustodyDetailModal(custody)" title="اضغط لعرض تفاصيل العهدة وسجلها">
                  <td style="font-weight:700; color:var(--text);" (click)="$event.stopPropagation(); openEmployeeStatementById(custody.employee_id || custody.employee?.id, custody.employee?.name)">
                    <span class="interactive-entity-pill" title="اضغط لفتح كشف حساب الموظف الكامل">
                      <i class="fa-solid fa-user-tie" style="color:var(--teal-light); margin-left:5px;"></i>{{ custody.employee?.name || 'موظف' }}
                    </span>
                  </td>
                  <td style="font-weight:700;">{{ custody.issued_amount | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--emerald-light); font-weight:700;">{{ custody.returned_amount | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--rose-light); font-weight:700;">{{ (custody.issued_amount - custody.returned_amount) | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--text-2); font-size:0.82rem; max-width:240px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">{{ custody.notes || 'بدون ملاحظات' }}</td>
                  <td><span class="badge" [ngClass]="getCustodyStatusClass(custody.status)">{{ getCustodyStatusLabel(custody.status) }}</span></td>
                  <td style="text-align:center;" (click)="$event.stopPropagation()">
                    <div style="display:flex; gap:6px; justify-content:center; align-items:center;">
                      <button type="button" class="action-icon-btn btn-teal" (click)="openCustodyDetailModal(custody)" data-tooltip="تفاصيل العهدة" title="تفاصيل العهدة">
                        <i class="fa-solid fa-eye"></i>
                      </button>
                      <button *ngIf="custody.status === 'open'" class="action-icon-btn btn-emerald" (click)="openReturnCustodyModal(custody)" data-tooltip="تسوية وتصفية حساب العهدة" title="تسوية وتصفية حساب العهدة">
                        <i class="fa-solid fa-file-invoice-dollar"></i>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="custodyAccounts.length === 0">
                  <td colspan="7">
                    <div class="empty-state" style="padding:28px 16px; text-align:center;">
                      <div class="empty-state-icon" style="font-size:1.6rem; color:var(--violet-light); margin-bottom:8px;"><i class="fa-solid fa-hand-holding-dollar"></i></div>
                      <div class="empty-state-title" style="font-size:0.92rem; font-weight:700; color:var(--text);">لا توجد عهد مالية مصروفة</div>
                      <div class="empty-state-desc" style="font-size:0.8rem; color:var(--text-2); margin-top:4px;">لم يتم تسجيل أية عهد مالية مصروفة لمدراء الأقسام أو الموظفين حالياً. انقر على "صرف عهدة جديدة" للبدء.</div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 4: PARTNER SPLITS -->
      <div class="tab-content" *ngIf="!pageLoading && activeTab === 'partners'">
        <div class="section-card glass-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <h3 style="font-size:1rem; color:var(--text); font-weight:700; margin:0;"><i class="fa-solid fa-users-rectangle" style="color:var(--amber-light);"></i> تقرير توزيع أرباح الشركاء في المراكز والأقسام</h3>
              <p style="font-size:0.78rem; color:var(--text-2); margin:4px 0 0 0;">اضغط على أي قسم أو شريك لعرض تفاصيل الإيرادات والمصروفات وتكلفة المهام وحساب الشراكة</p>
            </div>
          </div>
          <div class="table-responsive margin-top">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>القسم / المركز</th>
                  <th>الشريك الخارجي</th>
                  <th>نسبة الشريك</th>
                  <th>إجمالي الإيرادات</th>
                  <th>إجمالي المصروفات</th>
                  <th>صافي الربح</th>
                  <th>حصة الشريك الصافية</th>
                  <th>حصة الوكالة الصافية</th>
                  <th style="text-align:center;">التفاصيل</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let ps of partnerSplits" class="clickable-finance-row" (click)="openPartnerDetailModal(ps)" title="اضغط لعرض تفاصيل إيرادات ومصروفات القسم والشريك">
                  <td style="font-weight:700; color:var(--text);"><span class="interactive-entity-link">{{ ps.department_name }}</span></td>
                  <td style="color:var(--text-2); font-weight:600;">{{ ps.partner_name }}</td>
                  <td><span class="badge badge-a">{{ ps.partner_percentage }}%</span></td>
                  <td style="color:var(--emerald-light); font-weight:700;">{{ ps.total_income | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--rose-light); font-weight:700;">{{ ps.total_expenses | number:'1.2-2' }} ج.م</td>
                  <td style="font-weight:700; color:var(--text);">{{ ps.net_profit | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--amber-light); font-weight:700;">{{ ps.partner_share | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--emerald-light); font-weight:700;">{{ ps.company_share | number:'1.2-2' }} ج.م</td>
                  <td style="text-align:center;" (click)="$event.stopPropagation()">
                    <button type="button" class="btn-action primary" (click)="openPartnerDetailModal(ps)">
                      <i class="fa-solid fa-eye"></i> كشف الشريك
                    </button>
                  </td>
                </tr>
                <tr *ngIf="partnerSplits.length === 0">
                  <td colspan="9">
                    <div class="empty-state" style="padding:28px 16px; text-align:center;">
                      <div class="empty-state-icon" style="font-size:1.6rem; color:var(--amber-light); margin-bottom:8px;"><i class="fa-solid fa-users-slash"></i></div>
                      <div class="empty-state-title" style="font-size:0.92rem; font-weight:700; color:var(--text);">لا توجد بيانات أرباح شركاء</div>
                      <div class="empty-state-desc" style="font-size:0.8rem; color:var(--text-2); margin-top:4px;">لا توجد صفقات أو شركاء خارجيين مرتبطين بأقسام مسجلة في التقرير الحالي.</div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 5: PAYROLL DUE & EMPLOYEE STATEMENT -->
      <div class="tab-content" *ngIf="!pageLoading && activeTab === 'payroll'">
        <div class="section-card glass-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px;">
            <div>
              <h3 style="font-size:1rem; color:var(--text); font-weight:700; margin:0;"><i class="fa-solid fa-money-check-dollar" style="color:var(--teal-light); margin-left:6px;"></i> ملخص المرتبات والمستحقات المالية للموظفين</h3>
              <p style="font-size:0.78rem; color:var(--text-2); margin-top:4px; margin-bottom:0;">اضغط على أي موظف لفتح كشف حسابه التفصيلي (الراتب، أرباح المهام، العمولات، الحوافز والمكافآت، الخصومات، السلف، وسجل الأعمال)</p>
            </div>
            <div style="min-width:280px;">
              <app-prime-picker-select
                [items]="employees"
                optionLabel="name"
                optionValue="id"
                placeholder="🔍 بحث سريع وعرض كشف حساب موظف..."
                (onChange)="onQuickEmployeeStatementSelect($event)"
              ></app-prime-picker-select>
            </div>
          </div>
          <div class="table-responsive margin-top">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>الموظف</th>
                  <th>القسم</th>
                  <th>نظام الدفع</th>
                  <th>الراتب الأساسي</th>
                  <th>أرباح المهام</th>
                  <th>العمولات</th>
                  <th>السلف (-)</th>
                  <th>الخصومات (-)</th>
                  <th>الحوافز والمكافآت (+)</th>
                  <th>الصافي المستحق</th>
                  <th class="no-print" style="text-align:center;">إجراءات والكشف</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of payrollSummary" class="clickable-finance-row" (click)="selectEmployeeForStatement(p)" title="اضغط لفتح كشف الحساب التفصيلي للموظف (المرتب، الحوافز، الخصومات، السلف، والمهام)">
                  <td style="font-weight:700; color:var(--text);">
                    <div style="display:flex; align-items:center; gap:8px;">
                      <span class="row-avatar-mini">{{ (p.employee_name || 'م')[0] }}</span>
                      <div>
                        <div class="interactive-entity-link">{{ p.employee_name }}</div>
                        <small style="color:var(--text-3); font-size:0.72rem; font-weight:500;">{{ p.tasks_count || 0 }} مهام منجزة • {{ (p.ledger_entries?.length || 0) }} حركات مالية</small>
                      </div>
                    </div>
                  </td>
                  <td style="color:var(--text-2);">{{ p.department_name }}</td>
                  <td><span class="badge badge-v">{{ getPaymentTypeLabel(p.payment_type) }}</span></td>
                  <td style="font-weight:700;">{{ p.base_salary | number:'1.2-2' }}</td>
                  <td style="font-weight:600;">{{ p.task_earnings | number:'1.2-2' }}</td>
                  <td style="color:var(--teal-light); font-weight:600;">{{ p.commission_earnings | number:'1.2-2' }}</td>
                  <td style="color:var(--rose-light); font-weight:700;">-{{ p.advances | number:'1.2-2' }}</td>
                  <td style="color:var(--rose-light); font-weight:700;">-{{ p.deductions | number:'1.2-2' }}</td>
                  <td style="color:var(--emerald-light); font-weight:700;">+{{ p.bonuses | number:'1.2-2' }}</td>
                  <td style="color:var(--teal-light); font-weight:800; font-size:0.95rem;">{{ p.net_payable | number:'1.2-2' }} ج.م</td>
                  <td class="no-print" style="text-align:center;" (click)="$event.stopPropagation()">
                    <div style="display:flex; gap:6px; justify-content:center; align-items:center;">
                      <button type="button" class="btn-action primary" (click)="selectEmployeeForStatement(p)" title="عرض كشف حساب وأعمال الموظف">
                        <i class="fa-solid fa-file-invoice-dollar"></i> كشف الحساب والسجل
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="payrollSummary.length === 0">
                  <td colspan="11">
                    <div class="empty-state" style="padding:28px 16px; text-align:center;">
                      <div class="empty-state-icon" style="font-size:1.6rem; color:var(--teal-light); margin-bottom:8px;"><i class="fa-solid fa-money-check-dollar"></i></div>
                      <div class="empty-state-title" style="font-size:0.92rem; font-weight:700; color:var(--text);">لا توجد بيانات مرتبات أو استحقاقات</div>
                      <div class="empty-state-desc" style="font-size:0.8rem; color:var(--text-2); margin-top:4px;">لا توجد سجلات مرتبات أو استحقاقات منفذة في النطاق الزمني والفلتر المختار.</div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 6: FIXED ASSETS & CAPITAL -->
      <div class="tab-content" *ngIf="!pageLoading && activeTab === 'assets'">
        <!-- Capital & Assets KPI Strip -->
        <div class="kpi-grid" style="margin-bottom:16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
          <div class="kpi-card glass-panel">
            <div class="kpi-header">
              <span class="kpi-title">إجمالي رأس مال الشركاء</span>
              <div class="kpi-icon icon-violet"><i class="fa-solid fa-users"></i></div>
            </div>
            <div class="kpi-value text-violet">{{ (partnersMeta.total_capital || 0) | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer"><span class="kpi-subtext">{{ partners.length }} شركاء مسجلين</span></div>
          </div>

          <div class="kpi-card glass-panel">
            <div class="kpi-header">
              <span class="kpi-title">المسحوب للأصول الثابتة</span>
              <div class="kpi-icon icon-rose"><i class="fa-solid fa-boxes-packing"></i></div>
            </div>
            <div class="kpi-value text-rose">-{{ (partnersMeta.total_fixed_assets || 0) | number:'1.2-2' }} <small>ج.م</small></div>
            <div class="kpi-footer"><span class="kpi-subtext">تُخصم تلقائياً من رأس مال الشركة</span></div>
          </div>

          <div class="kpi-card glass-panel">
            <div class="kpi-header">
              <span class="kpi-title">صافي رأس المال المتبقي</span>
              <div class="kpi-icon icon-emerald"><i class="fa-solid fa-vault"></i></div>
            </div>
            <div class="kpi-value" [ngClass]="(partnersMeta.remaining_capital || 0) >= 0 ? 'text-emerald' : 'text-rose'">
              {{ (partnersMeta.remaining_capital || 0) | number:'1.2-2' }} <small>ج.م</small>
            </div>
            <div class="kpi-footer"><span class="kpi-subtext">رأس المال المدفوع - الأصول الثابتة</span></div>
          </div>
        </div>

        <!-- Partners & Capital Table -->
        <div class="section-card glass-panel" style="margin-bottom:20px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px;">
            <div>
              <h3 style="font-size:1rem; color:var(--text); font-weight:700; margin:0;">
                <i class="fa-solid fa-handshake" style="color:var(--teal-light); margin-left:6px;"></i> الشركاء وحصص رأس المال
              </h3>
              <p style="font-size:0.78rem; color:var(--text-2); margin-top:4px; margin-bottom:0;">
                سجل الشركاء والمبالغ المدفوعة من كل شريك — تُحسب نسبة الشراكة المئوية تلقائياً من إجمالي رأس المال.
              </p>
            </div>
            <button type="button" class="btn-action primary" (click)="openAddPartnerModal()">
              <i class="fa-solid fa-user-plus"></i> إضافة شريك جديد
            </button>
          </div>

          <div class="table-responsive">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>اسم الشريك</th>
                  <th>الهاتف</th>
                  <th>البريد الإلكتروني</th>
                  <th>المبلغ المدفوع (ج.م)</th>
                  <th>نسبة الشراكة (%)</th>
                  <th>ملاحظات</th>
                  <th style="text-align:center;">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let partner of partners">
                  <td style="font-weight:700; color:var(--text);">{{ partner.name }}</td>
                  <td style="color:var(--text-2); direction:ltr; text-align:right;">{{ partner.phone || '-' }}</td>
                  <td style="color:var(--text-2);">{{ partner.email || '-' }}</td>
                  <td style="color:var(--emerald-light); font-weight:800;">{{ partner.paid_amount | number:'1.2-2' }} ج.م</td>
                  <td>
                    <span class="badge badge-v" style="font-weight:800;">{{ partner.partnership_percentage | number:'1.2-2' }}%</span>
                  </td>
                  <td style="color:var(--text-2); font-size:0.82rem;">{{ partner.notes || '-' }}</td>
                  <td style="text-align:center;">
                    <div style="display:flex; gap:6px; justify-content:center;">
                      <button type="button" class="action-icon-btn btn-teal" (click)="openEditPartnerModal(partner)" title="تعديل بيانات الشريك">
                        <i class="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button type="button" class="action-icon-btn btn-rose" (click)="deletePartner(partner)" title="حذف الشريك">
                        <i class="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="partners.length === 0">
                  <td colspan="7" style="text-align:center; padding:24px; color:var(--text-2);">
                    لا يوجد شركاء مسجلون حالياً. انقر على "إضافة شريك جديد" لتسجيل حصص رأس المال.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="section-card glass-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px;">
            <div>
              <h3 style="font-size:1rem; color:var(--text); font-weight:700; margin:0;">
                <i class="fa-solid fa-vault" style="color:var(--violet-light); margin-left:6px;"></i> سجل الأصول الثابتة ورأس المال
              </h3>
              <p style="font-size:0.78rem; color:var(--text-2); margin-top:4px; margin-bottom:0;">
                سجل الأجهزة والمعدات والأصول المملوكة للشركة وتقييمها المالي — اضغط على أي أصل لعرض بطاقة تفاصيله الكاملة.
              </p>
            </div>
            <button type="button" class="btn-action primary" (click)="openAddAssetModal()">
              <i class="fa-solid fa-plus"></i> إضافة أصل ثابت جديد
            </button>
          </div>

          <div class="table-responsive">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>اسم الأصل الثابت</th>
                  <th>القسم المستفيد</th>
                  <th>قيمة الأصل (ج.م)</th>
                  <th>تاريخ الشراء / الاستحواذ</th>
                  <th>التفاصيل والملاحظات</th>
                  <th style="text-align:center;">عرض</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let a of fixedAssets" class="clickable-finance-row" (click)="openAssetDetailModal(a)">
                  <td style="font-weight:700; color:var(--text);"><span class="interactive-entity-link">{{ a.name }}</span></td>
                  <td style="color:var(--text-2);">{{ a.department?.name || 'عام / الشركة' }}</td>
                  <td style="color:var(--emerald-light); font-weight:800; font-size:0.95rem;">{{ a.value | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--text-2);">{{ a.purchase_date || 'غير محدد' }}</td>
                  <td style="color:var(--text-2); font-size:0.82rem;">{{ a.notes || '-' }}</td>
                  <td style="text-align:center;" (click)="$event.stopPropagation()">
                    <button type="button" class="action-icon-btn btn-teal" (click)="openAssetDetailModal(a)" title="تفاصيل الأصل">
                      <i class="fa-solid fa-eye"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="fixedAssets.length === 0">
                  <td colspan="6" style="text-align:center; padding:24px; color:var(--text-2);">
                    لا توجد أصول ثابتة مسجلة حالياً. انقر على "إضافة أصل ثابت جديد" لإضافة أصل.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- PrimeNG Dialog: Add / Edit Ledger Entry -->
      <p-dialog [(visible)]="showLedgerModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeLedgerModal()" [header]="editingLedgerId ? 'تعديل المعاملة المالية' : 'تسجيل قسط / حركة مالية جديدة'" [style]="{ width: '92vw', maxWidth: '640px' }">
        <form [formGroup]="ledgerForm" (ngSubmit)="saveLedgerEntry()">
          <div class="form-grid" style="padding: 10px 0;">
            <div class="form-group">
              <label>نوع الحركة <span class="required">*</span></label>
              <app-prime-picker-select
                formControlName="type"
                [items]="ledgerTypes"
                optionLabel="label"
                optionValue="id"
                placeholder="اختر نوع الحركة..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group">
              <label>التصنيف <span class="required">*</span></label>
              <app-prime-picker-select
                formControlName="category_id"
                [items]="categories"
                optionLabel="name_ar"
                optionValue="id"
                placeholder="اختر التصنيف..."
                addNewLabel="+ إضافة تصنيف جديد"
                (addNew)="triggerAddCategory()"
              ></app-prime-picker-select>
            </div>
            <div class="form-group">
              <label>المبلغ (ج.م) <span class="required">*</span></label>
              <input type="number" pInputText formControlName="amount" placeholder="500" />
            </div>
            <div class="form-group">
              <label>طريقة الدفع <span class="required">*</span></label>
              <app-prime-picker-select
                formControlName="payment_method"
                [items]="paymentMethodsList"
                optionLabel="label"
                optionValue="id"
                placeholder="اختر طريقة الدفع..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group" *ngIf="ledgerForm.get('type')?.value !== 'income'">
              <label>القسم / المركز المرتبط</label>
              <app-prime-picker-select
                formControlName="department_id"
                [items]="departments"
                optionLabel="name"
                optionValue="id"
                placeholder="اختر القسم..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group" *ngIf="ledgerForm.get('type')?.value !== 'income'">
              <label>الموظف المستلم / المرتبط بالحركة</label>
              <app-prime-picker-select
                formControlName="employee_id"
                [items]="employees"
                optionLabel="name"
                optionValue="id"
                placeholder="اختر الموظف (سلفة، حافز، مرتب...)..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group" *ngIf="ledgerForm.get('type')?.value === 'income'">
              <label>العميل <span class="required">*</span></label>
              <app-prime-picker-select
                formControlName="client_id"
                [items]="clientsList"
                optionLabel="name"
                optionValue="id"
                placeholder="اختر العميل..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group" *ngIf="ledgerForm.get('type')?.value === 'income'">
              <label>الصفقة المرتبطة (اختياري)</label>
              <app-prime-picker-select
                formControlName="deal_id"
                [items]="filteredClientDeals"
                optionLabel="title"
                optionValue="id"
                placeholder="اختر الصفقة (اختياري)..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group">
              <label>تاريخ القيد</label>
              <p-datepicker formControlName="date" dateFormat="yy-mm-dd" [showIcon]="true" [iconDisplay]="'input'" [appendTo]="'body'" placeholder="اختر تاريخ القيد..." styleClass="w-full"></p-datepicker>
            </div>
            <div class="form-group full-width" *ngIf="salaryCapInfo && salaryCapInfo.base_salary > 0 && ledgerForm.get('type')?.value === 'expense'">
              <div style="padding:10px 14px; border-radius:10px; border:1px solid;"
                   [style.border-color]="isSalaryCapExceeded ? 'rgba(244,63,94,0.5)' : 'rgba(20,184,166,0.35)'"
                   [style.background]="isSalaryCapExceeded ? 'rgba(244,63,94,0.12)' : 'rgba(20,184,166,0.08)'">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; font-size:0.82rem; font-weight:700;">
                  <span>المرتب الأساسي: <strong>{{ salaryCapInfo.base_salary | number:'1.2-2' }} ج.م</strong></span>
                  <span>المسحوب هذا الشهر (مرتب/سلف/خصم/غياب): <strong>{{ salaryCapInfo.used_amount | number:'1.2-2' }} ج.م</strong></span>
                  <span [style.color]="isSalaryCapExceeded ? '#fb7185' : '#2dd4bf'">
                    المتبقي المسموح به: <strong>{{ salaryCapInfo.remaining_amount | number:'1.2-2' }} ج.م</strong>
                  </span>
                </div>
                <div *ngIf="isSalaryCapExceeded" style="margin-top:6px; color:#fb7185; font-size:0.82rem; font-weight:800;">
                  <i class="fa-solid fa-triangle-exclamation"></i> تنبيه: المبلغ المدخل أكبر من المتبقي من حق الموظف في مرتب هذا الشهر! لا يمكن صرف أكثر من المتبقي ({{ salaryCapInfo.remaining_amount | number:'1.2-2' }} ج.م).
                </div>
              </div>
            </div>
            <div class="form-group full-width">
              <label>الوصف والملاحظات</label>
              <textarea pTextarea formControlName="description" rows="2" placeholder="وصف الحركة المالية..."></textarea>
            </div>
          </div>

          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closeLedgerModal()">إلغاء</button>
            <button type="submit" class="btn-dialog-submit" [disabled]="ledgerForm.invalid || loading || isSalaryCapExceeded">
              {{ loading ? 'جاري المعالجة...' : (editingLedgerId ? 'تأكيد وتعديل القيد' : 'تأكيد وحفظ القيد') }}
            </button>
          </div>
        </form>
      </p-dialog>

      <!-- PrimeNG Dialog: Quick Add Category Modal -->
      <p-dialog [(visible)]="showCatModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeCatModal()" header="إضافة فئة مالية جديدة" [style]="{ width: '90vw', maxWidth: '420px' }">
        <div style="padding:10px 0; display:flex; flex-direction:column; gap:14px;">
          <div class="form-group">
            <label>اسم الفئة المالـية <span class="required">*</span></label>
            <input type="text" pInputText [(ngModel)]="catNameInput" placeholder="مثال: إعلانات ممولة أو أدوات مكتبية..." />
          </div>
        </div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-dialog-cancel" (click)="closeCatModal()">إلغاء</button>
          <button type="button" class="btn-dialog-submit" [disabled]="!catNameInput || !catNameInput.trim()" (click)="saveCategory()">حفظ الفئة</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Issue Custody Modal -->
      <p-dialog [(visible)]="showCustodyModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeCustodyModal()" header="صرف عهدة مالية لموظف" [style]="{ width: '90vw', maxWidth: '460px' }">
        <div style="padding:10px 0; display:flex; flex-direction:column; gap:14px;">
          <div class="form-group">
            <label>القسم المستهدف <span class="required">*</span></label>
            <app-prime-picker-select
              [(ngModel)]="custodyDeptId"
              (ngModelChange)="onCustodyDeptChange()"
              [items]="departments"
              optionLabel="name"
              optionValue="id"
              placeholder="اختر القسم أولاً..."
            ></app-prime-picker-select>
          </div>
          <div class="form-group" *ngIf="custodyDeptId">
            <label>الموظف / مدير القسم المستلم <span class="required">*</span></label>
            <app-prime-picker-select
              [(ngModel)]="custodyEmpId"
              [items]="filteredCustodyEmployees"
              optionLabel="displayName"
              optionValue="id"
              placeholder="اختر الموظف أو المشرف..."
            ></app-prime-picker-select>
          </div>
          <div class="form-group" *ngIf="custodyEmpId">
            <label>مبلغ العهدة المسلمة (ج.م) <span class="required">*</span></label>
            <input type="number" pInputText [(ngModel)]="custodyAmount" placeholder="0" />
          </div>
          <div class="form-group" *ngIf="custodyEmpId">
            <label>ملاحظات وبيان العهدة (اختياري)</label>
            <input type="text" pInputText [(ngModel)]="custodyNotes" placeholder="أدخل أية تفاصيل أو ملاحظات للعهدة..." />
          </div>
        </div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-dialog-cancel" (click)="closeCustodyModal()">إلغاء</button>
          <button type="button" class="btn-dialog-submit" [disabled]="!custodyEmpId || custodyAmount <= 0" (click)="saveIssueCustody()">صرف العهدة</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Return Custody Modal -->
      <p-dialog [(visible)]="showReturnCustodyModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeReturnCustodyModal()" header="تسوية وتصفية عهدة مالية" [style]="{ width: '92vw', maxWidth: '500px' }">
        <div style="padding:10px 0; display:flex; flex-direction:column; gap:16px;" *ngIf="selectedCustody">
          
          <div style="background:rgba(44, 170, 160, 0.08); border:1px solid var(--border); border-radius: 8px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span style="font-size:0.88rem; color:var(--text-2);">الموظف: <strong style="color:var(--text);">{{ selectedCustody.employee?.name }}</strong></span>
            <span style="font-size:0.88rem; color:var(--text-2);">مبلغ العهدة الأصلي: <strong style="color:var(--violet-light);">{{ selectedCustody.issued_amount | number:'1.2-2' }} ج.م</strong></span>
          </div>

          <div class="form-group">
            <label>المبلغ المتبقي / المرجع للخزينة (ج.م) <span class="required">*</span></label>
            <input type="number" pInputText [(ngModel)]="returnedAmount" placeholder="0" />
            <small style="color:var(--rose-light); font-weight:600; margin-top:4px; display:block;" *ngIf="selectedCustody.issued_amount - returnedAmount > 0">
              <i class="fa-solid fa-calculator"></i> سيتم تسجيل مبلغ {{ (selectedCustody.issued_amount - returnedAmount) | number:'1.2-2' }} ج.م كمصروفات عهدة فعلية
            </small>
          </div>

          <div class="form-group">
            <label>تصنيف المصروفات الفعلي</label>
            <p-dropdown
              [(ngModel)]="returnCategoryId"
              [options]="categories"
              optionLabel="name_ar"
              optionValue="id"
              placeholder="اختر تصنيف المصروفات (اختياري)..."
              [appendTo]="'body'"
              [style]="{ width: '100%' }"
            ></p-dropdown>
          </div>

          <div class="form-group">
            <label>ملاحظات وبيان المصروفات (في أي البنود تم صرف العهدة) <span class="required">*</span></label>
            <textarea
              pTextarea
              rows="3"
              [(ngModel)]="returnNotes"
              placeholder="مثال: تم شراء أدوات مكتبية ومستلزمات تصوير وتأمين انتقالات..."
              style="width:100%; border-radius: 8px; background:var(--bg-input); color:var(--text); border:1px solid var(--border); padding:10px; font-family:inherit; font-size:0.88rem;"
            ></textarea>
          </div>

        </div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-dialog-cancel" (click)="closeReturnCustodyModal()">إلغاء</button>
          <button type="button" class="btn-dialog-submit" (click)="saveReturnCustody()">تأكيد وإتمام التسوية</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Comprehensive Employee Statement, Salary, Bonuses, Deductions & Work History Modal -->
      <p-dialog
        [(visible)]="showStatementModal"
        [modal]="true"
        [dismissableMask]="true"
        [appendTo]="'body'"
        [header]="'كشف الحساب والسجل المالي التفصيلي للموظف: ' + (selectedEmployeeStatement?.employee_name || '')"
        [style]="{ width: '94vw', maxWidth: '1080px' }"
      >
        <div *ngIf="selectedEmployeeStatement" style="padding: 8px 0;">
          <!-- Employee Header Banner & Quick Financial Actions -->
          <div class="emp-statement-hero">
            <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
              <div class="emp-statement-avatar">{{ (selectedEmployeeStatement.employee_name || 'م')[0] }}</div>
              <div>
                <h4 style="font-size:1.1rem; font-weight:800; color:var(--text); margin:0 0 4px 0; display:flex; align-items:center; gap:8px;">
                  {{ selectedEmployeeStatement.employee_name }}
                  <span class="badge badge-v">{{ getPaymentTypeLabel(selectedEmployeeStatement.payment_type) }}</span>
                </h4>
                <div style="font-size:0.8rem; color:var(--text-2); display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                  <span><i class="fa-solid fa-sitemap" style="color:var(--teal-light); margin-left:4px;"></i> القسم: <strong>{{ selectedEmployeeStatement.department_name }}</strong></span>
                  <span *ngIf="selectedEmployeeStatement.employee_phone"><i class="fa-solid fa-phone" style="color:var(--teal-light); margin-left:4px;"></i> {{ selectedEmployeeStatement.employee_phone }}</span>
                  <span *ngIf="selectedEmployeeStatement.employee_email"><i class="fa-solid fa-envelope" style="color:var(--teal-light); margin-left:4px;"></i> {{ selectedEmployeeStatement.employee_email }}</span>
                  <span *ngIf="filterFromDate || filterToDate"><i class="fa-regular fa-calendar" style="color:var(--amber-light); margin-left:4px;"></i> الفترة: {{ filterFromDate ? formatDatePayload(filterFromDate) : 'البداية' }} إلى {{ filterToDate ? formatDatePayload(filterToDate) : 'اليوم' }}</span>
                </div>
              </div>
            </div>

            <!-- Quick Actions for Employee Financials -->
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <button type="button" class="btn-quick-fin bonus" (click)="openQuickEmployeeEntry(selectedEmployeeStatement, 'bonus')">
                <i class="fa-solid fa-gift"></i> + مكافأة / حافز
              </button>
              <button type="button" class="btn-quick-fin deduction" (click)="openQuickEmployeeEntry(selectedEmployeeStatement, 'deduction')">
                <i class="fa-solid fa-circle-minus"></i> - خصم / جزاء
              </button>
              <button type="button" class="btn-quick-fin advance" (click)="openQuickEmployeeEntry(selectedEmployeeStatement, 'advance')">
                <i class="fa-solid fa-hand-holding-dollar"></i> - تسجيل سلفة
              </button>
              <button type="button" class="btn-quick-fin salary" (click)="openQuickEmployeeEntry(selectedEmployeeStatement, 'salary')">
                <i class="fa-solid fa-money-check-dollar"></i> صرف راتب
              </button>
            </div>
          </div>

          <!-- Actual Working Days (30-Day Standard) Control -->
          <div class="glass-panel" style="padding:12px 16px; border-radius:10px; border:1px solid var(--border); margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
            <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap; font-size:0.84rem;">
              <span><i class="fa-solid fa-calendar-days" style="color:var(--teal-light); margin-left:4px;"></i> أيام الشهر الثابتة: <strong>30 يوم</strong></span>
              <span>المرتب الأساسي الثابت: <strong>{{ selectedEmployeeStatement.base_salary | number:'1.2-2' }} ج.م</strong></span>
              <span style="color:var(--amber-light);">
                المستحق الفعلي للشهر ({{ workingDaysInput }} يوم):
                <strong>{{ ((selectedEmployeeStatement.base_salary / 30) * (workingDaysInput || 0)) | number:'1.2-2' }} ج.م</strong>
              </span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <label style="font-size:0.8rem; font-weight:700; color:var(--text-2); margin:0;">أيام العمل الفعلي:</label>
              <input type="number" min="0" max="30" pInputText [(ngModel)]="workingDaysInput" [ngModelOptions]="{standalone: true}" style="width:76px; text-align:center; padding:6px 8px;" />
              <button type="button" class="btn-action primary" (click)="saveEmployeeWorkingDays()" [disabled]="savingWorkingDays">
                <i class="fa-solid fa-check"></i> {{ savingWorkingDays ? 'جاري الحفظ...' : 'حفظ الأيام' }}
              </button>
            </div>
          </div>

          <!-- 7 Detailed Financial Breakdown Cards for Employee -->
          <div class="emp-breakdown-grid">
            <div class="emp-fin-box violet" (click)="employeeStatementTab = 'ledger'; employeeLedgerSubFilter = 'salary'">
              <div class="efb-head">
                <span>الراتب الأساسي</span>
                <i class="fa-solid fa-building-user"></i>
              </div>
              <div class="efb-val">{{ selectedEmployeeStatement.base_salary | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">المنصرف من الرواتب: {{ (selectedEmployeeStatement.salaries_paid || 0) | number:'1.2-2' }} ج.م</div>
            </div>

            <div class="emp-fin-box teal" (click)="employeeStatementTab = 'tasks'">
              <div class="efb-head">
                <span>أرباح المهام والإنتاج</span>
                <i class="fa-solid fa-list-check"></i>
              </div>
              <div class="efb-val text-teal">+{{ selectedEmployeeStatement.task_earnings | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">إجمالي {{ selectedEmployeeStatement.tasks_count || 0 }} مهمة مكتملة</div>
            </div>

            <div class="emp-fin-box cyan" (click)="employeeStatementTab = 'commissions'">
              <div class="efb-head">
                <span>العمولات والمبيعات</span>
                <i class="fa-solid fa-percent"></i>
              </div>
              <div class="efb-val" style="color:#06b6d4;">+{{ selectedEmployeeStatement.commission_earnings | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">{{ (selectedEmployeeStatement.sales_deals_list?.length || 0) }} صفقات مبيعات</div>
            </div>

            <div class="emp-fin-box emerald" (click)="employeeStatementTab = 'ledger'; employeeLedgerSubFilter = 'bonus'">
              <div class="efb-head">
                <span>الحوافز والمكافآت (+)</span>
                <i class="fa-solid fa-award"></i>
              </div>
              <div class="efb-val text-emerald">+{{ (selectedEmployeeStatement.bonuses || 0) | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">{{ getEmployeeEntriesBySubtype('bonus').length }} حركات مكافأة وحافز</div>
            </div>

            <div class="emp-fin-box rose" (click)="employeeStatementTab = 'ledger'; employeeLedgerSubFilter = 'deduction'">
              <div class="efb-head">
                <span>الخصومات والجزاءات (-)</span>
                <i class="fa-solid fa-arrow-trend-down"></i>
              </div>
              <div class="efb-val text-rose">-{{ (selectedEmployeeStatement.deductions || 0) | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">{{ getEmployeeEntriesBySubtype('deduction').length }} حركات خصم مسجلة</div>
            </div>

            <div class="emp-fin-box coral" (click)="employeeStatementTab = 'ledger'; employeeLedgerSubFilter = 'advance'">
              <div class="efb-head">
                <span>السلف والمسحوبات (-)</span>
                <i class="fa-solid fa-Money-bill-transfer"></i>
              </div>
              <div class="efb-val text-rose">-{{ (selectedEmployeeStatement.advances || 0) | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">{{ getEmployeeEntriesBySubtype('advance').length }} سلف مسجلة على الموظف</div>
            </div>

            <div class="emp-fin-box amber highlight-net">
              <div class="efb-head">
                <span>الصافي المستحق للموظف</span>
                <i class="fa-solid fa-scale-balanced"></i>
              </div>
              <div class="efb-val text-amber" style="font-size:1.55rem;">{{ selectedEmployeeStatement.net_payable | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">شامل الراتب + المهام + الحوافز - الخصومات والسلف</div>
            </div>
          </div>

          <!-- Equation Formula Strip -->
          <div class="formula-explain-bar">
            <span class="feb-title"><i class="fa-solid fa-calculator"></i> تفصيل معادلة المستحق:</span>
            <span>المستحق الفعلي ({{ (selectedEmployeeStatement.prorated_salary ?? selectedEmployeeStatement.base_salary) | number:'1.0-0' }})</span>
            <span>+ المهام ({{ selectedEmployeeStatement.task_earnings | number:'1.0-0' }})</span>
            <span>+ العمولات ({{ selectedEmployeeStatement.commission_earnings | number:'1.0-0' }})</span>
            <span style="color:var(--emerald-light);">+ الحوافز ({{ (selectedEmployeeStatement.bonuses || 0) | number:'1.0-0' }})</span>
            <span style="color:var(--rose-light);">- الخصومات ({{ (selectedEmployeeStatement.deductions || 0) | number:'1.0-0' }})</span>
            <span style="color:var(--rose-light);">- السلف ({{ (selectedEmployeeStatement.advances || 0) | number:'1.0-0' }})</span>
            <strong style="color:var(--amber-light);">= {{ selectedEmployeeStatement.net_payable | number:'1.2-2' }} ج.م</strong>
          </div>

          <!-- Sub-Tabs inside Employee Statement -->
          <div class="finance-tabs-nav glass-panel" style="margin-top:16px; margin-bottom:16px;">
            <button type="button" [class.active]="employeeStatementTab === 'ledger'" (click)="employeeStatementTab = 'ledger'">
              <i class="fa-solid fa-receipt"></i> سجل الحركات المالية ({{ selectedEmployeeStatement.ledger_entries?.length || 0 }})
            </button>
            <button type="button" [class.active]="employeeStatementTab === 'tasks'" (click)="employeeStatementTab = 'tasks'">
              <i class="fa-solid fa-list-check"></i> سجل المهام والإنتاج ({{ selectedEmployeeStatement.tasks_count || 0 }})
            </button>
            <button type="button" [class.active]="employeeStatementTab === 'commissions'" (click)="employeeStatementTab = 'commissions'">
              <i class="fa-solid fa-handshake"></i> الصفقات والعمولات ({{ selectedEmployeeStatement.sales_deals_list?.length || 0 }})
            </button>
            <button type="button" [class.active]="employeeStatementTab === 'custody'" (click)="employeeStatementTab = 'custody'">
              <i class="fa-solid fa-hand-holding-dollar"></i> سجل العهد المالية ({{ selectedEmployeeStatement.custody_list?.length || 0 }})
            </button>
          </div>

          <!-- SUB-TAB 1: Direct Ledger Transactions (الرواتب، الحوافز، الخصومات، السلف) -->
          <div *ngIf="employeeStatementTab === 'ledger'" class="statement-subpanel">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
              <h4 style="font-size:0.95rem; font-weight:800; color:var(--text); margin:0; display:flex; align-items:center; gap:8px;">
                <i class="fa-solid fa-receipt" style="color:var(--amber);"></i> سجل القيود المالية للموظف (المرتب، الحوافز، الخصومات، السلف)
              </h4>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="hdr-date-chip" [class.active]="employeeLedgerSubFilter === 'all'" (click)="employeeLedgerSubFilter = 'all'">الكل ({{ selectedEmployeeStatement.ledger_entries?.length || 0 }})</button>
                <button type="button" class="hdr-date-chip" [class.active]="employeeLedgerSubFilter === 'bonus'" (click)="employeeLedgerSubFilter = 'bonus'">الحوافز والمكافآت ({{ getEmployeeEntriesBySubtype('bonus').length }})</button>
                <button type="button" class="hdr-date-chip" [class.active]="employeeLedgerSubFilter === 'deduction'" (click)="employeeLedgerSubFilter = 'deduction'">الخصومات ({{ getEmployeeEntriesBySubtype('deduction').length }})</button>
                <button type="button" class="hdr-date-chip" [class.active]="employeeLedgerSubFilter === 'advance'" (click)="employeeLedgerSubFilter = 'advance'">السلف ({{ getEmployeeEntriesBySubtype('advance').length }})</button>
                <button type="button" class="hdr-date-chip" [class.active]="employeeLedgerSubFilter === 'salary'" (click)="employeeLedgerSubFilter = 'salary'">الرواتب ({{ getEmployeeEntriesBySubtype('salary').length }})</button>
              </div>
            </div>

            <div class="table-responsive" style="max-height: 320px; overflow-y: auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>نوع البند</th>
                    <th>التصنيف</th>
                    <th>طريقة الدفع</th>
                    <th>المبلغ (ج.م)</th>
                    <th>البيان والتفاصيل</th>
                    <th>بواسطة</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let le of getFilteredEmployeeLedgerEntries()" class="clickable-finance-row" (click)="openLedgerDetailModal(le)">
                    <td style="color:var(--text-2); font-size:0.84rem; white-space:nowrap;">{{ le.date }}</td>
                    <td>
                      <span class="badge" [ngClass]="getEmployeeEntrySubtypeBadgeClass(le)">
                        {{ getEmployeeEntrySubtypeLabel(le) }}
                      </span>
                    </td>
                    <td style="font-weight:700;">{{ le.category_name }}</td>
                    <td><span class="method-badge">{{ getPaymentMethodLabel(le.payment_method) }}</span></td>
                    <td style="font-weight:800; white-space:nowrap;" [ngClass]="getEmployeeEntryAmountClass(le)">
                      {{ getEmployeeEntrySign(le) }}{{ le.amount | number:'1.2-2' }} ج.م
                    </td>
                    <td style="color:var(--text-2); font-size:0.85rem;">{{ le.description || '-' }}</td>
                    <td style="color:var(--text-3); font-size:0.78rem;">{{ le.created_by_name || 'الإدارة المالية' }}</td>
                  </tr>
                  <tr *ngIf="getFilteredEmployeeLedgerEntries().length === 0">
                    <td colspan="7" style="text-align:center; padding:22px; color:var(--text-2); font-size:0.85rem;">
                      لا توجد قيود مسجلة في هذا التصنيف للموظف خلال الفترة المحددة.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- SUB-TAB 2: Work Log Table -->
          <div *ngIf="employeeStatementTab === 'tasks'" class="statement-subpanel">
            <h4 style="font-size:0.95rem; font-weight:800; color:var(--text); margin:0 0 14px 0; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-list-check" style="color:var(--violet-light);"></i> سجل المهام والأعمال المنجزة خلال الفترة ({{ selectedEmployeeStatement.tasks_count }} مهمة)
            </h4>

            <div class="table-responsive" style="max-height: 320px; overflow-y: auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>اسم المهمة / العمل</th>
                    <th>العقد / الصفقة التابعة</th>
                    <th>تاريخ الإنجاز</th>
                    <th>حالة المهمة</th>
                    <th>المقابل المالي للموظف (ج.م)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let t of selectedEmployeeStatement.tasks_list">
                    <td style="color:var(--text-3); font-size:0.8rem;">#{{ t.id }}</td>
                    <td style="font-weight:700; color:var(--text);">{{ t.title }}</td>
                    <td style="color:var(--text-2);">{{ t.deal_title || 'عام' }}</td>
                    <td style="color:var(--text-2); font-size:0.82rem;">{{ t.date || 'تم حديثاً' }}</td>
                    <td><span class="badge badge-e">مكتمل ومستلم</span></td>
                    <td style="color:var(--teal-light); font-weight:800;">+{{ t.price | number:'1.2-2' }} ج.م</td>
                  </tr>
                  <tr *ngIf="!selectedEmployeeStatement.tasks_list || selectedEmployeeStatement.tasks_list.length === 0">
                    <td colspan="6">
                      <div class="empty-state" style="padding:24px 16px; text-align:center;">
                        <div class="empty-state-icon" style="font-size:1.5rem; color:var(--violet-light); margin-bottom:6px;"><i class="fa-solid fa-clipboard-check"></i></div>
                        <div class="empty-state-title" style="font-size:0.9rem; font-weight:700; color:var(--text);">لا توجد مهام منجزة لهذا الموظف</div>
                        <div class="empty-state-desc" style="font-size:0.78rem; color:var(--text-2); margin-top:4px;">لم يقُم الموظف بإكمال مهام لها مقابل مالي في النطاق الزمني المحدد.</div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- SUB-TAB 3: Sales Commissions Log -->
          <div *ngIf="employeeStatementTab === 'commissions'" class="statement-subpanel">
            <h4 style="font-size:0.95rem; font-weight:800; color:var(--text); margin:0 0 14px 0; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-handshake" style="color:var(--emerald-light);"></i> سجل الصفقات والعمولات البيعية للموظف
            </h4>
            <div class="table-responsive" style="max-height: 320px; overflow-y: auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>الصفقة / العقد</th>
                    <th>العميل</th>
                    <th>التاريخ</th>
                    <th>إجمالي الصفقة</th>
                    <th>نظام العمولة</th>
                    <th>العمولة المستحقة</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let sd of (selectedEmployeeStatement.sales_deals_list || [])">
                    <td style="font-weight:700; color:var(--text);">{{ sd.title }}</td>
                    <td style="color:var(--text-2);">{{ sd.client_name }}</td>
                    <td style="color:var(--text-2); font-size:0.82rem;">{{ sd.date }}</td>
                    <td style="font-weight:700;">{{ sd.deal_total | number:'1.2-2' }} ج.م</td>
                    <td><span class="badge badge-v">{{ sd.commission_type === 'percentage' ? sd.commission_value + '%' : 'مبلغ ثابت' }}</span></td>
                    <td style="color:var(--emerald-light); font-weight:800;">+{{ sd.commission_earned | number:'1.2-2' }} ج.م</td>
                  </tr>
                  <tr *ngIf="!selectedEmployeeStatement.sales_deals_list || selectedEmployeeStatement.sales_deals_list.length === 0">
                    <td colspan="6" style="text-align:center; padding:24px; color:var(--text-2);">
                      لا توجد عمولات مبيعات مسجلة لهذا الموظف في الفترة المحددة.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- SUB-TAB 4: Custody Log for Employee -->
          <div *ngIf="employeeStatementTab === 'custody'" class="statement-subpanel">
            <h4 style="font-size:0.95rem; font-weight:800; color:var(--text); margin:0 0 14px 0; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-hand-holding-dollar" style="color:var(--teal-light);"></i> سجل العهد المالية المسلمة للموظف
            </h4>
            <div class="table-responsive" style="max-height: 320px; overflow-y: auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>العهدة المصروفة</th>
                    <th>المسترد للخزينة</th>
                    <th>المنصرف الفعلي</th>
                    <th>الحالة</th>
                    <th>البيان والملاحظات</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let c of getEmployeeCustodyRecords()">
                    <td style="color:var(--text-2);">{{ c.date || (c.created_at | date:'yyyy-MM-dd') }}</td>
                    <td style="font-weight:700;">{{ c.issued_amount | number:'1.2-2' }} ج.م</td>
                    <td style="color:var(--emerald-light); font-weight:700;">{{ c.returned_amount | number:'1.2-2' }} ج.م</td>
                    <td style="color:var(--rose-light); font-weight:700;">{{ (c.issued_amount - c.returned_amount) | number:'1.2-2' }} ج.م</td>
                    <td><span class="badge" [ngClass]="getCustodyStatusClass(c.status)">{{ getCustodyStatusLabel(c.status) }}</span></td>
                    <td style="color:var(--text-2); font-size:0.84rem;">{{ c.notes || '-' }}</td>
                  </tr>
                  <tr *ngIf="getEmployeeCustodyRecords().length === 0">
                    <td colspan="6" style="text-align:center; padding:24px; color:var(--text-2);">
                      لا توجد عهد مالية مسجلة باسم هذا الموظف.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="dialog-footer-actions" style="margin-top:20px; justify-content:space-between;">
          <button type="button" class="btn-action primary" (click)="windowPrint()">
            <i class="fa-solid fa-print"></i> طباعة كشف حساب الموظف
          </button>
          <button type="button" class="btn-dialog-cancel" (click)="showStatementModal = false" style="display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-xmark"></i> إغلاق الكشف
          </button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Ledger / Expense / Income Entry Full Details & History Modal -->
      <p-dialog
        [(visible)]="showLedgerDetailModal"
        [modal]="true"
        [dismissableMask]="true"
        [appendTo]="'body'"
        [header]="'تفاصيل وسجل المعاملة المالية #' + (selectedLedgerEntry?.id || '')"
        [style]="{ width: '92vw', maxWidth: '760px' }"
      >
        <div *ngIf="selectedLedgerEntry" style="padding: 8px 0;">
          <!-- Hero Amount & Status Banner -->
          <div class="ledger-detail-hero" [ngClass]="selectedLedgerEntry.type === 'income' || selectedLedgerEntry.type === 'custody_returned' ? 'income-hero' : 'expense-hero'">
            <div>
              <span class="badge" [ngClass]="selectedLedgerEntry.type === 'income' || selectedLedgerEntry.type === 'custody_returned' ? 'badge-e' : 'badge-r'">
                {{ getLedgerTypeLabel(selectedLedgerEntry.type) }}
              </span>
              <h3 style="margin:8px 0 4px 0; font-size:1.15rem; font-weight:800; color:var(--text);">
                {{ selectedLedgerEntry.category?.name_ar || selectedLedgerEntry.category_name || 'قيد مالي عام' }}
              </h3>
              <div style="font-size:0.8rem; color:var(--text-2);">
                <i class="fa-regular fa-calendar" style="margin-left:4px;"></i> تاريخ القيد: <strong>{{ selectedLedgerEntry.date }}</strong>
                <span style="margin:0 8px;">•</span>
                <i class="fa-solid fa-wallet" style="margin-left:4px;"></i> طريقة الدفع: <strong>{{ getPaymentMethodLabel(selectedLedgerEntry.payment_method) }}</strong>
              </div>
            </div>
            <div style="text-align:left;">
              <div style="font-size:0.75rem; color:var(--text-2); font-weight:700;">قيمة المعاملة</div>
              <div style="font-size:1.75rem; font-weight:900;" [ngClass]="selectedLedgerEntry.type === 'income' || selectedLedgerEntry.type === 'custody_returned' ? 'text-success' : 'text-danger'">
                {{ selectedLedgerEntry.type === 'income' || selectedLedgerEntry.type === 'custody_returned' ? '+' : '-' }}{{ selectedLedgerEntry.amount | number:'1.2-2' }} <small style="font-size:0.9rem;">ج.م</small>
              </div>
            </div>
          </div>

          <!-- Detailed Metadata Grid -->
          <div class="detail-meta-grid">
            <div class="dmg-item">
              <span class="dmg-label"><i class="fa-solid fa-hashtag"></i> رقم القيد المرجعي</span>
              <span class="dmg-val">#{{ selectedLedgerEntry.id }}</span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label"><i class="fa-solid fa-tags"></i> التصنيف المالي</span>
              <span class="dmg-val">{{ selectedLedgerEntry.category?.name_ar || selectedLedgerEntry.category_name || 'عام' }}</span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label"><i class="fa-solid fa-building-user"></i> القسم / المركز المرتبط</span>
              <span class="dmg-val">{{ selectedLedgerEntry.department?.name || selectedLedgerEntry.department_name || 'الإدارة العامة' }}</span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label"><i class="fa-solid fa-user-shield"></i> تم التسجيل بواسطة</span>
              <span class="dmg-val">{{ selectedLedgerEntry.creator?.name || selectedLedgerEntry.created_by_name || 'مدير الحسابات' }}</span>
            </div>
            <div class="dmg-item" *ngIf="selectedLedgerEntry.employee || selectedLedgerEntry.employee_id">
              <span class="dmg-label"><i class="fa-solid fa-user-tie"></i> الموظف المرتبط بالمعاملة</span>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span class="dmg-val">{{ selectedLedgerEntry.employee?.name || selectedEmployeeStatement?.employee_name || ('موظف #' + selectedLedgerEntry.employee_id) }}</span>
                <button type="button" class="btn-action primary" style="padding:3px 10px; font-size:0.74rem;" (click)="showLedgerDetailModal = false; openEmployeeStatementById(selectedLedgerEntry.employee?.id || selectedLedgerEntry.employee_id)">
                  <i class="fa-solid fa-arrow-up-right-from-square"></i> فتح كشف الموظف
                </button>
              </div>
            </div>
            <div class="dmg-item" *ngIf="selectedLedgerEntry.client || selectedLedgerEntry.deal">
              <span class="dmg-label"><i class="fa-solid fa-handshake"></i> العميل / الصفقة المرتبطة</span>
              <span class="dmg-val">{{ selectedLedgerEntry.client?.name || '' }} {{ selectedLedgerEntry.deal ? ' - ' + selectedLedgerEntry.deal.title : '' }}</span>
            </div>
          </div>

          <!-- Full Description Box -->
          <div class="detail-desc-box">
            <div style="font-size:0.8rem; font-weight:800; color:var(--teal-light); margin-bottom:6px;">
              <i class="fa-solid fa-file-lines"></i> البيان والتفاصيل الكاملة للمعاملة:
            </div>
            <p style="margin:0; font-size:0.92rem; color:var(--text); line-height:1.6;">
              {{ selectedLedgerEntry.description || 'لا يوجد بيان نصي إضافي مسجل لهذه المعاملة.' }}
            </p>
          </div>

          <!-- Related Transactions in Same Category -->
          <div *ngIf="getRelatedCategoryEntries(selectedLedgerEntry).length > 0" style="margin-top:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <h4 style="font-size:0.9rem; font-weight:800; color:var(--text); margin:0;">
                <i class="fa-solid fa-clock-rotate-left" style="color:var(--violet-light); margin-left:6px;"></i>
                سجل الحركات الأخرى في نفس البند ({{ selectedLedgerEntry.category?.name_ar || selectedLedgerEntry.category_name || 'عام' }})
              </h4>
              <span style="font-size:0.8rem; font-weight:700; color:var(--teal-light);">
                إجمالي البند: {{ getCategoryTotalForEntry(selectedLedgerEntry) | number:'1.2-2' }} ج.م
              </span>
            </div>
            <div class="table-responsive" style="max-height:280px; overflow-y:auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>الموظف / الجهة</th>
                    <th>طريقة الدفع</th>
                    <th>المبلغ</th>
                    <th>البيان</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let rel of getRelatedCategoryEntries(selectedLedgerEntry)" class="clickable-finance-row" (click)="selectedLedgerEntry = rel">
                    <td style="font-size:0.8rem; color:var(--text-2);">{{ rel.date }}</td>
                    <td style="font-size:0.82rem; font-weight:600;">{{ rel.employee?.name || rel.client?.name || '-' }}</td>
                    <td><span class="method-badge">{{ getPaymentMethodLabel(rel.payment_method) }}</span></td>
                    <td style="font-weight:700;" [ngClass]="rel.type === 'income' ? 'text-success' : 'text-danger'">{{ rel.amount | number:'1.2-2' }} ج.م</td>
                    <td style="font-size:0.8rem; color:var(--text-2);">{{ rel.description || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="dialog-footer-actions" style="justify-content:space-between;">
          <div style="display:flex; gap:8px;" *ngIf="selectedLedgerEntry?.id">
            <button type="button" class="btn-action primary" (click)="showLedgerDetailModal = false; openEditLedgerModal(selectedLedgerEntry)">
              <i class="fa-solid fa-pen-to-square"></i> تعديل المعاملة
            </button>
            <button type="button" class="btn-action" style="color:var(--rose-light); border-color:rgba(244,63,94,0.3);" (click)="showLedgerDetailModal = false; deleteLedgerEntry(selectedLedgerEntry)">
              <i class="fa-solid fa-trash-can"></i> حذف
            </button>
          </div>
          <button type="button" class="btn-dialog-cancel" (click)="showLedgerDetailModal = false">إغلاق</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: KPI Drilldown Modal (Expenses Breakdown, Income Breakdown, Cashflow, Obligations, Receivables, Capital) -->
      <p-dialog
        [(visible)]="showKpiDrilldownModal"
        [modal]="true"
        [dismissableMask]="true"
        [appendTo]="'body'"
        [header]="getKpiDrilldownTitle()"
        [style]="{ width: '94vw', maxWidth: '1020px' }"
      >
        <div style="padding: 8px 0;">
          <!-- CASE 1 & 2: EXPENSES OR INCOME BREAKDOWN -->
          <div *ngIf="kpiDrilldownType === 'expenses' || kpiDrilldownType === 'income'">
            <div class="emp-statement-hero" style="margin-bottom:18px;">
              <div>
                <h4 style="margin:0 0 4px 0; font-size:1.05rem; font-weight:800; color:var(--text);">
                  {{ kpiDrilldownType === 'expenses' ? 'تحليل وتفاصيل إجمالي المصروفات حسب البنود والتصنيفات' : 'تحليل وتفاصيل إجمالي الإيرادات والتحصيلات المالية' }}
                </h4>
                <span style="font-size:0.82rem; color:var(--text-2);">
                  انقر على أي بند تصنيف لفلترة الجدول بالأسفل وعرض كافة حركاته، أو اضغط على أي قيد لفتح بطاقة تفاصيله
                </span>
              </div>
              <div style="text-align:left;">
                <div style="font-size:1.6rem; font-weight:900;" [ngClass]="kpiDrilldownType === 'expenses' ? 'text-rose' : 'text-emerald'">
                  {{ (kpiDrilldownType === 'expenses' ? summary.total_expenses : summary.total_income) | number:'1.2-2' }} <small style="font-size:0.9rem;">ج.م</small>
                </div>
              </div>
            </div>

            <!-- Category Breakdown Cards -->
            <h5 style="font-size:0.88rem; font-weight:800; color:var(--text-2); margin:0 0 10px 0;">
              <i class="fa-solid fa-layer-group" style="color:var(--teal-light); margin-left:6px;"></i>
              توزيع {{ kpiDrilldownType === 'expenses' ? 'المصروفات' : 'الإيرادات' }} حسب التصنيف (اضغط على التصنيف لعرض سجله):
            </h5>
            <div class="cat-breakdown-grid">
              <div
                class="cat-breakdown-card"
                [class.active]="drilldownCategoryFilter === ''"
                (click)="drilldownCategoryFilter = ''"
              >
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong style="font-size:0.86rem; color:var(--text);">كافة البنود والتصنيفات</strong>
                  <span class="badge badge-v">100%</span>
                </div>
                <div style="font-size:1.15rem; font-weight:900; margin-top:6px;" [ngClass]="kpiDrilldownType === 'expenses' ? 'text-rose' : 'text-emerald'">
                  {{ (kpiDrilldownType === 'expenses' ? summary.total_expenses : summary.total_income) | number:'1.2-2' }} ج.م
                </div>
              </div>

              <div
                *ngFor="let cat of getDrilldownCategoryBreakdown()"
                class="cat-breakdown-card"
                [class.active]="drilldownCategoryFilter === cat.category_name"
                (click)="drilldownCategoryFilter = (drilldownCategoryFilter === cat.category_name ? '' : cat.category_name)"
              >
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong style="font-size:0.86rem; color:var(--text);">{{ cat.category_name }}</strong>
                  <span class="badge" [ngClass]="kpiDrilldownType === 'expenses' ? 'badge-r' : 'badge-e'">{{ cat.percentage }}%</span>
                </div>
                <div style="font-size:1.1rem; font-weight:800; margin:6px 0 4px 0; color:var(--text);">
                  {{ cat.total | number:'1.2-2' }} <small style="font-size:0.76rem; color:var(--text-2);">ج.م ({{ cat.count }} حركة)</small>
                </div>
                <div class="mini-progress-track">
                  <div class="mini-progress-fill" [style.width.%]="cat.percentage" [style.background]="kpiDrilldownType === 'expenses' ? '#f43f5e' : '#10b981'"></div>
                </div>
              </div>
            </div>

            <!-- Detailed Entries Table for Expenses / Income -->
            <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 10px 0; flex-wrap:wrap; gap:10px;">
              <h5 style="font-size:0.92rem; font-weight:800; color:var(--text); margin:0;">
                <i class="fa-solid fa-list-ul" style="color:var(--teal-light); margin-left:6px;"></i>
                سجل الحركات التفصيلي {{ drilldownCategoryFilter ? '— تصنيف: ' + drilldownCategoryFilter : '' }} ({{ getDrilldownLedgerList().length }} قيد)
              </h5>
              <button type="button" class="btn-action primary" (click)="showKpiDrilldownModal = false; openAddLedgerModal()">
                <i class="fa-solid fa-plus"></i> تسجيل {{ kpiDrilldownType === 'expenses' ? 'مصروف جديد' : 'إيراد جديد' }}
              </button>
            </div>

            <div class="table-responsive" style="max-height:320px; overflow-y:auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>التصنيف</th>
                    <th>الموظف / الجهة</th>
                    <th>طريقة الدفع</th>
                    <th>المبلغ (ج.م)</th>
                    <th>البيان والتفاصيل</th>
                    <th style="text-align:center;">عرض</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of getDrilldownLedgerList()" class="clickable-finance-row" (click)="openLedgerDetailModal(item)">
                    <td style="color:var(--text-2); white-space:nowrap;">{{ item.date }}</td>
                    <td style="font-weight:700;">{{ item.category?.name_ar || item.category_name || 'عام' }}</td>
                    <td style="font-weight:600;">{{ item.employee?.name || item.client?.name || item.department?.name || '-' }}</td>
                    <td><span class="method-badge">{{ getPaymentMethodLabel(item.payment_method) }}</span></td>
                    <td style="font-weight:800;" [ngClass]="item.type === 'income' ? 'text-success' : 'text-danger'">
                      {{ item.type === 'income' ? '+' : '-' }}{{ item.amount | number:'1.2-2' }} ج.م
                    </td>
                    <td style="color:var(--text-2); font-size:0.84rem;">{{ item.description || '-' }}</td>
                    <td style="text-align:center;" (click)="$event.stopPropagation()">
                      <button type="button" class="action-icon-btn btn-teal" (click)="openLedgerDetailModal(item)">
                        <i class="fa-solid fa-eye"></i>
                      </button>
                    </td>
                  </tr>
                  <tr *ngIf="getDrilldownLedgerList().length === 0">
                    <td colspan="7" style="text-align:center; padding:22px; color:var(--text-2);">لا توجد حركات مطابقة في هذا التصنيف.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CASE 3: OBLIGATIONS & PAYROLL BREAKDOWN -->
          <div *ngIf="kpiDrilldownType === 'obligations'">
            <div class="emp-breakdown-grid" style="margin-bottom:18px;">
              <div class="emp-fin-box violet">
                <div class="efb-head"><span>إجمالي الرواتب الأساسية</span><i class="fa-solid fa-users"></i></div>
                <div class="efb-val">{{ getTotalPayrollField('base_salary') | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box teal">
                <div class="efb-head"><span>إجمالي أرباح المهام</span><i class="fa-solid fa-list-check"></i></div>
                <div class="efb-val text-teal">+{{ summary.total_task_earnings | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box emerald">
                <div class="efb-head"><span>إجمالي الحوافز والمكافآت</span><i class="fa-solid fa-gift"></i></div>
                <div class="efb-val text-emerald">+{{ getTotalPayrollField('bonuses') | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box rose">
                <div class="efb-head"><span>إجمالي الخصومات والسلف</span><i class="fa-solid fa-circle-minus"></i></div>
                <div class="efb-val text-rose">-{{ (getTotalPayrollField('deductions') + getTotalPayrollField('advances')) | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box amber highlight-net">
                <div class="efb-head"><span>صافي الالتزامات المستحقة</span><i class="fa-solid fa-scale-balanced"></i></div>
                <div class="efb-val text-amber">{{ summary.monthly_obligations | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
            </div>

            <h5 style="font-size:0.9rem; font-weight:800; color:var(--text); margin:0 0 10px 0;">
              <i class="fa-solid fa-user-check" style="color:var(--teal-light); margin-left:6px;"></i>
              قائمة مستحقات الموظفين التفصيلية (اضغط على أي موظف لفتح كشف حسابه الكامل):
            </h5>
            <div class="table-responsive" style="max-height:340px; overflow-y:auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>الموظف</th>
                    <th>القسم</th>
                    <th>الراتب الأساسي</th>
                    <th>أرباح المهام</th>
                    <th>الحوافز (+)</th>
                    <th>الخصومات (-)</th>
                    <th>السلف (-)</th>
                    <th>الصافي المستحق</th>
                    <th>كشف الحساب</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let p of payrollSummary" class="clickable-finance-row" (click)="showKpiDrilldownModal = false; selectEmployeeForStatement(p)">
                    <td style="font-weight:700;" class="interactive-entity-link">{{ p.employee_name }}</td>
                    <td style="color:var(--text-2);">{{ p.department_name }}</td>
                    <td>{{ p.base_salary | number:'1.2-2' }}</td>
                    <td>{{ p.task_earnings | number:'1.2-2' }}</td>
                    <td style="color:var(--emerald-light); font-weight:700;">+{{ p.bonuses | number:'1.2-2' }}</td>
                    <td style="color:var(--rose-light); font-weight:700;">-{{ p.deductions | number:'1.2-2' }}</td>
                    <td style="color:var(--rose-light); font-weight:700;">-{{ p.advances | number:'1.2-2' }}</td>
                    <td style="color:var(--teal-light); font-weight:800;">{{ p.net_payable | number:'1.2-2' }} ج.م</td>
                    <td (click)="$event.stopPropagation()">
                      <button type="button" class="btn-action primary" (click)="showKpiDrilldownModal = false; selectEmployeeForStatement(p)">
                        <i class="fa-solid fa-eye"></i> التفاصيل
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CASE 4: RECEIVABLES BREAKDOWN (أرصدة العملاء المستحقة) -->
          <div *ngIf="kpiDrilldownType === 'receivables'">
            <div class="table-responsive" style="max-height:380px; overflow-y:auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>العميل</th>
                    <th>عدد الصفقات</th>
                    <th>إجمالي الفواتير</th>
                    <th>المدفوع</th>
                    <th>المتبقي المستحق</th>
                    <th>كشف حساب العميل</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let c of allClientBalances" class="clickable-finance-row" (click)="showKpiDrilldownModal = false; openClientFinanceModal(c)">
                    <td style="font-weight:700;" class="interactive-entity-link">{{ c.client_name }}</td>
                    <td>{{ c.deals_count }} صفقات</td>
                    <td>{{ c.total_billed | number:'1.2-2' }} ج.م</td>
                    <td style="color:var(--emerald-light); font-weight:700;">{{ c.total_paid | number:'1.2-2' }} ج.م</td>
                    <td style="color:var(--rose-light); font-weight:800;">{{ c.outstanding_balance | number:'1.2-2' }} ج.م</td>
                    <td (click)="$event.stopPropagation()">
                      <button type="button" class="btn-action primary" (click)="showKpiDrilldownModal = false; openClientFinanceModal(c)">
                        <i class="fa-solid fa-eye"></i> كشف العميل
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CASE 5 & 6: NET BALANCE OR CAPITAL BREAKDOWN -->
          <div *ngIf="kpiDrilldownType === 'net_balance' || kpiDrilldownType === 'capital'">
            <div class="emp-breakdown-grid" style="margin-bottom:18px;">
              <div class="emp-fin-box emerald">
                <div class="efb-head"><span>إجمالي الإيرادات المحصلة</span><i class="fa-solid fa-arrow-trend-up"></i></div>
                <div class="efb-val text-emerald">+{{ summary.total_income | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box rose">
                <div class="efb-head"><span>إجمالي المصروفات المنصرفة</span><i class="fa-solid fa-arrow-trend-down"></i></div>
                <div class="efb-val text-rose">-{{ summary.total_expenses | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box teal">
                <div class="efb-head"><span>صافي السيولة بالخزينة</span><i class="fa-solid fa-wallet"></i></div>
                <div class="efb-val text-teal">{{ summary.net_balance | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box violet">
                <div class="efb-head"><span>إجمالي الأصول الثابتة</span><i class="fa-solid fa-vault"></i></div>
                <div class="efb-val">{{ summary.total_fixed_assets | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
              <div class="emp-fin-box amber highlight-net">
                <div class="efb-head"><span>إجمالي رأس المال والأصول</span><i class="fa-solid fa-landmark"></i></div>
                <div class="efb-val text-amber">{{ summary.company_capital | number:'1.2-2' }} <small>ج.م</small></div>
              </div>
            </div>

            <h5 style="font-size:0.9rem; font-weight:800; color:var(--text); margin:0 0 10px 0;">
              <i class="fa-solid fa-vault" style="color:var(--violet-light); margin-left:6px;"></i> سجل الأصول الثابتة المسجلة في الشركة ({{ fixedAssets.length }} أصل):
            </h5>
            <div class="table-responsive" style="max-height:280px; overflow-y:auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>اسم الأصل</th>
                    <th>القسم المستفيد</th>
                    <th>قيمة الأصل</th>
                    <th>تاريخ الشراء</th>
                    <th>ملاحظات</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let a of fixedAssets">
                    <td style="font-weight:700;">{{ a.name }}</td>
                    <td>{{ a.department?.name || 'عام / الشركة' }}</td>
                    <td style="color:var(--emerald-light); font-weight:800;">{{ a.value | number:'1.2-2' }} ج.م</td>
                    <td>{{ a.purchase_date || '-' }}</td>
                    <td style="color:var(--text-2);">{{ a.notes || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="dialog-footer-actions">
          <button type="button" class="btn-dialog-cancel" (click)="showKpiDrilldownModal = false">إغلاق</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Client Financial Statement & Payment History Modal -->
      <p-dialog
        [(visible)]="showClientFinanceModal"
        [modal]="true"
        [dismissableMask]="true"
        [appendTo]="'body'"
        [header]="'كشف الحساب المالي للعميل: ' + (selectedClientFinance?.client_name || '')"
        [style]="{ width: '94vw', maxWidth: '980px' }"
      >
        <div *ngIf="selectedClientFinance" style="padding: 8px 0;">
          <div class="emp-statement-hero" style="margin-bottom:18px;">
            <div>
              <h4 style="margin:0 0 4px 0; font-size:1.1rem; font-weight:800; color:var(--text);">
                {{ selectedClientFinance.client_name }}
                <span *ngIf="selectedClientFinance.client_code" class="badge badge-v">#{{ selectedClientFinance.client_code }}</span>
              </h4>
              <div style="font-size:0.82rem; color:var(--text-2); display:flex; gap:14px; flex-wrap:wrap;">
                <span *ngIf="selectedClientFinance.phone"><i class="fa-solid fa-phone" style="color:var(--teal-light); margin-left:4px;"></i> {{ selectedClientFinance.phone }}</span>
                <span *ngIf="selectedClientFinance.email"><i class="fa-solid fa-envelope" style="color:var(--teal-light); margin-left:4px;"></i> {{ selectedClientFinance.email }}</span>
                <span><i class="fa-solid fa-handshake" style="color:var(--amber-light); margin-left:4px;"></i> إجمالي الصفقات: <strong>{{ selectedClientFinance.deals_count }}</strong></span>
              </div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-action primary" (click)="navigateToClientDetail(selectedClientFinance.client_id || selectedClientFinance.id)">
                <i class="fa-solid fa-arrow-up-right-from-square"></i> فتح ملف العميل الكامل وتسجيل الدفعات
              </button>
            </div>
          </div>

          <!-- Client Financial Summary Cards -->
          <div class="emp-breakdown-grid" style="margin-bottom:20px;">
            <div class="emp-fin-box violet">
              <div class="efb-head"><span>إجمالي قيمة العقود والفواتير</span><i class="fa-solid fa-file-invoice-dollar"></i></div>
              <div class="efb-val">{{ selectedClientFinance.total_billed | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box emerald">
              <div class="efb-head"><span>إجمالي المدفوع والمحصل</span><i class="fa-solid fa-circle-check"></i></div>
              <div class="efb-val text-emerald">{{ selectedClientFinance.total_paid | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box rose">
              <div class="efb-head"><span>الرصيد المتبقي المستحق</span><i class="fa-solid fa-clock-rotate-left"></i></div>
              <div class="efb-val text-rose">{{ selectedClientFinance.outstanding_balance | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box teal">
              <div class="efb-head"><span>نسبة التحصيل المالي</span><i class="fa-solid fa-chart-pie"></i></div>
              <div class="efb-val text-teal">
                {{ selectedClientFinance.total_billed > 0 ? ((selectedClientFinance.total_paid / selectedClientFinance.total_billed) * 100 | number:'1.0-1') : 0 }}%
              </div>
            </div>
          </div>

          <!-- Client Deals Breakdown -->
          <h4 style="font-size:0.95rem; font-weight:800; color:var(--text); margin:0 0 10px 0;">
            <i class="fa-solid fa-briefcase" style="color:var(--teal-light); margin-left:6px;"></i>
            تفاصيل صفقات وعقود العميل ({{ selectedClientFinance.deals_list?.length || selectedClientFinance.deals_count || 0 }} صفقة):
          </h4>
          <div class="table-responsive" style="max-height:240px; overflow-y:auto; margin-bottom:20px;">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>اسم الصفقة / العقد</th>
                  <th>التاريخ</th>
                  <th>إجمالي العقد</th>
                  <th>المدفوع</th>
                  <th>المتبقي</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let d of (selectedClientFinance.deals_list || [])">
                  <td style="font-weight:700; color:var(--text);">{{ d.title }}</td>
                  <td style="color:var(--text-2); font-size:0.82rem;">{{ d.created_at || '-' }}</td>
                  <td style="font-weight:700;">{{ d.total_amount | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--emerald-light); font-weight:700;">{{ d.paid_amount | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--rose-light); font-weight:700;">{{ d.remaining_amount | number:'1.2-2' }} ج.م</td>
                </tr>
                <tr *ngIf="!selectedClientFinance.deals_list || selectedClientFinance.deals_list.length === 0">
                  <td colspan="5" style="text-align:center; padding:18px; color:var(--text-2);">لا توجد صفقات مفصلة مسجلة لهذا العميل.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Client Payments Log -->
          <h4 style="font-size:0.95rem; font-weight:800; color:var(--text); margin:0 0 10px 0;">
            <i class="fa-solid fa-receipt" style="color:var(--emerald-light); margin-left:6px;"></i>
            سجل الدفعات والتحصيلات المالية من العميل ({{ selectedClientFinance.payments_list?.length || 0 }} دفعة):
          </h4>
          <div class="table-responsive" style="max-height:240px; overflow-y:auto;">
            <table class="crm-table">
              <thead>
                <tr>
                  <th>تاريخ الدفعة</th>
                  <th>العقد / الصفقة</th>
                  <th>طريقة الدفع</th>
                  <th>المبلغ المحصل</th>
                  <th>رقم الإيصال / الملاحظات</th>
                  <th>بواسطة</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let pay of (selectedClientFinance.payments_list || [])">
                  <td style="color:var(--text-2); font-size:0.84rem;">{{ pay.payment_date }}</td>
                  <td style="font-weight:700;">{{ pay.deal_title }}</td>
                  <td><span class="method-badge">{{ getPaymentMethodLabel(pay.payment_method) }}</span></td>
                  <td style="color:var(--emerald-light); font-weight:800;">+{{ pay.amount | number:'1.2-2' }} ج.م</td>
                  <td style="color:var(--text-2); font-size:0.82rem;">{{ pay.receipt_ref || pay.notes || '-' }}</td>
                  <td style="color:var(--text-3); font-size:0.78rem;">{{ pay.created_by_name || 'الإدارة المالية' }}</td>
                </tr>
                <tr *ngIf="!selectedClientFinance.payments_list || selectedClientFinance.payments_list.length === 0">
                  <td colspan="6" style="text-align:center; padding:18px; color:var(--text-2);">لم يتم تسجيل دفعات تحصيل مباشرة لهذا العميل بعد.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-dialog-cancel" (click)="showClientFinanceModal = false">إغلاق</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Custody Detail Modal -->
      <p-dialog
        [(visible)]="showCustodyDetailModal"
        [modal]="true"
        [dismissableMask]="true"
        [appendTo]="'body'"
        [header]="'تفاصيل وسجل العهدة المالية #' + (selectedCustodyDetail?.id || '')"
        [style]="{ width: '92vw', maxWidth: '640px' }"
      >
        <div *ngIf="selectedCustodyDetail" style="padding: 8px 0;">
          <div class="emp-breakdown-grid" style="margin-bottom:18px;">
            <div class="emp-fin-box violet">
              <div class="efb-head"><span>المبلغ المصروف</span><i class="fa-solid fa-hand-holding-dollar"></i></div>
              <div class="efb-val">{{ selectedCustodyDetail.issued_amount | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box emerald">
              <div class="efb-head"><span>المبلغ المسترد</span><i class="fa-solid fa-rotate-left"></i></div>
              <div class="efb-val text-emerald">{{ selectedCustodyDetail.returned_amount | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box rose">
              <div class="efb-head"><span>المنصرف الفعلي</span><i class="fa-solid fa-receipt"></i></div>
              <div class="efb-val text-rose">{{ (selectedCustodyDetail.issued_amount - selectedCustodyDetail.returned_amount) | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
          </div>

          <div class="detail-meta-grid">
            <div class="dmg-item">
              <span class="dmg-label">الموظف المستلم للعهدة</span>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="dmg-val">{{ selectedCustodyDetail.employee?.name || 'موظف' }}</span>
                <button type="button" class="btn-action primary" style="padding:3px 10px; font-size:0.74rem;" (click)="showCustodyDetailModal = false; openEmployeeStatementById(selectedCustodyDetail.employee_id || selectedCustodyDetail.employee?.id)">
                  كشف حساب الموظف
                </button>
              </div>
            </div>
            <div class="dmg-item">
              <span class="dmg-label">حالة العهدة</span>
              <span class="dmg-val"><span class="badge" [ngClass]="getCustodyStatusClass(selectedCustodyDetail.status)">{{ getCustodyStatusLabel(selectedCustodyDetail.status) }}</span></span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label">تاريخ الصرف</span>
              <span class="dmg-val">{{ selectedCustodyDetail.created_at | date:'yyyy-MM-dd HH:mm' }}</span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label">تم الصرف بواسطة</span>
              <span class="dmg-val">{{ selectedCustodyDetail.creator?.name || 'الإدارة المالية' }}</span>
            </div>
          </div>

          <div class="detail-desc-box">
            <div style="font-size:0.8rem; font-weight:800; color:var(--teal-light); margin-bottom:6px;">
              <i class="fa-solid fa-file-lines"></i> بيان وملاحظات صرف وتسوية العهدة:
            </div>
            <p style="margin:0; font-size:0.9rem; color:var(--text); line-height:1.6;">
              {{ selectedCustodyDetail.notes || 'لا توجد ملاحظات إضافية مسجلة على هذه العهدة.' }}
            </p>
          </div>
        </div>
        <div class="dialog-footer-actions" style="justify-content:space-between;">
          <button *ngIf="selectedCustodyDetail?.status === 'open'" type="button" class="btn-dialog-submit" (click)="showCustodyDetailModal = false; openReturnCustodyModal(selectedCustodyDetail)">
            <i class="fa-solid fa-file-invoice-dollar"></i> تسوية وتصفية العهدة الآن
          </button>
          <button type="button" class="btn-dialog-cancel" (click)="showCustodyDetailModal = false">إغلاق</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Partner Profit Split Detail Modal -->
      <p-dialog
        [(visible)]="showPartnerDetailModal"
        [modal]="true"
        [dismissableMask]="true"
        [appendTo]="'body'"
        [header]="'تفاصيل حساب أرباح الشريك والمركز: ' + (selectedPartnerDetail?.department_name || '')"
        [style]="{ width: '94vw', maxWidth: '940px' }"
      >
        <div *ngIf="selectedPartnerDetail" style="padding: 8px 0;">
          <div class="emp-breakdown-grid" style="margin-bottom:18px;">
            <div class="emp-fin-box emerald">
              <div class="efb-head"><span>إجمالي إيرادات القسم</span><i class="fa-solid fa-arrow-trend-up"></i></div>
              <div class="efb-val text-emerald">{{ selectedPartnerDetail.total_income | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box rose">
              <div class="efb-head"><span>إجمالي المصروفات والتكاليف</span><i class="fa-solid fa-arrow-trend-down"></i></div>
              <div class="efb-val text-rose">{{ selectedPartnerDetail.total_expenses | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box teal">
              <div class="efb-head"><span>صافي الربح القابل للتوزيع</span><i class="fa-solid fa-scale-balanced"></i></div>
              <div class="efb-val text-teal">{{ selectedPartnerDetail.net_profit | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
            <div class="emp-fin-box amber">
              <div class="efb-head"><span>حصة الشريك ({{ selectedPartnerDetail.partner_percentage }}%)</span><i class="fa-solid fa-handshake"></i></div>
              <div class="efb-val text-amber">{{ selectedPartnerDetail.partner_share | number:'1.2-2' }} <small>ج.م</small></div>
              <div class="efb-sub">{{ selectedPartnerDetail.partner_name }}</div>
            </div>
            <div class="emp-fin-box violet">
              <div class="efb-head"><span>حصة الوكالة الصافية</span><i class="fa-solid fa-building"></i></div>
              <div class="efb-val">{{ selectedPartnerDetail.company_share | number:'1.2-2' }} <small>ج.م</small></div>
            </div>
          </div>

          <div *ngIf="selectedPartnerDetail.expenses_list?.length" style="margin-top:14px;">
            <h5 style="font-size:0.9rem; font-weight:800; color:var(--text); margin:0 0 8px 0;">سجل المصروفات المباشرة على القسم:</h5>
            <div class="table-responsive" style="max-height:220px; overflow-y:auto;">
              <table class="crm-table">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>التصنيف</th>
                    <th>الموظف</th>
                    <th>المبلغ</th>
                    <th>البيان</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let ex of selectedPartnerDetail.expenses_list">
                    <td>{{ ex.date }}</td>
                    <td style="font-weight:700;">{{ ex.category_name }}</td>
                    <td>{{ ex.employee_name }}</td>
                    <td style="color:var(--rose-light); font-weight:700;">-{{ ex.amount | number:'1.2-2' }} ج.م</td>
                    <td>{{ ex.description || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-dialog-cancel" (click)="showPartnerDetailModal = false">إغلاق</button>
        </div>
      </p-dialog>

      <!-- PrimeNG Dialog: Fixed Asset Detail Modal -->
      <p-dialog
        [(visible)]="showAssetDetailModal"
        [modal]="true"
        [dismissableMask]="true"
        [appendTo]="'body'"
        [header]="'بطاقة تفاصيل الأصل الثابت: ' + (selectedAssetDetail?.name || '')"
        [style]="{ width: '90vw', maxWidth: '540px' }"
      >
        <div *ngIf="selectedAssetDetail" style="padding: 8px 0;">
          <div class="detail-meta-grid">
            <div class="dmg-item">
              <span class="dmg-label">اسم الأصل الثابت</span>
              <span class="dmg-val">{{ selectedAssetDetail.name }}</span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label">القيمة المالية للأصل</span>
              <span class="dmg-val text-emerald" style="font-size:1.15rem; font-weight:900;">{{ selectedAssetDetail.value | number:'1.2-2' }} ج.م</span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label">القسم المستفيد</span>
              <span class="dmg-val">{{ selectedAssetDetail.department?.name || 'عام / الشركة' }}</span>
            </div>
            <div class="dmg-item">
              <span class="dmg-label">تاريخ الشراء / الاستحواذ</span>
              <span class="dmg-val">{{ selectedAssetDetail.purchase_date || 'غير محدد' }}</span>
            </div>
          </div>
          <div class="detail-desc-box">
            <div style="font-size:0.8rem; font-weight:800; color:var(--teal-light); margin-bottom:6px;">تفاصيل ومواصفات الأصل:</div>
            <p style="margin:0; font-size:0.9rem; color:var(--text);">{{ selectedAssetDetail.notes || 'لا توجد ملاحظات إضافية.' }}</p>
          </div>
        </div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-dialog-cancel" (click)="showAssetDetailModal = false">إغلاق</button>
        </div>
      </p-dialog>

      <p-dialog [(visible)]="showAssetModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeAssetModal()" header="إضافة أصل ثابت جديد" [style]="{ width: '92vw', maxWidth: '520px' }">
        <form [formGroup]="assetForm" (ngSubmit)="saveAsset()">
          <div style="padding:10px 0; display:flex; flex-direction:column; gap:14px;">
            <div class="form-group">
              <label>اسم الأصل الثابت <span class="required">*</span></label>
              <input type="text" pInputText formControlName="name" placeholder="مثال: أجهزة كمبيوتر قسم المونتاج أو سيارة نقل..." />
            </div>
            <div class="form-group">
              <label>قيمة الأصل (ج.م) <span class="required">*</span></label>
              <input type="number" pInputText formControlName="value" placeholder="0" />
            </div>
            <div class="form-group">
              <label>القسم المستفيد</label>
              <app-prime-picker-select
                formControlName="department_id"
                [items]="departments"
                optionLabel="name"
                optionValue="id"
                placeholder="اختر القسم (اختياري)..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group">
              <label>تاريخ الشراء / الاستحواذ</label>
              <p-datepicker formControlName="purchase_date" [appendTo]="'body'" dateFormat="yy-mm-dd" [showIcon]="true" [iconDisplay]="'input'" placeholder="اختر تاريخ الشراء..." styleClass="w-full" [style]="{ width: '100%', display: 'block' }"></p-datepicker>
            </div>
            <div class="form-group">
              <label>ملاحظات وتفاصيل الأصل</label>
              <textarea pTextarea formControlName="notes" rows="3" placeholder="أدخل أية تفاصيل أو مواصفات إضافية للأصل..."></textarea>
            </div>
          </div>
          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closeAssetModal()">إلغاء</button>
            <button type="submit" class="btn-dialog-submit" [disabled]="assetForm.invalid || loading">
              {{ loading ? 'جاري الحفظ...' : 'حفظ وتسجيل الأصل' }}
            </button>
          </div>
        </form>
      </p-dialog>

      <!-- Partner Add / Edit Modal -->
      <p-dialog [(visible)]="showPartnerModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closePartnerModal()" [header]="editingPartnerId ? 'تعديل بيانات الشريك' : 'إضافة شريك جديد في رأس المال'" [style]="{ width: '92vw', maxWidth: '500px' }">
        <form [formGroup]="partnerForm" (ngSubmit)="savePartner()">
          <div style="padding:10px 0; display:flex; flex-direction:column; gap:14px;">
            <div class="form-group">
              <label>اسم الشريك <span class="required">*</span></label>
              <input type="text" pInputText formControlName="name" placeholder="مثال: أ. محمد أحمد..." />
            </div>
            <div class="form-group">
              <label>رقم الهاتف</label>
              <input type="text" pInputText formControlName="phone" placeholder="01xxxxxxxxx" />
            </div>
            <div class="form-group">
              <label>البريد الإلكتروني</label>
              <input type="email" pInputText formControlName="email" placeholder="partner@example.com" />
            </div>
            <div class="form-group">
              <label>المبلغ المدفوع في رأس المال (ج.م) <span class="required">*</span></label>
              <input type="number" step="0.01" pInputText formControlName="paid_amount" placeholder="0" />
              <span style="font-size:0.75rem; color:var(--text-3);">يتم حساب نسبة الشراكة المئوية تلقائياً من إجمالي رأس المال المدفوع لجميع الشركاء.</span>
            </div>
            <div class="form-group">
              <label>ملاحظات</label>
              <textarea pTextarea formControlName="notes" rows="2" placeholder="تفاصيل إضافية عن الشراكة..."></textarea>
            </div>
          </div>
          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closePartnerModal()">إلغاء</button>
            <button type="submit" class="btn-dialog-submit" [disabled]="partnerForm.invalid || loading">
              {{ loading ? 'جاري الحفظ...' : (editingPartnerId ? 'تحديث بيانات الشريك' : 'حفظ الشريك') }}
            </button>
          </div>
        </form>
      </p-dialog>

      <!-- Side Drawer Filter Panel Overlay -->
      <div class="filter-drawer-overlay" *ngIf="showFilterSidebar" (click)="showFilterSidebar = false"></div>
      <div class="filter-drawer-panel" [class.open]="showFilterSidebar">
        <div class="filter-drawer-header">
          <h3><i class="fa-solid fa-sliders" style="color:var(--violet-light);"></i> الفلترة والبحث المتقدم</h3>
          <button type="button" class="btn-close-drawer" (click)="showFilterSidebar = false">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="filter-drawer-body">
          <!-- Filter 1: Quick Search -->
          <div class="filter-field-group">
            <label><i class="fa-solid fa-magnifying-glass"></i> البحث بالكلمة المفتاحية</label>
            <input
              type="text"
              pInputText
              [(ngModel)]="filterSearch"
              (input)="applyFilters()"
              placeholder="ابحث بالاسم، الوصف، البيان، أو المعاملة..."
              class="w-full"
            />
          </div>

          <!-- Filter 2: Payment Method -->
          <div class="filter-field-group">
            <label><i class="fa-solid fa-wallet"></i> طريقة الدفع / المحفظة</label>
            <app-prime-picker-select
              [(ngModel)]="filterPaymentMethod"
              (ngModelChange)="applyFilters()"
              [items]="[
                { label: 'كافة طرق الدفع والمحافظ', value: '' },
                { label: 'كاش (الخزنة الرئيسية)', value: 'cash' },
                { label: 'نقدي يدوي', value: 'cash_hand' },
                { label: 'إنستا باي (InstaPay)', value: 'instapay' },
                { label: 'تحويل بنكي', value: 'bank_transfer' }
              ]"
              optionLabel="label"
              optionValue="value"
              placeholder="اختر طريقة الدفع..."
            ></app-prime-picker-select>
          </div>

          <!-- Filter 3: Department -->
          <div class="filter-field-group">
            <label><i class="fa-solid fa-building-user"></i> القسم المستهدف</label>
            <app-prime-picker-select
              [(ngModel)]="filterDepartmentId"
              (ngModelChange)="applyFilters()"
              [items]="departmentsWithAllOption"
              optionLabel="name"
              optionValue="id"
              placeholder="اختر القسم..."
            ></app-prime-picker-select>
          </div>

          <!-- Filter 4: Category -->
          <div class="filter-field-group">
            <label><i class="fa-solid fa-tags"></i> التصنيف المالي</label>
            <app-prime-picker-select
              [(ngModel)]="filterCategoryId"
              (ngModelChange)="applyFilters()"
              [items]="categoriesWithAllOption"
              optionLabel="name"
              optionValue="id"
              placeholder="اختر التصنيف..."
            ></app-prime-picker-select>
          </div>

          <!-- Fast Date Presets inside Filter Drawer -->
          <div class="filter-field-group full-width">
            <label><i class="fa-solid fa-clock-rotate-left"></i> اختصار الفلترة بالتاريخ</label>
            <div class="date-preset-chips" style="display:flex; flex-wrap:wrap; gap:8px; width:100%; margin-bottom:8px;">
              <button 
                type="button" 
                class="preset-chip" 
                [class.active]="datePreset === 'today'" 
                (click)="setDatePreset('today')"
              >
                <i class="fa-regular fa-sun"></i> هذا اليوم
              </button>
              <button 
                type="button" 
                class="preset-chip" 
                [class.active]="datePreset === 'week'" 
                (click)="setDatePreset('week')"
              >
                <i class="fa-solid fa-calendar-week"></i> هذا الأسبوع
              </button>
              <button 
                type="button" 
                class="preset-chip" 
                [class.active]="datePreset === 'month'" 
                (click)="setDatePreset('month')"
              >
                <i class="fa-solid fa-calendar-days"></i> هذا الشهر
              </button>
              <button 
                type="button" 
                class="preset-chip" 
                [class.active]="datePreset === 'year'" 
                (click)="setDatePreset('year')"
              >
                <i class="fa-solid fa-calendar"></i> هذه السنة
              </button>
              <button 
                type="button" 
                class="preset-chip" 
                [class.active]="datePreset === 'custom'" 
                (click)="setDatePreset('custom')"
              >
                <i class="fa-solid fa-pen-to-square"></i> تاريخ مخصص
              </button>
            </div>
          </div>

          <!-- Filter 5 & 6: Date Range From & To (Side by Side Grid) -->
          <div class="date-range-grid" style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; width:100%;">
            <div class="filter-field-group">
              <label><i class="fa-regular fa-calendar-days"></i> من تاريخ</label>
              <p-datepicker
                [(ngModel)]="filterFromDate"
                (ngModelChange)="datePreset = 'custom'; applyFilters()"
                [appendTo]="'body'"
                dateFormat="yy-mm-dd"
                [showIcon]="true"
                [iconDisplay]="'input'"
                placeholder="اختر من تاريخ..."
                styleClass="w-full"
              ></p-datepicker>
            </div>

            <div class="filter-field-group">
              <label><i class="fa-regular fa-calendar-days"></i> إلى تاريخ</label>
              <p-datepicker
                [(ngModel)]="filterToDate"
                (ngModelChange)="datePreset = 'custom'; applyFilters()"
                [appendTo]="'body'"
                dateFormat="yy-mm-dd"
                [showIcon]="true"
                [iconDisplay]="'input'"
                placeholder="اختر إلى تاريخ..."
                styleClass="w-full"
              ></p-datepicker>
            </div>
          </div>
        </div>

        <div class="filter-drawer-footer">
          <button type="button" class="btn-reset-filters" (click)="resetFilters()">
            <i class="fa-solid fa-rotate-left"></i> إعادة ضبط الفلاتر
          </button>
          <button type="button" class="btn-apply-filters" (click)="showFilterSidebar = false">
            <i class="fa-solid fa-check"></i> تم لتطبيق الفلترة
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Inter','Cairo',sans-serif; }
    .crm-module-container { padding: 28px 32px; min-height: 100vh; background: var(--bg); background-image: var(--bg-gradient); background-attachment: fixed; }
    .module-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; gap: 16px; flex-wrap: wrap; }
    .module-header h2 { font-size: 1.4rem; font-weight: 800; color: var(--text); letter-spacing: -0.3px; display: flex; align-items: center; gap: 10px; }
    .subtitle { color: var(--text-2); font-size: 0.85rem; margin-top: 4px; }

    /* Unified Header Action Buttons Styling */
    .header-actions .btn,
    .header-actions .btn-action,
    .header-actions .btn-primary {
      height: 42px !important;
      padding: 0 18px !important;
      border-radius: 8px !important;
      font-size: 0.86rem !important;
      font-weight: 700 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
      cursor: pointer !important;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
      box-sizing: border-box !important;
      white-space: nowrap !important;
    }

    .header-actions .btn-primary {
      background: linear-gradient(135deg, #2caaa0, #1a756e) !important;
      color: #ffffff !important;
      border: 1px solid rgba(44, 170, 160, 0.4) !important;
      box-shadow: 0 4px 14px rgba(44, 170, 160, 0.35) !important;
    }
    .header-actions .btn-primary:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 6px 20px rgba(44, 170, 160, 0.5) !important;
    }

    .header-actions .btn-action {
      background: var(--bg-card, rgba(255, 255, 255, 0.04)) !important;
      color: var(--text, #f3f4f6) !important;
      border: 1px solid var(--border, rgba(44, 170, 160, 0.22)) !important;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15) !important;
    }
    .header-actions .btn-action:hover {
      background: rgba(44, 170, 160, 0.12) !important;
      color: var(--violet-light, #5eead4) !important;
      border-color: rgba(44, 170, 160, 0.4) !important;
      transform: translateY(-2px) !important;
    }

    body.light-theme .header-actions .btn-action {
      background: #ffffff !important;
      color: #0f172a !important;
      border-color: #cbd5e1 !important;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06) !important;
    }
    body.light-theme .header-actions .btn-action:hover {
      background: #f8fafc !important;
      color: #1a756e !important;
      border-color: #94a3b8 !important;
    }
    .finance-tabs-nav { display: flex; gap: 6px; background: var(--bg-card); border: 1px solid var(--border); padding: 6px; border-radius: var(--r-lg); margin-bottom: 24px; overflow-x: auto; }
    .finance-tabs-nav button { background: transparent; border: 1px solid transparent; color: var(--text-2); padding: 9px 16px; border-radius: var(--r); font-weight: 600; cursor: pointer; font-size: 0.84rem; display: flex; align-items: center; gap: 7px; white-space: nowrap; transition: all 0.2s; font-family: inherit; }
    .finance-tabs-nav button:hover { background: rgba(44, 170, 160, 0.12); color: var(--violet-light); }
    .finance-tabs-nav button.active { background: linear-gradient(135deg, var(--emerald), var(--teal)); color: #ffffff !important; box-shadow: 0 4px 16px var(--emerald-soft); border-color: transparent; }
    /* Ultra Modern Balanced KPI Cards Grid (3 Columns x 2 Rows) */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-bottom: 28px;
    }
    @media (max-width: 1024px) {
      .metrics-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .metrics-grid { grid-template-columns: 1fr; }
    }

    .kpi-card {
      background: var(--bg-card, #0e161b);
      border: 1px solid var(--border, rgba(44, 170, 160, 0.18));
      border-radius: 8px;
      padding: 22px 24px;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 146px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .kpi-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      border-radius: 8px 8px 0 0;
    }
    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 18px 45px rgba(0, 0, 0, 0.5);
      border-color: rgba(44, 170, 160, 0.4);
    }

    .kpi-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }
    .kpi-label {
      font-size: 0.82rem;
      font-weight: 800;
      color: var(--text-2, #94a3b8);
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.3;
    }
    .kpi-icon-badge {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      flex-shrink: 0;
    }

    .kpi-value {
      font-size: 1.9rem;
      font-weight: 900;
      letter-spacing: -0.5px;
      line-height: 1.1;
      margin-bottom: 10px;
      display: flex;
      align-items: baseline;
      gap: 6px;
    }
    .kpi-value small {
      font-size: 0.95rem;
      font-weight: 700;
      opacity: 0.85;
    }

    .kpi-footer {
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      padding-top: 8px;
      margin-top: 4px;
    }
    .kpi-subtext {
      font-size: 0.76rem;
      color: var(--text-2, #94a3b8);
      display: flex;
      align-items: center;
      gap: 6px;
      line-height: 1.3;
    }

    /* KPI Card Colors & Themes */
    .kpi-emerald::before { background: linear-gradient(90deg, #10b981, #059669); }
    .kpi-emerald .kpi-icon-badge { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .text-emerald { color: #10b981 !important; }

    .kpi-rose::before { background: linear-gradient(90deg, #f43f5e, #e11d48); }
    .kpi-rose .kpi-icon-badge { background: rgba(244, 63, 94, 0.15); color: #fb7185; }
    .text-rose { color: #f43f5e !important; }

    .kpi-teal::before { background: linear-gradient(90deg, #14b8a6, #0d9488); }
    .kpi-teal .kpi-icon-badge { background: rgba(20, 184, 166, 0.15); color: #2dd4bf; }
    .text-teal { color: #14b8a6 !important; }

    .kpi-violet::before { background: linear-gradient(90deg, #8b5cf6, #2caaa0); }
    .kpi-violet .kpi-icon-badge { background: rgba(139, 92, 246, 0.15); color: #a78bfa; }
    .text-violet { color: #a78bfa !important; }

    .kpi-amber::before { background: linear-gradient(90deg, #f59e0b, #d97706); }
    .kpi-amber .kpi-icon-badge { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }
    .text-amber { color: #f59e0b !important; }

    .kpi-coral::before { background: linear-gradient(90deg, #ec4899, #be185d); }
    .kpi-coral .kpi-icon-badge { background: rgba(236, 72, 153, 0.15); color: #f472b6; }
    .text-coral { color: #ec4899 !important; }

    body.light-theme .kpi-card {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06) !important;
    }
    body.light-theme .kpi-card:hover {
      box-shadow: 0 16px 35px rgba(15, 23, 42, 0.12) !important;
      border-color: #94a3b8 !important;
    }
    body.light-theme .kpi-label { color: #64748b !important; }
    body.light-theme .kpi-footer { border-top-color: #f1f5f9 !important; }
    body.light-theme .kpi-subtext { color: #64748b !important; }
    .section-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--r-lg); padding: 24px; }
    .crm-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: right; direction: rtl; }
    .crm-table th { text-align: right; padding: 14px 20px; border-bottom: 1px solid rgba(44, 170, 160, 0.18); color: var(--violet-light); font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; background: rgba(44, 170, 160, 0.05); white-space: nowrap; }
    .crm-table td { padding: 13px 16px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 0.86rem; color: var(--text); vertical-align: middle; }
    .crm-table tr:last-child td { border-bottom: none; }
    .crm-table tr:hover td { background: rgba(44, 170, 160, 0.04); }
    .method-badge { background: rgba(255,255,255,0.06); border: 1px solid var(--border); padding: 3px 8px; border-radius: 8px; font-size: 0.7rem; font-weight: 600; color: var(--text-2); }
    .btn-action { background: rgba(255,255,255,0.04); border: 1px solid var(--border); color: var(--text-2); padding: 6px 12px; border-radius: var(--r); font-size: 0.76rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s; font-family: inherit; }
    .btn-action:hover { background: rgba(44, 170, 160, 0.12); color: var(--violet-light); border-color: rgba(44, 170, 160, 0.25); }
    .btn-action.primary { color: var(--violet-light); background: var(--violet-soft); border-color: rgba(124,58,237,0.2); }
    .btn-action.primary:hover { background: rgba(124,58,237,0.22); color: var(--violet-light); }
    .text-success { color: var(--emerald-light); font-weight: 700; }
    .text-danger { color: var(--rose-light); font-weight: 700; }
    .required { color: var(--rose-light); }

    /* Centered Filter Modal Styles - CRM System Standard */
    .filter-drawer-overlay {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(11, 18, 23, 0.75);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      z-index: 2990;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 24px;
      box-sizing: border-box;
    }
    .filter-drawer-panel {
      position: fixed;
      top: 50%;
      left: 50%;
      right: auto;
      bottom: auto;
      width: 480px;
      max-width: 92vw;
      height: auto;
      max-height: 90vh;
      background: var(--bg-card, #0e161b);
      border: 1px solid var(--border-v, rgba(44, 170, 160, 0.3));
      border-radius: 8px;
      box-shadow: 0 25px 70px rgba(0, 0, 0, 0.85);
      z-index: 3000;
      display: flex;
      flex-direction: column;
      opacity: 0;
      pointer-events: none;
      transform: translate(-50%, -50%) scale(0.96);
      transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      overflow: hidden;
    }
    .filter-drawer-panel.open {
      opacity: 1;
      pointer-events: auto;
      transform: translate(-50%, -50%) scale(1);
    }
    .filter-drawer-header {
      padding: 22px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: rgba(44, 170, 160, 0.06);
    }
    .filter-drawer-header h3 {
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--text, #f3f4f6) !important;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .btn-close-drawer {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: var(--text-2, #94a3b8);
      width: 34px;
      height: 34px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      transition: all 0.2s;
    }
    .btn-close-drawer:hover {
      background: rgba(244, 63, 94, 0.2);
      color: #fb7185;
      border-color: rgba(244, 63, 94, 0.4);
    }
    .filter-drawer-body {
      padding: 24px;
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .filter-field-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
    }
    .filter-field-group label {
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--violet-light, #5eead4) !important;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .filter-drawer-body input[pInputText] {
      width: 100% !important;
      background: var(--bg-input, rgba(255, 255, 255, 0.04)) !important;
      border: 1px solid var(--border, rgba(44, 170, 160, 0.25)) !important;
      border-radius: 8px !important;
      color: var(--text, #f3f4f6) !important;
      font-family: 'Cairo', 'Inter', sans-serif !important;
      font-size: 0.88rem !important;
      height: 44px !important;
      padding: 0 14px !important;
      box-sizing: border-box !important;
    }
    .filter-drawer-body input[pInputText]:focus {
      border-color: var(--violet-light, #5eead4) !important;
      box-shadow: 0 0 0 3px rgba(44, 170, 160, 0.2) !important;
    }
    .filter-drawer-body p-datepicker,
    .filter-drawer-body p-calendar {
      width: 100% !important;
      display: block !important;
    }
    .filter-drawer-footer {
      padding: 18px 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      gap: 12px;
      background: rgba(17, 18, 40, 0.95);
    }
    .preset-chip {
      padding: 7px 13px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 700;
      border: 1px solid rgba(44, 170, 160, 0.25);
      background: rgba(44, 170, 160, 0.08);
      color: var(--text-2, #94a3b8);
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .preset-chip:hover {
      background: rgba(44, 170, 160, 0.18);
      border-color: var(--violet, #2caaa0);
      color: var(--text, #ffffff);
    }
    .preset-chip.active {
      background: var(--violet, #2caaa0) !important;
      color: #ffffff !important;
      border-color: var(--violet, #2caaa0) !important;
      box-shadow: 0 4px 14px rgba(44, 170, 160, 0.35);
    }
    .hdr-date-chip {
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 700;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-2, #94a3b8);
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .hdr-date-chip:hover {
      background: rgba(44, 170, 160, 0.15);
      border-color: var(--violet, #2caaa0);
      color: var(--text, #ffffff);
    }
    .hdr-date-chip.active {
      background: var(--violet, #2caaa0) !important;
      color: #ffffff !important;
      border-color: var(--violet, #2caaa0) !important;
      box-shadow: 0 2px 10px rgba(44, 170, 160, 0.35);
    }
    body.light-theme .hdr-date-chip,
    body.light-theme .preset-chip {
      background: #f1f5f9 !important;
      border-color: #cbd5e1 !important;
      color: #334155 !important;
    }
    body.light-theme .hdr-date-chip:hover,
    body.light-theme .preset-chip:hover {
      background: rgba(44, 170, 160, 0.1) !important;
      border-color: #2caaa0 !important;
      color: #1a756e !important;
    }
    body.light-theme .hdr-date-chip.active,
    body.light-theme .preset-chip.active {
      background: #2caaa0 !important;
      color: #ffffff !important;
      border-color: #2caaa0 !important;
    }
    .btn-reset-filters {
      flex: 1;
      padding: 12px 16px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: var(--text-2, #94a3b8);
      font-weight: 700;
      font-size: 0.86rem;
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.2s;
    }
    .btn-reset-filters:hover {
      background: rgba(244, 63, 94, 0.15);
      color: #fb7185;
      border-color: rgba(244, 63, 94, 0.3);
    }
    .btn-apply-filters {
      flex: 1.4;
      padding: 12px 16px;
      border-radius: 8px;
      background: linear-gradient(135deg, #2caaa0, #1a756e);
      border: none;
      color: #ffffff;
      font-weight: 800;
      font-size: 0.86rem;
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 16px rgba(44, 170, 160, 0.4);
      transition: all 0.2s;
    }
    .btn-apply-filters:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 22px rgba(44, 170, 160, 0.55);
    }
    body.light-theme .filter-drawer-panel {
      background: #ffffff !important;
      border: 1px solid #cbd5e1 !important;
      box-shadow: 0 25px 50px rgba(15, 23, 42, 0.2) !important;
    }
    body.light-theme .filter-drawer-header {
      background: #f8fafc !important;
      border-bottom-color: #e2e8f0 !important;
    }
    body.light-theme .filter-drawer-header h3 {
      color: #0f172a !important;
    }
    body.light-theme .filter-field-group label {
      color: #1a756e !important;
    }
    body.light-theme .filter-drawer-body input[pInputText] {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      color: #0f172a !important;
    }
    body.light-theme .filter-drawer-footer {
      background: #ffffff !important;
      border-top-color: #e2e8f0 !important;
    }
    body.light-theme .btn-reset-filters {
      background: #f1f5f9 !important;
      border-color: #cbd5e1 !important;
      color: #475569 !important;
    }

    .print-only-header { display: none; }

    @media print {
      body { background: #ffffff !important; color: #000000 !important; }
      .no-print, .finance-tabs-nav, .finance-filter-card, .header-actions, .btn, .btn-action, .dialog-footer-actions, .access-denied-shell, p-dialog { display: none !important; }
      .crm-module-container { padding: 0 !important; background: #ffffff !important; }
      .print-only-header { display: flex !important; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; }
      .section-card { box-shadow: none !important; border: 1px solid #cbd5e1 !important; background: #ffffff !important; color: #000000 !important; padding: 12px !important; }
      .crm-table th { background: #f1f5f9 !important; color: #0f172a !important; border-bottom: 2px solid #0f172a !important; font-weight: 800 !important; }
      .crm-table td { color: #0f172a !important; border-bottom: 1px solid #cbd5e1 !important; font-size: 0.85rem !important; }
      .metric-card { background: #ffffff !important; border: 1px solid #cbd5e1 !important; box-shadow: none !important; }
      .metric-card .value { color: #0f172a !important; }
      .metric-card .label { color: #475569 !important; }
    }

    /* Light Theme Overrides */
    :host-context(body.light-theme) .finance-filter-card { background: #ffffff !important; border-color: #cbd5e1 !important; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04) !important; }
    :host-context(body.light-theme) .filter-title { color: #0f172a !important; }
    :host-context(body.light-theme) .filter-item label { color: #64748b !important; }
    :host-context(body.light-theme) .search-input-box input { background: #f8fafc !important; border-color: #cbd5e1 !important; color: #0f172a !important; }
    :host-context(body.light-theme) .crm-module-container { background: #f8fafc !important; }
    :host-context(body.light-theme) .module-header h2 { color: #0f172a !important; }
    :host-context(body.light-theme) .finance-tabs-nav { background: #ffffff !important; border-color: #cbd5e1 !important; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04) !important; }
    :host-context(body.light-theme) .finance-tabs-nav button { color: #475569 !important; }
    :host-context(body.light-theme) .finance-tabs-nav button:hover { background: #f0fdfa !important; color: #1a756e !important; }
    :host-context(body.light-theme) .finance-tabs-nav button.active { background: linear-gradient(135deg, #10b981, #059669) !important; color: #ffffff !important; box-shadow: 0 4px 16px rgba(16, 185, 129, 0.3) !important; }
    :host-context(body.light-theme) .metric-card { background: #ffffff !important; border-color: #cbd5e1 !important; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04) !important; }
    :host-context(body.light-theme) .metric-card .value { color: #0f172a !important; }
    :host-context(body.light-theme) .metric-card .label { color: #64748b !important; }
    :host-context(body.light-theme) .section-card { background: #ffffff !important; border-color: #cbd5e1 !important; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04) !important; }
    :host-context(body.light-theme) .crm-table th { background: #f8fafc !important; color: #475569 !important; border-bottom-color: #e2e8f0 !important; }
    :host-context(body.light-theme) .crm-table td { border-bottom-color: #f1f5f9 !important; color: #0f172a !important; }
    :host-context(body.light-theme) .crm-table tr:hover td { background: #f8fafc !important; }
    :host-context(body.light-theme) .method-badge { background: #ffffff !important; border-color: #cbd5e1 !important; color: #334155 !important; }
    :host-context(body.light-theme) .btn-action { background: #ffffff !important; border-color: #cbd5e1 !important; color: #334155 !important; }
    :host-context(body.light-theme) .btn-action:hover { background: #f0fdfa !important; color: #1a756e !important; border-color: #99f6e4 !important; }

    /* Interactive Rows, Drilldown Cards & Detailed Statement Styles */
    .kpi-clickable { cursor: pointer; }
    .kpi-drill-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 3px 10px;
      border-radius: 99px;
      background: rgba(44, 170, 160, 0.14);
      color: var(--teal-light, #5eead4);
      border: 1px solid rgba(44, 170, 160, 0.28);
      white-space: nowrap;
      transition: all 0.2s ease;
    }
    .kpi-clickable:hover .kpi-drill-pill {
      background: #2caaa0;
      color: #ffffff;
      border-color: #2caaa0;
    }
    .clickable-finance-row {
      cursor: pointer;
      transition: background 0.18s ease;
    }
    .clickable-finance-row:hover td {
      background: rgba(44, 170, 160, 0.08) !important;
    }
    .row-avatar-mini {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: linear-gradient(135deg, rgba(44, 170, 160, 0.25), rgba(26, 117, 110, 0.4));
      border: 1px solid rgba(44, 170, 160, 0.35);
      color: #5eead4;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 0.85rem;
      flex-shrink: 0;
    }
    .interactive-entity-link {
      color: var(--text);
      font-weight: 800;
      transition: color 0.2s;
      text-decoration: underline;
      text-decoration-color: rgba(44, 170, 160, 0.35);
      text-underline-offset: 4px;
    }
    .clickable-finance-row:hover .interactive-entity-link {
      color: var(--teal-light, #5eead4);
    }
    .interactive-entity-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 8px;
      background: rgba(44, 170, 160, 0.1);
      border: 1px solid rgba(44, 170, 160, 0.24);
      color: var(--text);
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .interactive-entity-pill:hover {
      background: rgba(44, 170, 160, 0.22);
      border-color: #2caaa0;
      transform: translateY(-1px);
    }

    /* Employee Statement & Detail Modals */
    .emp-statement-hero {
      background: linear-gradient(135deg, rgba(44, 170, 160, 0.12) 0%, rgba(14, 22, 27, 0.6) 100%);
      border: 1px solid rgba(44, 170, 160, 0.28);
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
    }
    .emp-statement-avatar {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, #2caaa0, #1a756e);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      font-weight: 900;
      box-shadow: 0 6px 16px rgba(44, 170, 160, 0.35);
    }
    .btn-quick-fin {
      padding: 7px 13px;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 800;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid transparent;
      transition: all 0.2s ease;
    }
    .btn-quick-fin.bonus { background: rgba(16, 185, 129, 0.15); color: #34d399; border-color: rgba(16, 185, 129, 0.35); }
    .btn-quick-fin.bonus:hover { background: #10b981; color: #fff; }
    .btn-quick-fin.deduction { background: rgba(244, 63, 94, 0.15); color: #fb7185; border-color: rgba(244, 63, 94, 0.35); }
    .btn-quick-fin.deduction:hover { background: #f43f5e; color: #fff; }
    .btn-quick-fin.advance { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border-color: rgba(245, 158, 11, 0.35); }
    .btn-quick-fin.advance:hover { background: #f59e0b; color: #fff; }
    .btn-quick-fin.salary { background: rgba(44, 170, 160, 0.18); color: #5eead4; border-color: rgba(44, 170, 160, 0.4); }
    .btn-quick-fin.salary:hover { background: #2caaa0; color: #fff; }

    .emp-breakdown-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 12px;
      margin-bottom: 14px;
    }
    .emp-fin-box {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      overflow: hidden;
    }
    .emp-fin-box:hover {
      border-color: rgba(44, 170, 160, 0.45);
      transform: translateY(-2px);
    }
    .emp-fin-box.highlight-net {
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(44, 170, 160, 0.08));
      border-color: rgba(245, 158, 11, 0.4);
    }
    .efb-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.76rem;
      font-weight: 800;
      color: var(--text-2);
      margin-bottom: 6px;
    }
    .efb-val {
      font-size: 1.3rem;
      font-weight: 900;
      color: var(--text);
      line-height: 1.2;
    }
    .efb-val small { font-size: 0.75rem; font-weight: 700; opacity: 0.8; }
    .efb-sub { font-size: 0.72rem; color: var(--text-3); margin-top: 4px; font-weight: 600; }

    .formula-explain-bar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 16px;
      border-radius: 8px;
      background: rgba(44, 170, 160, 0.06);
      border: 1px dashed rgba(44, 170, 160, 0.3);
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--text-2);
    }
    .feb-title { color: var(--teal-light); font-weight: 800; }

    .statement-subpanel {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px;
    }

    .ledger-detail-hero {
      padding: 18px 22px;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 18px;
      border: 1px solid var(--border);
    }
    .ledger-detail-hero.expense-hero {
      background: linear-gradient(135deg, rgba(244, 63, 94, 0.12) 0%, rgba(15, 23, 29, 0.5) 100%);
      border-color: rgba(244, 63, 94, 0.3);
    }
    .ledger-detail-hero.income-hero {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 29, 0.5) 100%);
      border-color: rgba(16, 185, 129, 0.3);
    }
    .detail-meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      margin-bottom: 16px;
    }
    .dmg-item {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .dmg-label { font-size: 0.74rem; font-weight: 700; color: var(--text-2); }
    .dmg-val { font-size: 0.92rem; font-weight: 800; color: var(--text); }
    .detail-desc-box {
      background: rgba(44, 170, 160, 0.05);
      border: 1px solid rgba(44, 170, 160, 0.22);
      border-radius: 10px;
      padding: 14px 18px;
    }

    .cat-breakdown-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .cat-breakdown-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .cat-breakdown-card:hover,
    .cat-breakdown-card.active {
      border-color: #2caaa0;
      background: rgba(44, 170, 160, 0.12);
      box-shadow: 0 4px 14px rgba(44, 170, 160, 0.18);
    }
    .mini-progress-track {
      height: 5px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.08);
      overflow: hidden;
      margin-top: 6px;
    }
    .mini-progress-fill {
      height: 100%;
      border-radius: 99px;
    }

    :host-context(body.light-theme) .emp-statement-hero,
    :host-context(body.light-theme) .emp-fin-box,
    :host-context(body.light-theme) .statement-subpanel,
    :host-context(body.light-theme) .dmg-item,
    :host-context(body.light-theme) .cat-breakdown-card,
    :host-context(body.light-theme) .ledger-quick-bar {
      background: #f8fafc !important;
      border-color: #e2e8f0 !important;
    }
    :host-context(body.light-theme) .cat-breakdown-card.active {
      background: rgba(44, 170, 160, 0.12) !important;
      border-color: #2caaa0 !important;
    }
    :host-context(body.light-theme) .ledger-detail-hero.expense-hero {
      background: rgba(244, 63, 94, 0.06) !important;
      border-color: rgba(244, 63, 94, 0.25) !important;
    }
    :host-context(body.light-theme) .ledger-detail-hero.income-hero {
      background: rgba(16, 185, 129, 0.06) !important;
      border-color: rgba(16, 185, 129, 0.25) !important;
    }
    :host-context(body.light-theme) .detail-desc-box,
    :host-context(body.light-theme) .formula-explain-bar {
      background: #f0fdfa !important;
      border-color: #99f6e4 !important;
    }
    :host-context(body.light-theme) .row-avatar-mini {
      background: rgba(44, 170, 160, 0.14) !important;
      color: #15655e !important;
    }
    :host-context(body.light-theme) .kpi-drill-pill {
      background: rgba(44, 170, 160, 0.12) !important;
      color: #15655e !important;
    }
    :host-context(body.light-theme) .btn-quick-fin.bonus { color: #059669; }
    :host-context(body.light-theme) .btn-quick-fin.deduction { color: #e11d48; }
    :host-context(body.light-theme) .btn-quick-fin.advance { color: #d97706; }
    :host-context(body.light-theme) .btn-quick-fin.salary { color: #15655e; }
  `]
})
export class FinanceDashboardComponent implements OnInit {
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);

  editingLedgerId: number | null = null;

  activeTab = 'summary';
  summary: any = {};
  ledgerEntries: any[] = [];
  allLedgerEntries: any[] = [];
  categories: any[] = [];
  clientBalances: any[] = [];
  allClientBalances: any[] = [];
  custodyAccounts: any[] = [];
  partnerSplits: any[] = [];
  employees: any[] = [];
  clientsList: any[] = [];
  allDeals: any[] = [];
  fixedAssets: any[] = [];
  partners: any[] = [];
  partnersMeta: any = { total_capital: 0, total_fixed_assets: 0, remaining_capital: 0 };

  filterClientId: any = null;
  ledgerSortDir: 'asc' | 'desc' = 'asc';

  showPartnerModal = false;
  editingPartnerId: number | null = null;
  partnerForm!: FormGroup;

  salaryCapInfo: any = null;
  workingDaysInput = 30;
  savingWorkingDays = false;

  // Detailed Modals State
  employeeStatementTab: 'ledger' | 'tasks' | 'commissions' | 'custody' = 'ledger';
  employeeLedgerSubFilter: 'all' | 'salary' | 'bonus' | 'deduction' | 'advance' | 'custody' = 'all';

  showLedgerDetailModal = false;
  selectedLedgerEntry: any = null;

  showKpiDrilldownModal = false;
  kpiDrilldownType: 'income' | 'expenses' | 'net_balance' | 'capital' | 'receivables' | 'obligations' = 'expenses';
  drilldownCategoryFilter: string | null = null;

  showClientFinanceModal = false;
  selectedClientFinance: any = null;

  showCustodyDetailModal = false;
  selectedCustodyDetail: any = null;

  showPartnerDetailModal = false;
  selectedPartnerDetail: any = null;

  showAssetDetailModal = false;
  selectedAssetDetail: any = null;

  ledgerTypes = [
    { id: 'expense', label: 'مصروفات' },
    { id: 'income', label: 'إيرادات / دخل' }
  ];

  paymentMethodsList = [
    { id: 'cash', label: 'كاش (الخزنة الرئيسية)' },
    { id: 'cash_hand', label: 'نقدي يدوي' },
    { id: 'instapay', label: 'إنستا باي (InstaPay)' },
    { id: 'bank_transfer', label: 'تحويل بنكي' }
  ];

  // Pagination
  clientBalancesPage = 1;
  totalClientBalancesRecords = 0;

  ledgerPage = 1;
  totalLedgerRecords = 0;

  pageSize = 5;
  clientBalancesPageSize = 5;

  get clientBalancesTotalPages(): number {
    return Math.ceil(this.totalClientBalancesRecords / this.clientBalancesPageSize) || 1;
  }

  get clientBalancesPageNumbers(): number[] {
    return this.windowedPages(this.clientBalancesPage, this.clientBalancesTotalPages);
  }

  /** يعرض 5 أرقام صفحات كحد أقصى حول الصفحة الحالية عشان زر "التالي" يفضل ظاهر */
  private windowedPages(current: number, total: number, size = 5): number[] {
    let start = Math.max(1, current - Math.floor(size / 2));
    const end = Math.min(total, start + size - 1);
    start = Math.max(1, end - size + 1);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  get ledgerTotalPages(): number {
    return Math.ceil(this.totalLedgerRecords / this.pageSize) || 1;
  }

  get ledgerPageNumbers(): number[] {
    return this.windowedPages(this.ledgerPage, this.ledgerTotalPages);
  }

  get departmentsWithAllOption(): any[] {
    return [{ id: null, name: 'كافة الأقسام والمستويات' }, ...(this.departments || [])];
  }

  get categoriesWithAllOption(): any[] {
    return [{ id: null, name: 'كافة التصنيفات الماليّة' }, ...(this.categories || [])];
  }

  filterSearch = '';
  filterType = '';
  filterCategoryId = null;
  filterDepartmentId = null;
  filterEmployeeId = null;
  filterPaymentMethod = '';
  filterFromDate: any = null;
  filterToDate: any = null;
  selectedEmployeeStatement: any = null;
  datePreset: string = 'custom';

  showFilterSidebar = false;

  setDatePreset(preset: string): void {
    this.datePreset = preset;
    const now = new Date();

    if (preset === 'today') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      this.filterFromDate = today;
      this.filterToDate = today;
    } else if (preset === 'week') {
      const dayOfWeek = now.getDay();
      const diffToSat = (dayOfWeek === 6) ? 0 : (dayOfWeek + 1);
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - diffToSat);
      this.filterFromDate = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate());
      this.filterToDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (preset === 'month') {
      this.filterFromDate = new Date(now.getFullYear(), now.getMonth(), 1);
      this.filterToDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (preset === 'year') {
      this.filterFromDate = new Date(now.getFullYear(), 0, 1);
      this.filterToDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (preset === 'custom') {
      // Keep current custom selection
    }

    this.onFilterChange();
  }

  get activeFilterCount(): number {
    let count = 0;
    if (this.filterSearch && this.filterSearch.trim()) count++;
    if (this.filterType) count++;
    if (this.filterCategoryId) count++;
    if (this.filterDepartmentId) count++;
    if (this.filterClientId) count++;
    if (this.filterEmployeeId) count++;
    if (this.filterPaymentMethod) count++;
    if (this.filterFromDate) count++;
    if (this.filterToDate) count++;
    return count;
  }

  hasActiveFilters(): boolean {
    return this.activeFilterCount > 0;
  }

  applyFilters(): void {
    this.showFilterSidebar = false;
    this.onFilterChange();
  }

  onFilterChange(): void {
    this.ledgerPage = 1;
    this.loadLedger();
    this.loadPayrollSummary();
  }

  resetFilters(): void {
    this.filterSearch = '';
    this.filterType = '';
    this.filterCategoryId = null;
    this.filterDepartmentId = null;
    this.filterClientId = null;
    this.filterEmployeeId = null;
    this.filterPaymentMethod = '';
    this.filterFromDate = null;
    this.filterToDate = null;
    this.datePreset = 'custom';
    this.selectedEmployeeStatement = null;
    this.ledgerPage = 1;
    this.loadLedger();
    this.loadPayrollSummary();
  }

  showStatementModal = false;

  selectEmployeeForStatement(emp: any): void {
    if (!emp) return;
    this.workingDaysInput = Number(emp.actual_working_days ?? 30);
    const enriched = { ...emp };

    // Ensure ledger_entries exists (fallback from allLedgerEntries / ledgerEntries if backend didn't attach)
    if (!Array.isArray(enriched.ledger_entries) || enriched.ledger_entries.length === 0) {
      const sourceEntries = (this.allLedgerEntries && this.allLedgerEntries.length > 0) ? this.allLedgerEntries : this.ledgerEntries;
      const empId = Number(enriched.employee_id || enriched.id);
      const empName = (enriched.name || '').trim();
      const matched = (sourceEntries || []).filter((le: any) => {
        const leEmpId = Number(le.employee_id || le.employee?.id || 0);
        if (empId && leEmpId === empId) return true;
        if (empName && (le.employee?.name === empName || (le.description && le.description.includes(empName)))) return true;
        return false;
      });
      enriched.ledger_entries = matched.map((le: any) => ({
        id: le.id,
        date: le.date,
        type: le.type,
        subtype: le.subtype || this.classifyEmployeeLedgerEntry(le),
        category_id: le.category_id,
        category_name: le.category?.name_ar || le.category?.name_en || le.category_name || 'عام',
        amount: Number(le.amount || 0),
        payment_method: le.payment_method,
        description: le.description,
        department_name: le.department?.name || le.department_name || '-',
        created_by_name: le.creator?.name || le.created_by_name || '-'
      }));
    } else {
      enriched.ledger_entries = enriched.ledger_entries.map((le: any) => ({
        ...le,
        subtype: le.subtype || this.classifyEmployeeLedgerEntry(le)
      }));
    }

    // Ensure bonuses, deductions, advances, salaries_paid have accurate values
    const calcSum = (st: string) =>
      (enriched.ledger_entries || [])
        .filter((e: any) => (e.subtype || this.classifyEmployeeLedgerEntry(e)) === st)
        .reduce((acc: number, cur: any) => acc + Number(cur.amount || 0), 0);

    if (enriched.bonuses === undefined || enriched.bonuses === null) {
      enriched.bonuses = calcSum('bonus');
    }
    if (enriched.deductions === undefined || enriched.deductions === null) {
      enriched.deductions = calcSum('deduction');
    }
    if (enriched.advances === undefined || enriched.advances === null) {
      enriched.advances = calcSum('advance');
    }
    if (enriched.salaries_paid === undefined || enriched.salaries_paid === null) {
      enriched.salaries_paid = calcSum('salary');
    }

    this.selectedEmployeeStatement = enriched;
    this.employeeStatementTab = 'ledger';
    this.employeeLedgerSubFilter = 'all';
    this.showStatementModal = true;
  }

  openEmployeeStatementById(empId: any, empName?: string): void {
    if (!empId && !empName) return;
    let found = this.payrollSummary.find((p: any) =>
      (empId && Number(p.employee_id) === Number(empId)) ||
      (empName && p.name === empName)
    );
    if (found) {
      this.selectEmployeeForStatement(found);
      return;
    }
    if (empId) {
      this.onQuickEmployeeStatementSelect(empId);
    }
  }

  openQuickEmployeeEntry(emp: any, kind: 'bonus' | 'deduction' | 'advance' | 'salary'): void {
    if (!emp) return;
    this.closeLedgerModal();
    this.editingLedgerId = null;

    const empId = emp.employee_id || emp.id || null;
    const empName = emp.name || '';
    let matchedCat: any = null;
    let defaultDesc = '';

    const findCat = (keywords: string[]) => {
      return (this.categories || []).find((c: any) => {
        const name = ((c.name_ar || '') + ' ' + (c.name_en || '')).toLowerCase();
        return keywords.some(k => name.includes(k));
      });
    };

    if (kind === 'bonus') {
      matchedCat = findCat(['حوافز', 'مكاف', 'بونص', 'bonus', 'incentive']);
      defaultDesc = `مكافأة / حافز للموظف: ${empName} - `;
    } else if (kind === 'deduction') {
      matchedCat = findCat(['خصم', 'خصوم', 'جزاء', 'deduction', 'penalty']);
      defaultDesc = `خصم إداري على الموظف: ${empName} - `;
    } else if (kind === 'advance') {
      matchedCat = findCat(['سلف', 'عهد', 'advance', 'loan']);
      defaultDesc = `سلفة مالية للموظف: ${empName} - `;
    } else if (kind === 'salary') {
      matchedCat = findCat(['رواتب', 'مرتب', 'راتب', 'أجور', 'salary', 'payroll']);
      defaultDesc = `صرف مستحقات راتب للموظف: ${empName}`;
    }

    const suggestedAmount = kind === 'salary' && emp.net_payable > 0 ? Number(emp.net_payable) : 0;

    this.ledgerForm.patchValue({
      type: 'expense',
      category_id: matchedCat ? matchedCat.id : null,
      amount: suggestedAmount,
      payment_method: 'cash',
      department_id: emp.department_id || null,
      employee_id: empId,
      date: new Date().toISOString().split('T')[0],
      description: defaultDesc
    });

    this.showLedgerModal = true;
  }

  classifyEmployeeLedgerEntry(le: any): string {
    if (!le) return 'other';
    if (le.subtype && ['bonus', 'deduction', 'advance', 'salary', 'custody'].includes(le.subtype)) {
      return le.subtype;
    }
    const text = `${le.category_name || ''} ${le.category?.name_ar || ''} ${le.category?.name_en || ''} ${le.description || ''}`.toLowerCase();
    if (['خصم', 'خصومات', 'جزاء', 'تأخير', 'غياب', 'deduction', 'penalty'].some(w => text.includes(w))) {
      return 'deduction';
    }
    if (['مكافأة', 'مكافآت', 'حوافز', 'حافز', 'بونص', 'bonus', 'incentive', 'reward'].some(w => text.includes(w))) {
      return 'bonus';
    }
    if (['سلفة', 'سلف', 'advance', 'loan'].some(w => text.includes(w))) {
      return 'advance';
    }
    if (['عهدة', 'عهد', 'custody'].some(w => text.includes(w))) {
      return 'custody';
    }
    if (['راتب', 'رواتب', 'مرتب', 'مرتبات', 'أجور', 'مستحقات', 'صرف راتب', 'salary', 'payroll'].some(w => text.includes(w))) {
      return 'salary';
    }
    return 'other';
  }

  getEmployeeEntriesBySubtype(subtype: string): any[] {
    if (!this.selectedEmployeeStatement || !Array.isArray(this.selectedEmployeeStatement.ledger_entries)) {
      return [];
    }
    return this.selectedEmployeeStatement.ledger_entries.filter(
      (le: any) => this.classifyEmployeeLedgerEntry(le) === subtype
    );
  }

  getFilteredEmployeeLedgerEntries(): any[] {
    if (!this.selectedEmployeeStatement || !Array.isArray(this.selectedEmployeeStatement.ledger_entries)) {
      return [];
    }
    if (!this.employeeLedgerSubFilter || this.employeeLedgerSubFilter === 'all') {
      return this.selectedEmployeeStatement.ledger_entries;
    }
    return this.getEmployeeEntriesBySubtype(this.employeeLedgerSubFilter);
  }

  getEmployeeEntrySubtypeLabel(le: any): string {
    const st = this.classifyEmployeeLedgerEntry(le);
    switch (st) {
      case 'bonus': return 'حافز / مكافأة (+)';
      case 'deduction': return 'خصم / جزاء (-)';
      case 'advance': return 'سلفة مسحوبة (-)';
      case 'salary': return 'صرف راتب (-)';
      case 'custody': return 'عهدة مالية';
      default: return le?.type === 'income' ? 'إيراد مرتبط' : 'مصروف / حركة';
    }
  }

  getEmployeeEntrySubtypeBadgeClass(le: any): string {
    const st = this.classifyEmployeeLedgerEntry(le);
    switch (st) {
      case 'bonus': return 'badge-e';
      case 'deduction': return 'badge-r';
      case 'advance': return 'badge-a';
      case 'salary': return 'badge-b';
      case 'custody': return 'badge-v';
      default: return 'badge-t';
    }
  }

  getEmployeeEntryAmountClass(le: any): string {
    const st = this.classifyEmployeeLedgerEntry(le);
    if (st === 'bonus') return 'c-emerald';
    if (st === 'deduction') return 'c-rose';
    if (st === 'advance') return 'c-amber';
    if (st === 'salary') return 'c-blue';
    return le?.type === 'income' ? 'c-emerald' : 'c-rose';
  }

  getEmployeeEntrySign(le: any): string {
    const st = this.classifyEmployeeLedgerEntry(le);
    if (st === 'bonus') return '+';
    if (st === 'deduction' || st === 'advance' || st === 'salary') return '-';
    return le?.type === 'income' ? '+' : '-';
  }

  getEmployeeCustodyRecords(): any[] {
    if (!this.selectedEmployeeStatement) return [];
    if (Array.isArray(this.selectedEmployeeStatement.custody_list) && this.selectedEmployeeStatement.custody_list.length > 0) {
      return this.selectedEmployeeStatement.custody_list;
    }
    const empId = Number(this.selectedEmployeeStatement.employee_id || this.selectedEmployeeStatement.id);
    return (this.custodyAccounts || []).filter((c: any) => Number(c.employee_id || c.employee?.id) === empId);
  }

  getLedgerTypeLabel(type: string): string {
    if (!type) return 'حركة مالية';
    switch (type) {
      case 'income': return 'إيرادات داخلية / مقبوضات';
      case 'expense': return 'مصروفات / مدفوعات';
      case 'capital': return 'رأس مال مستثمر';
      case 'custody': return 'عهدة نقدية';
      case 'partner_withdrawal': return 'مسحوبات شريك';
      default: return type;
    }
  }

  openLedgerDetailModal(entry: any): void {
    if (!entry) return;
    this.selectedLedgerEntry = entry;
    this.showLedgerDetailModal = true;
  }

  getRelatedCategoryEntries(entry: any): any[] {
    if (!entry) return [];
    const source = (this.allLedgerEntries && this.allLedgerEntries.length > 0) ? this.allLedgerEntries : this.ledgerEntries;
    const catId = entry.category_id || entry.category?.id;
    const catName = entry.category?.name_ar || entry.category_name;
    const clientId = entry.client_id || entry.client?.id;
    const related = (source || []).filter((item: any) => {
      if (entry.id && item.id === entry.id) return false; // استبعاد القيد المعروض نفسه
      if (catId && (item.category_id === catId || item.category?.id === catId)) return true;
      if (catName && (item.category?.name_ar === catName || item.category_name === catName)) return true;
      return item.type === entry.type && !catId && !catName;
    });
    const sameClient = (item: any) => !!clientId && (item.client_id === clientId || item.client?.id === clientId);
    // حركات نفس العميل أولًا، ثم الأحدث تاريخًا
    related.sort((a: any, b: any) => {
      const sc = Number(sameClient(b)) - Number(sameClient(a));
      if (sc !== 0) return sc;
      return String(b.date || '').localeCompare(String(a.date || '')) || (b.id - a.id);
    });
    return related.slice(0, 50);
  }

  getCategoryTotalForEntry(entry: any): number {
    if (!entry) return 0;
    const source = (this.allLedgerEntries && this.allLedgerEntries.length > 0) ? this.allLedgerEntries : this.ledgerEntries;
    const catId = entry.category_id || entry.category?.id;
    const catName = entry.category?.name_ar || entry.category_name;
    return (source || [])
      .filter((item: any) => {
        if (catId && (item.category_id === catId || item.category?.id === catId)) return true;
        if (catName && (item.category?.name_ar === catName || item.category_name === catName)) return true;
        return false;
      })
      .reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
  }

  openKpiDrilldown(type: 'income' | 'expenses' | 'net_balance' | 'capital' | 'receivables' | 'obligations'): void {
    this.kpiDrilldownType = type;
    this.drilldownCategoryFilter = null;
    this.showKpiDrilldownModal = true;
  }

  getKpiDrilldownTitle(): string {
    switch (this.kpiDrilldownType) {
      case 'expenses': return 'تحليل وتفاصيل إجمالي المصروفات (Expenses Breakdown)';
      case 'income': return 'تحليل وتفاصيل إجمالي الإيرادات (Income Breakdown)';
      case 'net_balance': return 'كشف صافي السيولة وحركة الخزينة (Net Balance & Cashflow)';
      case 'capital': return 'تفاصيل رأس المال والأصول الثابتة (Capital & Assets)';
      case 'receivables': return 'تفاصيل مستحقات العملاء والمديونيات (Client Receivables)';
      case 'obligations': return 'تفاصيل التزامات الموظفين والرواتب المستحقة (Employee Obligations)';
      default: return 'التفاصيل المالية التحليلية';
    }
  }

  getDrilldownCategoryBreakdown(): any[] {
    if (this.kpiDrilldownType === 'expenses' && Array.isArray(this.summary?.expenses_by_category) && this.summary.expenses_by_category.length > 0) {
      return this.summary.expenses_by_category;
    }
    if (this.kpiDrilldownType === 'income' && Array.isArray(this.summary?.income_by_category) && this.summary.income_by_category.length > 0) {
      return this.summary.income_by_category;
    }

    // Frontend fallback computation from allLedgerEntries / ledgerEntries
    const targetType = this.kpiDrilldownType === 'expenses' ? 'expense' : (this.kpiDrilldownType === 'income' ? 'income' : '');
    if (!targetType) return [];

    const source = (this.allLedgerEntries && this.allLedgerEntries.length > 0) ? this.allLedgerEntries : this.ledgerEntries;
    const filtered = (source || []).filter((e: any) => e.type === targetType);
    const totalSum = filtered.reduce((acc: number, cur: any) => acc + Number(cur.amount || 0), 0);

    const groups: { [key: string]: any } = {};
    filtered.forEach((e: any) => {
      const catName = e.category?.name_ar || e.category?.name_en || e.category_name || (targetType === 'expense' ? 'مصروفات عامة' : 'إيرادات عامة');
      if (!groups[catName]) {
        groups[catName] = {
          category_id: e.category_id || null,
          category_name: catName,
          total_amount: 0,
          entries_count: 0,
          percentage: 0
        };
      }
      groups[catName].total_amount += Number(e.amount || 0);
      groups[catName].entries_count += 1;
    });

    return Object.values(groups)
      .map((g: any) => ({
        ...g,
        percentage: totalSum > 0 ? Math.round((g.total_amount / totalSum) * 1000) / 10 : 0
      }))
      .sort((a: any, b: any) => b.total_amount - a.total_amount);
  }

  getDrilldownLedgerList(): any[] {
    const source = (this.allLedgerEntries && this.allLedgerEntries.length > 0) ? this.allLedgerEntries : this.ledgerEntries;
    let list = [...(source || [])];

    if (this.kpiDrilldownType === 'expenses') {
      list = list.filter((e: any) => e.type === 'expense');
    } else if (this.kpiDrilldownType === 'income') {
      list = list.filter((e: any) => e.type === 'income');
    }

    if (this.drilldownCategoryFilter) {
      list = list.filter((e: any) => {
        const name = e.category?.name_ar || e.category?.name_en || e.category_name || (e.type === 'expense' ? 'مصروفات عامة' : 'إيرادات عامة');
        return name === this.drilldownCategoryFilter;
      });
    }

    return list;
  }

  getTotalPayrollField(field: string): number {
    return (this.payrollSummary || []).reduce((sum: number, emp: any) => sum + Number(emp[field] || 0), 0);
  }

  openClientFinanceModal(client: any): void {
    if (!client) return;
    this.selectedClientFinance = client;
    this.showClientFinanceModal = true;
  }

  navigateToClientDetail(clientId: any): void {
    if (!clientId) return;
    this.showClientFinanceModal = false;
    this.showKpiDrilldownModal = false;
    this.router.navigate(['/clients', clientId]);
  }

  openCustodyDetailModal(custody: any): void {
    if (!custody) return;
    this.selectedCustodyDetail = custody;
    this.showCustodyDetailModal = true;
  }

  openPartnerDetailModal(ps: any): void {
    if (!ps) return;
    this.selectedPartnerDetail = ps;
    this.showPartnerDetailModal = true;
  }

  openAssetDetailModal(asset: any): void {
    if (!asset) return;
    this.selectedAssetDetail = asset;
    this.showAssetDetailModal = true;
  }

  windowPrint(): void {
    window.print();
  }

  onQuickEmployeeStatementSelect(eventOrId: any): void {
    const empId = typeof eventOrId === 'object' && eventOrId && eventOrId.value !== undefined ? eventOrId.value : eventOrId;
    if (!empId) return;
    const found = this.payrollSummary.find((p: any) => Number(p.employee_id) === Number(empId));
    if (found) {
      this.selectEmployeeForStatement(found);
    } else {
      this.apiService.getPayrollSummary({ employee_id: empId }).subscribe({
        next: (res: any) => {
          if (res && res.data && res.data.length > 0) {
            this.selectEmployeeForStatement(res.data[0]);
          } else {
            this.toastService.warning('لا توجد بيانات مالية مسجلة لهذا الموظف');
          }
        },
        error: () => {
          this.toastService.warning('تعذر تحميل بيانات الموظف المالي');
        }
      });
    }
  }

  loadPayrollSummary(): void {
    const params: any = {};
    if (this.filterEmployeeId) params.employee_id = this.filterEmployeeId;
    if (this.filterFromDate) params.from_date = this.formatDatePayload(this.filterFromDate);
    if (this.filterToDate) params.to_date = this.formatDatePayload(this.filterToDate);

    this.apiService.getPayrollSummary(params).subscribe(res => {
      this.payrollSummary = res.data || [];
      if (this.filterEmployeeId && this.payrollSummary.length > 0) {
        this.selectedEmployeeStatement = this.payrollSummary[0];
      } else if (this.showStatementModal && this.selectedEmployeeStatement?.employee_id) {
        const updatedEmp = this.payrollSummary.find(
          (p: any) => Number(p.employee_id) === Number(this.selectedEmployeeStatement.employee_id)
        );
        if (updatedEmp) {
          const currentTab = this.employeeStatementTab;
          const currentSub = this.employeeLedgerSubFilter;
          this.selectEmployeeForStatement(updatedEmp);
          this.employeeStatementTab = currentTab;
          this.employeeLedgerSubFilter = currentSub;
        }
      }
    });
  }

  toggleLedgerDateSort(): void {
    this.ledgerSortDir = this.ledgerSortDir === 'asc' ? 'desc' : 'asc';
    this.ledgerPage = 1;
    this.loadLedger();
  }

  loadLedger(): void {
    const params: any = {
      page: this.ledgerPage,
      per_page: this.pageSize,
      sort_by: 'date',
      sort_dir: this.ledgerSortDir
    };
    if (this.filterSearch && this.filterSearch.trim()) params.search = this.filterSearch.trim();
    if (this.filterType) params.type = this.filterType;
    if (this.filterCategoryId) params.category_id = this.filterCategoryId;
    if (this.filterDepartmentId) params.department_id = this.filterDepartmentId;
    if (this.filterClientId) params.client_id = this.filterClientId;
    if (this.filterEmployeeId) params.employee_id = this.filterEmployeeId;
    if (this.filterPaymentMethod) params.payment_method = this.filterPaymentMethod;
    if (this.filterFromDate) params.from_date = this.formatDatePayload(this.filterFromDate);
    if (this.filterToDate) params.to_date = this.formatDatePayload(this.filterToDate);

    this.apiService.getLedger(params).subscribe(res => {
      if (res && res.data) {
        if (Array.isArray(res.data)) {
          this.ledgerEntries = res.data;
          this.totalLedgerRecords = res.total || this.ledgerEntries.length;
        } else if (res.data.data && Array.isArray(res.data.data)) {
          this.ledgerEntries = res.data.data;
          this.totalLedgerRecords = res.data.total || this.ledgerEntries.length;
        }
      } else if (Array.isArray(res)) {
        this.ledgerEntries = res;
        this.totalLedgerRecords = res.length;
      }
    });
  }

  loadClientBalances(): void {
    // الباك إند بيرجّع كل الأرصدة، فالتقسيم لصفحات بيتم هنا حسب pageSize
    this.apiService.getClientBalances({}).subscribe(res => {
      let raw: any[] = [];
      if (res && res.data) {
        if (Array.isArray(res.data)) {
          raw = res.data;
        } else if (res.data.data && Array.isArray(res.data.data)) {
          raw = res.data.data;
        } else {
          raw = [res.data];
        }
      } else if (Array.isArray(res)) {
        raw = res;
      }
      this.allClientBalances = raw;
      this.totalClientBalancesRecords = raw.length;
      this.applyClientBalancesPage();
    });
  }

  applyClientBalancesPage(): void {
    const size = Number(this.clientBalancesPageSize) || 5;
    if (this.clientBalancesPage > this.clientBalancesTotalPages) this.clientBalancesPage = this.clientBalancesTotalPages;
    const start = (this.clientBalancesPage - 1) * size;
    this.clientBalances = this.allClientBalances.slice(start, start + size);
  }

  changeClientBalancesPage(p: number): void {
    if (p < 1 || p > this.clientBalancesTotalPages) return;
    this.clientBalancesPage = p;
    this.applyClientBalancesPage();
  }

  onClientBalancesPerPageChange(): void {
    this.clientBalancesPage = 1;
    this.applyClientBalancesPage();
  }

  changeLedgerPage(p: number): void {
    if (p < 1 || p > this.ledgerTotalPages) return;
    this.ledgerPage = p;
    this.loadLedger();
  }

  onLedgerPerPageChange(): void {
    this.ledgerPage = 1;
    this.loadLedger();
  }

  payrollSummary: any[] = [];
  departments: any[] = [];

  showLedgerModal = false;
  pageLoading = true;
  loading = false;
  ledgerForm!: FormGroup;
  assetForm!: FormGroup;

  isClient(): boolean {
    const userStr = localStorage.getItem('mediaglow_user') || sessionStorage.getItem('mediaglow_user');
    if (!userStr) return false;
    try {
      const user = JSON.parse(userStr);
      return user.role === 'client';
    } catch {
      return false;
    }
  }

  redirectToDashboard(): void {
    this.router.navigate(['/client-portal']);
  }

  ngOnInit(): void {
    if (this.isClient()) {
      this.redirectToDashboard();
      return;
    }
    this.initForms();
    this.loadAllData();
  }

  initForms(): void {
    this.ledgerForm = this.fb.group({
      type: ['expense', Validators.required],
      category_id: [null],
      amount: [0, [Validators.required, Validators.min(0.01)]],
      payment_method: ['cash', Validators.required],
      department_id: [null],
      employee_id: [null],
      client_id: [null],
      deal_id: [null],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      description: ['']
    });

    this.ledgerForm.get('type')?.valueChanges.subscribe((val) => {
      if (val === 'income') {
        this.ledgerForm.patchValue({ department_id: null, employee_id: null }, { emitEvent: false });
        this.salaryCapInfo = null;
      } else {
        this.ledgerForm.patchValue({ client_id: null, deal_id: null }, { emitEvent: false });
        this.refreshSalaryCap();
      }
    });

    this.ledgerForm.get('client_id')?.valueChanges.subscribe(() => {
      const currentDealId = this.ledgerForm.get('deal_id')?.value;
      if (currentDealId && !this.filteredClientDeals.some(d => d.id === currentDealId)) {
        this.ledgerForm.patchValue({ deal_id: null }, { emitEvent: false });
      }
    });

    this.ledgerForm.get('employee_id')?.valueChanges.subscribe(() => this.refreshSalaryCap());
    this.ledgerForm.get('date')?.valueChanges.subscribe(() => this.refreshSalaryCap());

    this.assetForm = this.fb.group({
      name: ['', Validators.required],
      value: [0, [Validators.required, Validators.min(0)]],
      department_id: [null],
      purchase_date: [new Date().toISOString().split('T')[0]],
      notes: ['']
    });

    this.partnerForm = this.fb.group({
      name: ['', Validators.required],
      phone: [''],
      email: [''],
      paid_amount: [0, [Validators.required, Validators.min(0)]],
      notes: ['']
    });
  }

  get filteredClientDeals(): any[] {
    const cid = this.ledgerForm?.get('client_id')?.value;
    if (!cid) return this.allDeals;
    return (this.allDeals || []).filter((d: any) => Number(d.client_id) === Number(cid));
  }

  private isPayrollCappedSelection(): boolean {
    const catId = this.ledgerForm?.get('category_id')?.value;
    const desc = (this.ledgerForm?.get('description')?.value || '').toString().toLowerCase();
    const cat = (this.categories || []).find((c: any) => Number(c.id) === Number(catId));
    const combined = `${cat?.name_ar || ''} ${cat?.name_en || ''} ${desc}`.toLowerCase();
    const keywords = ['راتب', 'رواتب', 'مرتب', 'سلف', 'قرض', 'خصم', 'خصومات', 'جزاء', 'غياب', 'salary', 'advance', 'deduction', 'absence'];
    return keywords.some(kw => combined.includes(kw));
  }

  get isSalaryCapExceeded(): boolean {
    if (!this.salaryCapInfo || Number(this.salaryCapInfo.base_salary) <= 0) return false;
    if (this.ledgerForm?.get('type')?.value !== 'expense') return false;
    if (!this.isPayrollCappedSelection()) return false;
    const amount = Number(this.ledgerForm?.get('amount')?.value || 0);
    return amount > Number(this.salaryCapInfo.remaining_amount || 0);
  }

  refreshSalaryCap(): void {
    const empId = this.ledgerForm?.get('employee_id')?.value;
    const type = this.ledgerForm?.get('type')?.value;
    if (!empId || type !== 'expense') {
      this.salaryCapInfo = null;
      return;
    }
    const dateStr = this.formatDatePayload(this.ledgerForm?.get('date')?.value || new Date());
    this.apiService.getEmployeeSalaryCap(Number(empId), dateStr, this.editingLedgerId).subscribe({
      next: (res: any) => {
        this.salaryCapInfo = res?.data || null;
      },
      error: () => {
        this.salaryCapInfo = null;
      }
    });
  }

  loadAllData(): void {
    this.apiService.getFinanceSummary().subscribe({
      next: res => {
        this.summary = res.summary || {};
        this.pageLoading = false;
      },
      error: () => {
        this.pageLoading = false;
      }
    });
    this.loadLedger();
    this.apiService.getLedger({ per_page: 200, sort_by: 'date', sort_dir: 'desc' }).subscribe(res => {
      if (res && res.data) {
        this.allLedgerEntries = Array.isArray(res.data) ? res.data : (res.data.data || []);
      } else if (Array.isArray(res)) {
        this.allLedgerEntries = res;
      }
    });
    this.loadClientBalances();
    this.apiService.getFinanceCategories().subscribe(res => this.categories = res.data || []);
    this.apiService.getCustodyAccounts().subscribe(res => this.custodyAccounts = res.data || []);
    this.apiService.getPartnerProfitSplits().subscribe(res => this.partnerSplits = res.data || []);
    this.loadPayrollSummary();
    this.apiService.getDepartments().subscribe(res => this.departments = res || []);
    this.apiService.getFixedAssets().subscribe(res => this.fixedAssets = res.data || []);
    this.apiService.getPartners().subscribe(res => {
      this.partners = res?.data || [];
      this.partnersMeta = res?.meta || { total_capital: 0, total_fixed_assets: 0, remaining_capital: 0 };
    });
    this.apiService.getDeals().subscribe(res => {
      this.allDeals = Array.isArray(res) ? res : (res?.data || []);
    });
    this.apiService.getUsers().subscribe(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      this.employees = arr.filter((u: any) => u.role !== 'client' && u.role !== 'Client' && !u.is_hold);
      this.clientsList = arr.filter((u: any) => (u.role === 'client' || u.role === 'Client') && !u.is_hold);
    });
  }

  getPaymentMethodLabel(method: string): string {
    switch (method) {
      case 'cash': return 'كاش (خزنة)';
      case 'cash_hand': return 'نقدي (يدوي)';
      case 'instapay': return 'انستا باي';
      case 'bank_transfer': return 'تحويل بنكي';
      default: return method;
    }
  }

  getPaymentTypeLabel(type: string): string {
    if (!type) return 'راتب ثابت';
    const t = type.toString().toLowerCase();
    if (t.includes('salary')) return 'راتب شهري ثابت';
    if (t.includes('task')) return 'حسب المهمة / الإنتاج';
    if (t.includes('hybrid')) return 'مختلط (راتب + عمولة/مهام)';
    if (t.includes('percentage')) return 'نسبة مئوية من المبيعات';
    if (t.includes('commission')) return 'عمولة فقط';
    if (t.includes('hourly')) return 'بالساعة';
    return type;
  }

  closeLedgerModal(): void {
    this.showLedgerModal = false;
    this.editingLedgerId = null;
    this.salaryCapInfo = null;
    this.ledgerForm.reset({
      type: 'expense',
      payment_method: 'cash',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      department_id: null,
      employee_id: null,
      client_id: null,
      deal_id: null,
      category_id: null,
      description: '',
      receipt_ref: ''
    });
  }

  openAddLedgerModal(): void {
    this.closeLedgerModal();
    this.editingLedgerId = null;
    this.showLedgerModal = true;
  }

  openEditLedgerModal(entry: any): void {
    this.closeLedgerModal();
    this.editingLedgerId = entry.id;
    this.ledgerForm.patchValue({
      type: entry.type || 'expense',
      category_id: entry.category_id || (entry.category ? entry.category.id : null),
      amount: entry.amount,
      payment_method: entry.payment_method || 'cash',
      department_id: entry.department_id || (entry.department ? entry.department.id : null),
      employee_id: entry.employee_id || (entry.employee ? entry.employee.id : null),
      client_id: entry.client_id || (entry.client ? entry.client.id : null),
      deal_id: entry.deal_id || (entry.deal ? entry.deal.id : null),
      date: entry.date,
      description: entry.description || ''
    });
    this.refreshSalaryCap();
    this.showLedgerModal = true;
  }

  deleteLedgerEntry(entry: any): void {
    this.confirmService.confirm({
      title: 'تأكيد حذف المعاملة المالية',
      message: `هل أنت متأكد من حذف هذه المعاملة بقيمة (${entry.amount} ج.م)؟ سيتم تحديث رصيد الخزينة والملخص المالي تلقائياً.`,
      confirmText: 'نعم، حذف نهائياً',
      cancelText: 'إلغاء',
      type: 'danger',
      accept: () => {
        this.loading = true;
        this.apiService.deleteLedgerEntry(entry.id).subscribe({
          next: () => {
            this.loading = false;
            this.toastService.success('تم حذف المعاملة المالية بنجاح', 'تم الحذف');
            this.loadAllData();
          },
          error: (err: any) => {
            this.loading = false;
            this.toastService.error(err.error?.message || 'تعذر حذف المعاملة المالية');
          }
        });
      }
    });
  }

  showCatModal = false;
  catNameInput = '';

  closeCatModal(): void {
    this.showCatModal = false;
    this.catNameInput = '';
  }

  showCustodyModal = false;
  custodyDeptId: any = null;
  custodyEmpId: any = null;
  filteredCustodyEmployees: any[] = [];
  custodyAmount: number = 0;
  custodyNotes: string = '';

  closeCustodyModal(): void {
    this.showCustodyModal = false;
    this.custodyDeptId = null;
    this.custodyEmpId = null;
    this.custodyAmount = 0;
    this.custodyNotes = '';
    this.filteredCustodyEmployees = [];
  }

  showReturnCustodyModal = false;
  selectedCustody: any = null;
  returnedAmount: number = 0;
  returnNotes: string = '';
  returnCategoryId: any = null;

  closeReturnCustodyModal(): void {
    this.showReturnCustodyModal = false;
    this.selectedCustody = null;
    this.returnedAmount = 0;
    this.returnNotes = '';
    this.returnCategoryId = null;
  }

  onCustodyDeptChange(): void {
    this.custodyEmpId = null;
    if (!this.custodyDeptId) {
      this.filteredCustodyEmployees = [];
      return;
    }
    const dept = this.departments.find(d => d.id === this.custodyDeptId);
    const managerId = dept?.manager_id;

    const deptEmps = (this.employees || []).filter(e => e.department_id === this.custodyDeptId || e.id === managerId);

    this.filteredCustodyEmployees = deptEmps.map(e => {
      const isManager = e.id === managerId || e.role === 'department_manager' || e.role === 'Department Manager';
      return {
        ...e,
        displayName: isManager ? `👑 ${e.name} (مدير القسم)` : e.name
      };
    });
  }

  triggerAddCategory(): void {
    this.catNameInput = '';
    this.showCatModal = true;
  }

  saveCategory(): void {
    if (!this.catNameInput || !this.catNameInput.trim()) return;
    this.apiService.storeFinanceCategory({ name_ar: this.catNameInput.trim(), type: this.ledgerForm.value.type }).subscribe({
      next: (res) => {
        this.showCatModal = false;
        if (res.data) {
          this.categories.push(res.data);
          this.ledgerForm.patchValue({ category_id: res.data.id });
        }
      },
      error: (err) => {
        this.toastService.error(err?.error?.message || 'تعذر حفظ التصنيف المالي');
      }
    });
  }

  formatDatePayload(val: any): string {
    if (!val) return new Date().toISOString().split('T')[0];
    if (val instanceof Date) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    if (typeof val === 'string') return val.split('T')[0];
    return String(val);
  }

  saveLedgerEntry(): void {
    if (this.ledgerForm.invalid) {
      this.ledgerForm.markAllAsTouched();
      this.toastService.warning('يرجى ملء جميع الحقول المطلوبة بشكل صحيح قبل الحفظ');
      return;
    }
    this.loading = true;

    const payload = {
      ...this.ledgerForm.value,
      date: this.formatDatePayload(this.ledgerForm.value.date)
    };

    const req$ = this.editingLedgerId
      ? this.apiService.updateLedgerEntry(this.editingLedgerId, payload)
      : this.apiService.storeLedgerEntry(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.toastService.success(this.editingLedgerId ? 'تم تعديل المعاملة المالية بنجاح' : 'تم تسجيل المعاملة المالية بنجاح', 'تمت العملية');
        this.closeLedgerModal();
        this.loadAllData();
      },
      error: (err: any) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'تعذر حفظ المعاملة المالية');
      }
    });
  }

  openIssueCustodyModal(): void {
    this.closeCustodyModal();
    this.showCustodyModal = true;
  }

  saveIssueCustody(): void {
    if (!this.custodyEmpId || this.custodyAmount <= 0) return;
    const payload: any = {
      employee_id: +this.custodyEmpId,
      issued_amount: +this.custodyAmount
    };
    if (this.custodyNotes && this.custodyNotes.trim()) {
      payload.notes = this.custodyNotes.trim();
    }
    this.apiService.issueCustody(payload).subscribe({
      next: () => {
        this.closeCustodyModal();
        this.loadAllData();
      },
      error: (err) => {
        this.toastService.error(err?.error?.message || 'تعذر صرف العهدة، يرجى المحاولة مرة أخرى');
      }
    });
  }

  getCustodyStatusLabel(status: string): string {
    if (!status) return 'نشطة';
    const st = status.toLowerCase();
    if (st === 'open' || st === 'issued' || st === 'active') return 'عهدَة نشطة';
    if (st === 'settled' || st === 'closed' || st === 'returned') return 'تمت التسوية';
    return status;
  }

  getCustodyStatusClass(status: string): string {
    if (!status) return 'badge-a';
    const st = status.toLowerCase();
    if (st === 'open' || st === 'issued' || st === 'active') return 'badge-a';
    if (st === 'settled' || st === 'closed' || st === 'returned') return 'badge-e';
    return 'badge-v';
  }

  openReturnCustodyModal(custody: any): void {
    this.selectedCustody = custody;
    this.returnedAmount = custody.issued_amount || 0;
    this.returnNotes = '';
    this.returnCategoryId = null;
    this.showReturnCustodyModal = true;
  }

  saveReturnCustody(): void {
    if (!this.selectedCustody) return;
    const payload: any = {
      returned_amount: +this.returnedAmount
    };
    if (this.returnNotes && this.returnNotes.trim()) {
      payload.notes = this.returnNotes.trim();
    }
    if (this.returnCategoryId) {
      payload.spent_category_id = this.returnCategoryId;
    }

    this.apiService.returnCustody(this.selectedCustody.id, payload).subscribe({
      next: () => {
        this.closeReturnCustodyModal();
        this.toastService.success('تم إتمام تسوية وتصفية حساب العهدة بنجاح', 'تمت العملية');
        this.loadAllData();
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'تعذر إتمام تسوية العهدة');
      }
    });
  }

  showAssetModal = false;

  closeAssetModal(): void {
    this.showAssetModal = false;
    this.assetForm.reset({ value: 0, purchase_date: new Date().toISOString().split('T')[0] });
  }

  openAddAssetModal(): void {
    this.closeAssetModal();
    this.showAssetModal = true;
  }

  saveAsset(): void {
    if (this.assetForm.invalid) return;
    this.loading = true;

    const payload = {
      ...this.assetForm.value,
      purchase_date: this.formatDatePayload(this.assetForm.value.purchase_date)
    };

    this.apiService.storeFixedAsset(payload).subscribe({
      next: () => {
        this.loading = false;
        this.closeAssetModal();
        this.loadAllData();
      },
      error: () => this.loading = false
    });
  }

  openAddPartnerModal(): void {
    this.editingPartnerId = null;
    this.partnerForm.reset({ name: '', phone: '', email: '', paid_amount: 0, notes: '' });
    this.showPartnerModal = true;
  }

  openEditPartnerModal(partner: any): void {
    this.editingPartnerId = partner.id;
    this.partnerForm.patchValue({
      name: partner.name || '',
      phone: partner.phone || '',
      email: partner.email || '',
      paid_amount: Number(partner.paid_amount || 0),
      notes: partner.notes || ''
    });
    this.showPartnerModal = true;
  }

  closePartnerModal(): void {
    this.showPartnerModal = false;
    this.editingPartnerId = null;
  }

  savePartner(): void {
    if (this.partnerForm.invalid) return;
    this.loading = true;
    const payload = this.partnerForm.value;
    const req$ = this.editingPartnerId
      ? this.apiService.updatePartner(this.editingPartnerId, payload)
      : this.apiService.createPartner(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.toastService.success(this.editingPartnerId ? 'تم تحديث بيانات الشريك وحصته بنجاح' : 'تم إضافة الشريك وحساب نسبته تلقائياً');
        this.closePartnerModal();
        this.loadAllData();
      },
      error: (err: any) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'تعذر حفظ بيانات الشريك');
      }
    });
  }

  deletePartner(partner: any): void {
    this.confirmService.confirm({
      title: 'حذف شريك',
      message: `هل أنت متأكد من حذف الشريك "${partner.name}"؟ سيتم إعادة حساب نسب الشراكة المتبقية تلقائياً.`,
      confirmText: 'حذف',
      cancelText: 'إلغاء',
      type: 'danger',
      accept: () => {
        this.apiService.deletePartner(partner.id).subscribe({
          next: () => {
            this.toastService.success('تم حذف الشريك وتحديث النسب');
            this.loadAllData();
          },
          error: (err: any) => this.toastService.error(err.error?.message || 'تعذر حذف الشريك')
        });
      }
    });
  }

  saveEmployeeWorkingDays(): void {
    if (!this.selectedEmployeeStatement) return;
    const days = Math.max(0, Math.min(30, Math.floor(Number(this.workingDaysInput || 0))));
    this.workingDaysInput = days;
    this.savingWorkingDays = true;

    const payload = {
      employee_id: Number(this.selectedEmployeeStatement.employee_id || this.selectedEmployeeStatement.id),
      month: Number(this.selectedEmployeeStatement.month || (new Date().getMonth() + 1)),
      year: Number(this.selectedEmployeeStatement.year || new Date().getFullYear()),
      actual_working_days: days
    };

    this.apiService.updatePayrollWorkingDays(payload).subscribe({
      next: (res: any) => {
        this.savingWorkingDays = false;
        const prorated = Number(res?.data?.prorated_salary ?? ((Number(this.selectedEmployeeStatement.base_salary || 0) / 30) * days));
        this.selectedEmployeeStatement.actual_working_days = days;
        this.selectedEmployeeStatement.prorated_salary = prorated;
        this.selectedEmployeeStatement.net_payable = Math.max(
          0,
          prorated
          + Number(this.selectedEmployeeStatement.task_earnings || 0)
          + Number(this.selectedEmployeeStatement.commission_earnings || 0)
          + Number(this.selectedEmployeeStatement.bonuses || 0)
          - Number(this.selectedEmployeeStatement.advances || 0)
          - Number(this.selectedEmployeeStatement.deductions || 0)
        );
        this.toastService.success('تم تحديث أيام العمل الفعلية والمستحق الشهري بنجاح');
        this.loadAllData();
      },
      error: (err: any) => {
        this.savingWorkingDays = false;
        this.toastService.error(err.error?.message || 'تعذر تحديث أيام العمل');
      }
    });
  }

  currentDate = new Date();
  currentUser: any = null;

  exportToExcel(): void {
    let filename = 'التقرير_المالي.csv';
    let csvContent = '\uFEFF';

    if (this.activeTab === 'summary' || this.activeTab === 'ledger') {
      filename = `دفتر_الحسابات_المالية_${new Date().toISOString().slice(0,10)}.csv`;
      const headers = ['التاريخ', 'نوع الحركة', 'التصنيف', 'طريقة الدفع', 'المبلغ (ج.م)', 'الوصف والبيان'];
      csvContent += headers.join(',') + '\n';

      this.ledgerEntries.forEach(entry => {
        const type = entry.type === 'income' ? 'إيراد' : 'مصروف';
        const category = entry.category?.name_ar || entry.category?.name_en || 'عام';
        const method = this.getPaymentMethodLabel(entry.payment_method);
        const amount = (entry.type === 'income' ? '+' : '-') + entry.amount;
        const desc = `"${(entry.description || '').replace(/"/g, '""')}"`;
        csvContent += `"${entry.date}","${type}","${category}","${method}","${amount}",${desc}\n`;
      });
    } else if (this.activeTab === 'custody') {
      filename = `عهد_الموظفين_${new Date().toISOString().slice(0,10)}.csv`;
      const headers = ['الموظف', 'العهدة المصروفة', 'المسترد', 'المنصرف الفعلي', 'الحالة'];
      csvContent += headers.join(',') + '\n';

      this.custodyAccounts.forEach(c => {
        const emp = `"${(c.employee?.name || '').replace(/"/g, '""')}"`;
        const net = c.issued_amount - c.returned_amount;
        csvContent += `${emp},"${c.issued_amount}","${c.returned_amount}","${net}","${c.status}"\n`;
      });
    } else if (this.activeTab === 'partners') {
      filename = `توزيع_أرباح_الشركاء_${new Date().toISOString().slice(0,10)}.csv`;
      const headers = ['القسم / المركز', 'الشريك الخارجي', 'نسبة الشريك', 'إجمالي الإيرادات', 'إجمالي المصروفات', 'صافي الربح', 'حصة الشريك الصافية', 'حصة الوكالة الصافية'];
      csvContent += headers.join(',') + '\n';

      this.partnerSplits.forEach(ps => {
        const dept = `"${(ps.department_name || '').replace(/"/g, '""')}"`;
        const partner = `"${(ps.partner_name || '').replace(/"/g, '""')}"`;
        csvContent += `${dept},${partner},"${ps.partner_percentage}%","${ps.total_income}","${ps.total_expenses}","${ps.net_profit}","${ps.partner_share}","${ps.company_share}"\n`;
      });
    } else if (this.activeTab === 'payroll') {
      filename = `مرتبات_ومستحقات_الموظفين_${new Date().toISOString().slice(0,10)}.csv`;
      const headers = ['الموظف', 'القسم', 'نظام التعويض', 'الراتب الأساسي', 'أجر المهام والإنتاج', 'العمولات', 'المكافآت', 'الخصومات والعربات', 'الصافي المستحق', 'الحالة'];
      csvContent += headers.join(',') + '\n';

      this.payrollSummary.forEach(p => {
        const emp = `"${(p.employee?.name || '').replace(/"/g, '""')}"`;
        const dept = `"${(p.employee?.department?.name || '').replace(/"/g, '""')}"`;
        const model = `"${this.getPaymentTypeLabel(p.employee?.compensation_model)}"`;
        csvContent += `${emp},${dept},${model},"${p.base_salary}","${p.tasks_earnings}","${p.commissions}","${p.bonuses}","${p.advances_deductions}","${p.net_salary_due}","${p.status}"\n`;
      });
    } else if (this.activeTab === 'assets') {
      filename = `الأصول_الثابتة_${new Date().toISOString().slice(0,10)}.csv`;
      const headers = ['اسم الأصل الثابت', 'قيمة الأصل (ج.م)', 'القسم المستفيد', 'تاريخ الشراء', 'الملاحظات'];
      csvContent += headers.join(',') + '\n';

      this.fixedAssets.forEach(a => {
        const name = `"${(a.name || '').replace(/"/g, '""')}"`;
        const dept = `"${(a.department?.name || 'عام').replace(/"/g, '""')}"`;
        const notes = `"${(a.notes || '').replace(/"/g, '""')}"`;
        csvContent += `${name},"${a.value}",${dept},"${a.purchase_date || ''}",${notes}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  getActiveTabTitle(): string {
    switch (this.activeTab) {
      case 'summary': return 'الملخص المالي العام';
      case 'ledger': return 'دفتر الحسابات وحركات القيود';
      case 'custody': return 'حسابات عهد الموظفين';
      case 'partners': return 'تقرير أرباح الشركاء والمركز';
      case 'payroll': return 'ملخص المرتبات والمستحقات';
      case 'assets': return 'سجل الأصول الثابتة ورأس المال';
      default: return 'التقرير المالي';
    }
  }
}
