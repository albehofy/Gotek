import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PrimePickerSelectComponent } from '../shared/prime-picker-select/prime-picker-select.component';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToastService } from '../../services/toast.service';
import { ConfirmService } from '../../services/confirm.service';
import { PageSkeletonComponent } from '../shared/page-skeleton/page-skeleton.component';

@Component({
  selector: 'app-departments-sections',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrimePickerSelectComponent,
    DialogModule,
    InputTextModule,
    TextareaModule,
    PageSkeletonComponent
  ],
  template: `
    <div class="crm-module-container">
      <!-- Module Header -->
      <div class="module-header">
        <div class="header-title-wrapper">
          <div class="header-icon-box">
            <i class="fa-solid fa-sitemap"></i>
          </div>
          <div>
            <h2>الأقسام والمراكز التشغيلية</h2>
            <p class="subtitle">إدارة الأقسام الديناميكية، التصنيفات الفرعية، وتوزيع الكوادر والمدراء</p>
          </div>
        </div>
        <div class="header-actions">
          <button class="btn-glass-purple" *ngIf="isAdmin()" (click)="openAddEmployeeModal()">
            <i class="fa-solid fa-user-plus"></i> إضافة موظف جديد
          </button>
          <button class="btn-primary-gradient" *ngIf="isAdmin()" (click)="openAddModal()">
            <i class="fa-solid fa-plus"></i> إضافة قسم جديد
          </button>
        </div>
      </div>

      <!-- Skeleton Loader -->
      <app-page-skeleton *ngIf="pageLoading" type="cards" [showHeader]="false" [showStats]="false" [showFilters]="false" [showMedia]="false" [count]="6" [columns]="3"></app-page-skeleton>

      <!-- Departments Cards Grid -->
      <div class="depts-grid" *ngIf="!pageLoading">
        <div class="dept-card" *ngFor="let dept of departments; let i = index">
          <!-- Card Top Accent Bar -->
          <div class="card-accent-bar" [ngClass]="'accent-' + (i % 4)"></div>

          <div class="card-body">
            <!-- Header Row -->
            <div class="dept-header-row">
              <div class="dept-title-box">
                <div class="dept-icon-badge">
                  <i class="fa-solid" [ngClass]="getDepartmentIcon(dept.name)"></i>
                </div>
                <h3>{{ dept.name }}</h3>
              </div>
              <span class="partner-pill" *ngIf="dept.has_partner">
                <i class="fa-solid fa-handshake"></i> {{ dept.partner_percentage }}% شركة / {{ 100 - dept.partner_percentage }}% شريك
              </span>
            </div>

            <!-- Description -->
            <p class="dept-desc">{{ dept.description || 'قسم تشغيلي متكامل يدير العمليات والمشاريع التابعة.' }}</p>

            <!-- Manager Section Widget -->
            <div class="manager-widget" [class.assigned]="dept.manager">
              <div class="mgr-avatar">
                <i class="fa-solid" [ngClass]="dept.manager ? 'fa-user-shield' : 'fa-user-clock'"></i>
              </div>
              <div class="mgr-details">
                <span class="mgr-label">مدير القسم / المسؤول:</span>
                <span class="mgr-name" *ngIf="dept.manager">{{ dept.manager.name }}</span>
                <span class="mgr-empty" *ngIf="!dept.manager" (click)="isAdmin() && openEditModal(dept)">غير محدد (انقر لتعيين مدير)</span>
              </div>
              <button class="btn-mgr-edit" *ngIf="isAdmin()" (click)="openEditModal(dept)" title="تغيير مدير القسم">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
            </div>

            <!-- Employees Box -->
            <div class="section-box employees-box">
              <div class="section-box-header">
                <span class="section-title">
                  <i class="fa-solid fa-users"></i> الموظفون بالقسم ({{ dept.employees?.length || 0 }})
                </span>
                <button class="btn-box-action" *ngIf="isAdmin()" (click)="openAddEmployeeModal(dept.id)">
                  <i class="fa-solid fa-plus"></i> موظف
                </button>
              </div>

              <div class="chips-flex">
                <div class="emp-chip" *ngFor="let emp of dept.employees">
                  <span class="emp-initial">{{ emp.name ? emp.name.charAt(0) : 'M' }}</span>
                  <span class="emp-name">{{ emp.name }}</span>
                </div>
                <div class="empty-chips-note" *ngIf="!dept.employees || dept.employees.length === 0">
                  لا يوجد موظفون مضافون بهذا القسم بعد
                </div>
              </div>
            </div>

            <!-- Subcategories Box -->
            <div class="section-box subcategories-box">
              <div class="section-box-header">
                <span class="section-title">
                  <i class="fa-solid fa-layer-group"></i> التصنيفات الفرعية ({{ dept.sub_categories?.length || 0 }})
                </span>
                <button class="btn-box-action" *ngIf="isManagerOrAdmin()" (click)="openSubCategoryModal(dept)">
                  <i class="fa-solid fa-plus"></i> تصنيف
                </button>
              </div>

              <div class="chips-flex">
                <div class="sub-chip-wrapper" *ngFor="let sub of dept.sub_categories">
                  <span class="sub-chip">
                    <i class="fa-solid fa-tag"></i> {{ sub.name_ar || sub.name_en }}
                    <span class="sub-chip-actions" *ngIf="isManagerOrAdmin()">
                      <button type="button" class="sub-action-btn edit" (click)="openEditSubCategoryModal(sub, dept)" title="تعديل التصنيف الفرعي">
                        <i class="fa-solid fa-pen"></i>
                      </button>
                      <button *ngIf="isSuperAdmin()" type="button" class="sub-action-btn delete" (click)="confirmDeleteSubCategory(sub, dept)" title="حذف التصنيف الفرعي">
                        <i class="fa-solid fa-xmark"></i>
                      </button>
                    </span>
                  </span>
                </div>
                <div class="empty-chips-note" *ngIf="!dept.sub_categories || dept.sub_categories.length === 0">
                  لا توجد تصنيفات فرعية مضافة بعد
                </div>
              </div>
            </div>

            <!-- Card Actions Row -->
            <div class="card-footer-actions" *ngIf="isAdmin()">
              <button class="btn-action edit" (click)="openEditModal(dept)">
                <i class="fa-solid fa-pen-to-square"></i> تعديل القسم
              </button>
              <button *ngIf="isSuperAdmin()" class="btn-action delete" (click)="confirmDeleteDepartment(dept)" title="حذف القسم">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- PrimeNG Dialog: Add / Edit Department -->
      <p-dialog [(visible)]="showAddModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeAddModal()" [header]="editingDeptId ? 'تعديل بيانات القسم' : 'إنشاء قسم جديد'" [style]="{ width: '92vw', maxWidth: '540px' }">
        <form [formGroup]="deptForm" (ngSubmit)="saveDepartment()">
          <div style="padding:10px 0; display:flex; flex-direction:column; gap:16px;">
            <div class="form-group">
              <label><i class="fa-solid fa-folder" style="color:var(--violet-light); margin-left:4px;"></i> اسم القسم <span class="required">*</span></label>
              <input type="text" pInputText formControlName="name" placeholder="مثال: قسم إنتاج الفيديو والصوت" />
            </div>

            <div class="form-group">
              <label><i class="fa-solid fa-user-shield" style="color:var(--violet-light); margin-left:4px;"></i> مسؤول القسم / المدير</label>
              <app-prime-picker-select
                formControlName="manager_id"
                [items]="employees"
                optionLabel="name"
                optionValue="id"
                placeholder="اختر مسؤول القسم..."
                addNewLabel="+ إضافة موظف جديد لتعيينه كمدير"
                (addNew)="openAddEmployeeModal()"
              ></app-prime-picker-select>
              <small style="color:var(--text-2); font-size:0.74rem; margin-top:3px; display:block;">اختيار مدير القسم يمنحه صلاحية متابعة جميع صفقات ومهام هذا القسم تلقائياً.</small>
            </div>

            <!-- Partnerships Toggle Switch Card -->
            <div class="partner-toggle-card" (click)="togglePartnerCheckbox()" [class.active]="deptForm.value.has_partner">
              <div class="partner-toggle-info">
                <i class="fa-solid fa-handshake"></i>
                <div class="partner-toggle-text">
                  <span class="partner-toggle-title">شريك خارجي (شراكة قسم / مشروع مشترك)</span>
                  <span class="partner-toggle-sub">تفعيل اقتسام الأرباح ونسب الشراكة مع طرف خارجي لهذا القسم</span>
                </div>
              </div>
              <label class="custom-switch" (click)="$event.stopPropagation()">
                <input type="checkbox" formControlName="has_partner" (change)="togglePartnerFields()" />
                <span class="switch-slider"></span>
              </label>
            </div>

            <div *ngIf="deptForm.value.has_partner" class="partner-fields-box" style="background:rgba(217,119,6,0.06); padding:16px; border-radius: 8px; border:1px dashed rgba(217,119,6,0.35); display:flex; flex-direction:column; gap:12px;">
              <div class="form-group">
                <label>اسم الشريك الخارجي</label>
                <input type="text" pInputText formControlName="partner_name" placeholder="مثال: شركة بروتيك للإنتاج" />
              </div>
              <div class="form-group">
                <label>نسبة أرباح الشركة (%)</label>
                <input type="number" pInputText formControlName="partner_percentage" placeholder="50" />
                <small style="color:var(--text-2);">تُقسم أرباح هذا القسم بناءً على هذه النسبة.</small>
              </div>
            </div>

            <div class="form-group">
              <label><i class="fa-solid fa-align-right" style="color:var(--violet-light); margin-left:4px;"></i> الوصف والمهام</label>
              <textarea pTextarea formControlName="description" rows="3" placeholder="وصف مهام وتخصص هذا القسم..."></textarea>
            </div>
          </div>

          <!-- Dialog Footer Actions -->
          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closeAddModal()">إلغاء</button>
            <button type="submit" class="btn-dialog-submit" [disabled]="deptForm.invalid || loading">
              {{ loading ? 'جاري الحفظ...' : (editingDeptId ? 'حفظ التعديلات' : 'حفظ القسم') }}
            </button>
          </div>
        </form>
      </p-dialog>

      <!-- PrimeNG Dialog: Add Employee / Assign to Dept -->
      <p-dialog [(visible)]="showEmployeeModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeEmployeeModal()" header="إضافة أو إسناد موظف للقسم" [style]="{ width: '92vw', maxWidth: '560px' }">
        <!-- Mode Switcher Tabs -->
        <div style="display:flex; gap:8px; margin-bottom:16px; background:rgba(255,255,255,0.04); padding:4px; border-radius:8px; border:1px solid var(--border);">
          <button type="button" (click)="employeeAddMode = 'existing'" style="flex:1; padding:9px 12px; border-radius:6px; border:none; cursor:pointer; font-weight:700; font-size:0.85rem; transition:all 0.2s;" [style.background]="employeeAddMode === 'existing' ? 'var(--violet)' : 'transparent'" [style.color]="employeeAddMode === 'existing' ? '#fff' : 'var(--text-2)'">
            <i class="fa-solid fa-user-check"></i> اختيار موظف مسجل بالنظام
          </button>
          <button type="button" (click)="employeeAddMode = 'new'" style="flex:1; padding:9px 12px; border-radius:6px; border:none; cursor:pointer; font-weight:700; font-size:0.85rem; transition:all 0.2s;" [style.background]="employeeAddMode === 'new' ? 'var(--violet)' : 'transparent'" [style.color]="employeeAddMode === 'new' ? '#fff' : 'var(--text-2)'">
            <i class="fa-solid fa-user-plus"></i> إنشاء موظف جديد
          </button>
        </div>

        <!-- MODE 1: Assign Existing Employee -->
        <div *ngIf="employeeAddMode === 'existing'" style="padding:10px 0; display:flex; flex-direction:column; gap:16px;">
          <div class="form-group">
            <label>الموظف المراد إسناده للقسم <span class="required">*</span></label>
            <app-prime-picker-select
              [(ngModel)]="selectedExistingEmployeeId"
              [items]="employees"
              optionLabel="name"
              optionValue="id"
              placeholder="ابحث عن الموظف بالاسم أو البريد..."
            ></app-prime-picker-select>
            <small style="color:var(--text-2); font-size:0.75rem; margin-top:4px;">ابحث واختر الموظف لإسناده مباشرة إلى هذا القسم.</small>
          </div>

          <div class="form-group" *ngIf="!targetDeptId">
            <label>القسم المسند إليه الموظف <span class="required">*</span></label>
            <app-prime-picker-select
              [(ngModel)]="targetDeptId"
              [items]="departments"
              optionLabel="name"
              optionValue="id"
              placeholder="اختر القسم..."
            ></app-prime-picker-select>
          </div>

          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closeEmployeeModal()">إلغاء</button>
            <button type="button" class="btn-dialog-submit" [disabled]="!selectedExistingEmployeeId || !targetDeptId || loading" (click)="assignExistingEmployee()">
              {{ loading ? 'جاري الإسناد...' : 'إسناد الموظف للقسم' }}
            </button>
          </div>
        </div>

        <!-- MODE 2: Create New Employee -->
        <form *ngIf="employeeAddMode === 'new'" [formGroup]="empForm" (ngSubmit)="saveEmployee()">
          <div style="padding:10px 0; display:flex; flex-direction:column; gap:14px;">
            <div class="form-group">
              <label>اسم الموظف الكامل <span class="required">*</span></label>
              <input type="text" pInputText formControlName="name" placeholder="مثال: أحمد مصطفى" />
            </div>
            <div class="form-group">
              <label>البريد الإلكتروني <span class="required">*</span></label>
              <input type="email" pInputText formControlName="email" placeholder="example@mediaglow.com" />
            </div>
            <div class="form-group">
              <label>كلمة المرور <span class="required">*</span></label>
              <input type="password" pInputText formControlName="password" placeholder="••••••••" />
            </div>
            <div class="form-group">
              <label>الدور والصلاحيات <span class="required">*</span></label>
              <app-prime-picker-select
                formControlName="role"
                [items]="rolesList"
                optionLabel="label"
                optionValue="id"
                placeholder="اختر الدور والصلاحيات..."
              ></app-prime-picker-select>
            </div>
            <div class="form-group">
              <label>القسم المسند إليه الموظف</label>
              <app-prime-picker-select
                formControlName="department_id"
                [items]="departments"
                optionLabel="name"
                optionValue="id"
                placeholder="اختر القسم..."
              ></app-prime-picker-select>
            </div>

            <div class="form-grid-2col">
              <div class="form-group">
                <label>نظام الراتب/الاستحقاق</label>
                <app-prime-picker-select
                  formControlName="payment_type"
                  [items]="paymentTypesList"
                  optionLabel="label"
                  optionValue="id"
                  placeholder="اختر نظام الراتب..."
                ></app-prime-picker-select>
              </div>
              <div class="form-group">
                <label>الراتب الأساسي ($)</label>
                <input type="number" pInputText formControlName="base_salary" placeholder="0" />
              </div>
            </div>
          </div>

          <!-- Dialog Footer Actions -->
          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closeEmployeeModal()">إلغاء</button>
            <button type="submit" class="btn-dialog-submit" [disabled]="empForm.invalid || loading">
              {{ loading ? 'جاري الإضافة...' : 'إنشاء وإضافة الموظف' }}
            </button>
          </div>
        </form>
      </p-dialog>

      <!-- PrimeNG Dialog: Add Sub-category -->
      <p-dialog [(visible)]="showSubModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeSubModal()" [header]="'إضافة تصنيف فرعي إلى: ' + (selectedDept?.name || '')" [style]="{ width: '92vw', maxWidth: '480px' }">
        <form [formGroup]="subForm" (ngSubmit)="saveSubCategory()">
          <div style="padding:10px 0; display:flex; flex-direction:column; gap:14px;">
            <div class="form-group">
              <label>اسم التصنيف الفرعي (بالعربي) <span class="required">*</span></label>
              <input type="text" pInputText formControlName="name_ar" placeholder="مثال: فيديو ريلز / Reels" />
            </div>
            <div class="form-group">
              <label>اسم التصنيف الفرعي (بالإنجليزي)</label>
              <input type="text" pInputText formControlName="name_en" placeholder="Reels Video" />
            </div>
          </div>

          <!-- Dialog Footer Actions -->
          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closeSubModal()">إلغاء</button>
            <button type="submit" class="btn-dialog-submit" [disabled]="subForm.invalid || loading">
              {{ loading ? 'جاري الإضافة...' : 'حفظ وإضافة التصنيف' }}
            </button>
          </div>
        </form>
      </p-dialog>

      <!-- PrimeNG Dialog: Edit SubCategory -->
      <p-dialog [(visible)]="showSubEditModal" [modal]="true" [dismissableMask]="true" [appendTo]="'body'" (onHide)="closeSubEditModal()" header="تعديل التصنيف الفرعي" [style]="{ width: '92vw', maxWidth: '460px' }">
        <form [formGroup]="subForm" (ngSubmit)="saveSubCategoryEdit()">
          <div style="padding:10px 0; display:flex; flex-direction:column; gap:14px;">
            <div class="form-group">
              <label>اسم التصنيف الفرعي (بالعربي) <span class="required">*</span></label>
              <input type="text" pInputText formControlName="name_ar" placeholder="مثال: تصاميم سوشيال ميديا..." />
            </div>
            <div class="form-group">
              <label>اسم التصنيف الفرعي (بالإنجليزي)</label>
              <input type="text" pInputText formControlName="name_en" placeholder="Sub-category name..." />
            </div>
          </div>
          <div class="dialog-footer-actions">
            <button type="button" class="btn-dialog-cancel" (click)="closeSubEditModal()">إلغاء</button>
            <button type="submit" class="btn-dialog-submit" [disabled]="subForm.invalid || loading">
              {{ loading ? 'جاري الحفظ...' : 'حفظ التعديلات' }}
            </button>
          </div>
        </form>
      </p-dialog>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Inter','Cairo',sans-serif; }
    .crm-module-container { padding: 32px; min-height: 100vh; background: var(--bg); background-image: var(--bg-gradient); background-attachment: fixed; }

    /* Header */
    .module-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; gap: 16px; flex-wrap: wrap; }
    .header-title-wrapper { display: flex; align-items: center; gap: 14px; }
    .header-icon-box { width: 48px; height: 48px; border-radius: 8px; background: linear-gradient(135deg, #2caaa0, #8b5cf6); color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; box-shadow: 0 8px 20px rgba(44, 170, 160, 0.3); flex-shrink: 0; }
    .module-header h2 { font-size: 1.45rem; font-weight: 800; color: var(--text); margin: 0; letter-spacing: -0.3px; }
    .subtitle { color: var(--text-2); font-size: 0.86rem; margin-top: 3px; }
    .header-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .btn-glass-purple { background: rgba(44, 170, 160, 0.1); border: 1px solid rgba(44, 170, 160, 0.25); color: var(--text); padding: 10px 18px; border-radius: 8px; font-weight: 700; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.25s ease; font-family: inherit; }
    .btn-glass-purple:hover { background: rgba(44, 170, 160, 0.2); border-color: rgba(44, 170, 160, 0.4); transform: translateY(-1px); }

    .btn-primary-gradient { background: linear-gradient(135deg, #2caaa0 0%, #1a756e 100%); border: none; color: #ffffff; padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 4px 16px rgba(44, 170, 160, 0.35); transition: all 0.25s ease; font-family: inherit; }
    .btn-primary-gradient:hover { box-shadow: 0 8px 24px rgba(44, 170, 160, 0.5); transform: translateY(-2px); }

    /* Grid */
    .depts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 22px; }

    /* Card */
    .dept-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; position: relative; overflow: hidden; display: flex; flex-direction: column; box-shadow: var(--shadow-sm); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
    .dept-card:hover { border-color: var(--border-v); box-shadow: var(--shadow-lg); transform: translateY(-3px); }

    .card-accent-bar { height: 4px; width: 100%; }
    .accent-0 { background: linear-gradient(90deg, #2caaa0, #8b5cf6); }
    .accent-1 { background: linear-gradient(90deg, #06b6d4, #3b82f6); }
    .accent-2 { background: linear-gradient(90deg, #ec4899, #f43f5e); }
    .accent-3 { background: linear-gradient(90deg, #10b981, #06b6d4); }

    .card-body { padding: 22px; display: flex; flex-direction: column; gap: 16px; flex: 1; }

    /* Header Row */
    .dept-header-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .dept-title-box { display: flex; align-items: center; gap: 10px; }
    .dept-icon-badge { width: 36px; height: 36px; border-radius: 8px; background: rgba(44, 170, 160, 0.1); color: var(--violet-light); display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; }
    .dept-header-row h3 { color: var(--text); font-size: 1.15rem; font-weight: 800; margin: 0; line-height: 1.3; }
    .partner-pill { font-size: 0.7rem; background: rgba(245, 158, 11, 0.12); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); padding: 4px 10px; border-radius: 8px; font-weight: 700; white-space: nowrap; }

    .dept-desc { color: var(--text-2); font-size: 0.85rem; line-height: 1.55; margin: 0; }

    /* Manager Widget */
    .manager-widget { background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border); padding: 10px 14px; border-radius: 8px; display: flex; align-items: center; gap: 12px; transition: background 0.2s; }
    .manager-widget.assigned { background: rgba(44, 170, 160, 0.05); border-color: rgba(44, 170, 160, 0.18); }

    .mgr-avatar { width: 34px; height: 34px; border-radius: 8px; background: rgba(44, 170, 160, 0.12); color: var(--violet-light); display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0; }
    .mgr-details { display: flex; flex-direction: column; flex: 1; }
    .mgr-label { font-size: 0.7rem; color: var(--text-3); font-weight: 600; }
    .mgr-name { font-size: 0.88rem; font-weight: 800; color: var(--text); }
    .mgr-empty { font-size: 0.8rem; color: var(--text-3); font-style: italic; cursor: pointer; }
    .mgr-empty:hover { color: var(--violet-light); text-decoration: underline; }

    .btn-mgr-edit { background: transparent; border: none; color: var(--text-3); cursor: pointer; padding: 6px; border-radius: 6px; transition: all 0.2s; }
    .btn-mgr-edit:hover { color: var(--violet-light); background: rgba(44, 170, 160, 0.1); }

    /* Section Box */
    .section-box { background: rgba(0, 0, 0, 0.15); border: 1px solid var(--border); border-radius: 8px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
    .section-box-header { display: flex; justify-content: space-between; align-items: center; }
    .section-title { font-size: 0.78rem; font-weight: 700; color: var(--text); display: flex; align-items: center; gap: 6px; }

    .btn-box-action { background: rgba(44, 170, 160, 0.1); border: 1px solid rgba(44, 170, 160, 0.2); color: var(--violet-light); padding: 3px 10px; border-radius: 8px; font-size: 0.72rem; font-weight: 700; cursor: pointer; transition: all 0.2s; font-family: inherit; }
    .btn-box-action:hover { background: rgba(44, 170, 160, 0.2); color: #ffffff; }

    .chips-flex { display: flex; gap: 6px; flex-wrap: wrap; }
    .emp-chip { background: rgba(44, 170, 160, 0.1); border: 1px solid rgba(44, 170, 160, 0.2); padding: 4px 10px; border-radius: 8px; display: flex; align-items: center; gap: 6px; }
    .emp-initial { width: 18px; height: 18px; border-radius: 50%; background: var(--violet); color: #ffffff; font-size: 0.65rem; font-weight: 800; display: flex; align-items: center; justify-content: center; }
    .emp-name { font-size: 0.76rem; font-weight: 600; color: var(--text); }

    .sub-chip-wrapper { display: inline-flex; }
    .sub-chip { 
      background: rgba(44, 170, 160, 0.08); 
      border: 1px solid rgba(44, 170, 160, 0.2); 
      padding: 5px 12px; 
      border-radius: 8px; 
      font-size: 0.78rem; 
      color: var(--text); 
      font-weight: 700; 
      display: inline-flex; 
      align-items: center; 
      gap: 6px; 
      transition: all 0.2s ease;
    }
    .sub-chip:hover {
      background: rgba(44, 170, 160, 0.18);
      border-color: rgba(44, 170, 160, 0.45);
      color: #ffffff;
    }
    .sub-chip-actions {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-right: 4px;
      padding-right: 6px;
      border-right: 1px solid rgba(255, 255, 255, 0.2);
    }
    .sub-action-btn {
      background: transparent;
      border: none;
      color: var(--text-2);
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 0.72rem;
      transition: all 0.2s ease;
    }
    .sub-action-btn.edit:hover {
      background: rgba(44, 170, 160, 0.35);
      color: #5eead4;
    }
    .sub-action-btn.delete:hover {
      background: rgba(244, 63, 94, 0.35);
      color: #fda4af;
    }
    .empty-chips-note { color: var(--text-3); font-size: 0.76rem; font-style: italic; }

    /* Footer Actions */
    .card-footer-actions { display: flex; gap: 10px; margin-top: 4px; padding-top: 14px; border-top: 1px solid var(--border); }
    .btn-action { padding: 9px 14px; border-radius: 8px; font-size: 0.82rem; font-weight: 700; cursor: pointer; border: 1px solid transparent; display: inline-flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s; font-family: inherit; }
    .btn-action.edit { flex: 1; background: rgba(44, 170, 160, 0.1); color: var(--violet-light); border-color: rgba(44, 170, 160, 0.25); }
    .btn-action.edit:hover { background: var(--violet); color: #ffffff; border-color: var(--violet); }
    .btn-action.delete { background: rgba(244, 63, 94, 0.1); color: #fda4af; border-color: rgba(244, 63, 94, 0.25); padding: 9px 12px; }
    .btn-action.delete:hover { background: var(--rose); color: #ffffff; border-color: var(--rose); }

    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 0.68rem; font-weight: 700; color: var(--text-2); text-transform: uppercase; letter-spacing: 1px; }
    .form-group input, .form-group textarea, .custom-select-input { width: 100%; padding: 10px 13px; background: var(--bg-input); border: 1px solid var(--border); border-radius: var(--r); color: var(--text); outline: none; font-family: inherit; font-size: 0.88rem; transition: all 0.2s; }
    .custom-select-input option { background: #121224; color: var(--text); }
    .required { color: var(--rose-light); }

    .partner-toggle-card {
      background: rgba(44, 170, 160, 0.04);
      border: 1px solid rgba(44, 170, 160, 0.2);
      border-radius: 8px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      cursor: pointer;
      transition: all 0.25s ease;
    }
    .partner-toggle-card:hover {
      background: rgba(44, 170, 160, 0.08);
      border-color: rgba(44, 170, 160, 0.35);
    }
    .partner-toggle-card.active {
      background: rgba(217, 119, 6, 0.08);
      border-color: rgba(217, 119, 6, 0.4);
    }
    .partner-toggle-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .partner-toggle-info i {
      font-size: 1.2rem;
      color: var(--violet-light, #5eead4);
    }
    .partner-toggle-card.active .partner-toggle-info i {
      color: #f59e0b;
    }
    .partner-toggle-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .partner-toggle-title {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text);
    }
    .partner-toggle-sub {
      font-size: 0.74rem;
      color: var(--text-2);
    }

    /* Custom Switch Slider */
    .custom-switch {
      position: relative;
      display: inline-block;
      width: 44px;
      height: 24px;
      flex-shrink: 0;
    }
    .custom-switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }
    .switch-slider {
      position: absolute;
      cursor: pointer;
      top: 0; left: 0; right: 0; bottom: 0;
      background-color: rgba(255, 255, 255, 0.15);
      transition: .3s;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    .switch-slider:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 2px;
      bottom: 2px;
      background-color: white;
      transition: .3s;
      border-radius: 50%;
    }
    .custom-switch input:checked + .switch-slider {
      background-color: #2caaa0;
      border-color: #2caaa0;
    }
    .custom-switch input:checked + .switch-slider:before {
      transform: translateX(20px);
    }

    :host-context(body.light-theme) .partner-toggle-card {
      background: #f8fafc !important;
      border-color: #cbd5e1 !important;
    }
    :host-context(body.light-theme) .partner-toggle-card.active {
      background: #fffbeb !important;
      border-color: #fde68a !important;
    }
    :host-context(body.light-theme) .partner-toggle-title {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .partner-toggle-sub {
      color: #64748b !important;
    }
    :host-context(body.light-theme) .switch-slider {
      background-color: #cbd5e1;
      border-color: #94a3b8;
    }
    :host-context(body.light-theme) .form-group input,
    :host-context(body.light-theme) .form-group textarea,
    :host-context(body.light-theme) .custom-select-input {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .section-box {
      background: #f8fafc !important;
      border-color: #e2e8f0 !important;
    }
    :host-context(body.light-theme) .manager-widget {
      background: #f8fafc !important;
      border-color: #e2e8f0 !important;
    }

    .form-grid-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

    /* Dialog Footer Actions */
    .dialog-footer-actions { display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border); }
    .btn-dialog-cancel { background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: var(--text-2); padding: 9px 18px; border-radius: 8px; font-weight: 700; font-size: 0.86rem; cursor: pointer; transition: all 0.2s; font-family: inherit; }
    .btn-dialog-cancel:hover { background: rgba(255, 255, 255, 0.1); color: var(--text); }
    .btn-dialog-submit { background: linear-gradient(135deg, #2caaa0 0%, #1a756e 100%); border: none; color: #ffffff; padding: 9px 22px; border-radius: 8px; font-weight: 700; font-size: 0.86rem; cursor: pointer; box-shadow: 0 4px 14px rgba(44, 170, 160, 0.35); transition: all 0.2s; font-family: inherit; }
    .btn-dialog-submit:hover:not(:disabled) { box-shadow: 0 6px 20px rgba(44, 170, 160, 0.5); transform: translateY(-1px); }
    .btn-dialog-submit:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

    /* ═══════════════════════════════════════════════════════════════════
       RESPONSIVE BREAKPOINTS (Mobile, Tablet, Desktop)
       ═══════════════════════════════════════════════════════════════════ */
    @media (max-width: 768px) {
      .crm-module-container { padding: 18px 14px !important; }
      .module-header { flex-direction: column; align-items: stretch; gap: 14px; margin-bottom: 20px; }
      .header-actions { width: 100%; display: flex; flex-direction: column; gap: 8px; }
      .btn-glass-purple, .btn-primary-gradient { width: 100%; justify-content: center; padding: 12px 16px; }
      .depts-grid { grid-template-columns: 1fr; gap: 16px; }
      .card-body { padding: 16px; gap: 14px; }
      .dept-header-row { flex-direction: column; align-items: flex-start; gap: 8px; }
      .partner-pill { align-self: flex-start; }
      .form-grid-2col { grid-template-columns: 1fr !important; }
    }

    @media (max-width: 480px) {
      .header-icon-box { width: 40px; height: 40px; font-size: 1.1rem; }
      .module-header h2 { font-size: 1.2rem; }
      .subtitle { font-size: 0.78rem; }
      .card-footer-actions { flex-direction: column; }
      .btn-action.delete { width: 100%; }
      .dialog-footer-actions { flex-direction: column-reverse; gap: 8px; }
      .btn-dialog-cancel, .btn-dialog-submit { width: 100%; text-align: center; }
    }

    /* ═══════════════════════════════════════════════════════════════════
       LIGHT THEME OVERRIDES (Pristine, High Contrast, Modern)
       ═══════════════════════════════════════════════════════════════════ */
    :host-context(body.light-theme) .crm-module-container { background: #f8fafc !important; }
    :host-context(body.light-theme) .header-icon-box { background: linear-gradient(135deg, #1a756e, #7c3aed) !important; color: #ffffff !important; }
    :host-context(body.light-theme) .btn-glass-purple { background: #ffffff !important; border-color: #cbd5e1 !important; color: #1e293b !important; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05); }
    :host-context(body.light-theme) .btn-glass-purple:hover { background: #f1f5f9 !important; border-color: #2caaa0 !important; color: #1a756e !important; }

    :host-context(body.light-theme) .dept-card { background: #ffffff !important; border-color: #e2e8f0 !important; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04) !important; }
    :host-context(body.light-theme) .dept-card:hover { border-color: #5eead4 !important; box-shadow: 0 12px 32px rgba(44, 170, 160, 0.12) !important; }
    :host-context(body.light-theme) .dept-icon-badge { background: #f0fdfa !important; color: #1a756e !important; }
    :host-context(body.light-theme) .partner-pill { background: #fffbeb !important; color: #b45309 !important; border-color: #fde68a !important; }

    :host-context(body.light-theme) .manager-widget { background: #f8fafc !important; border-color: #e2e8f0 !important; }
    :host-context(body.light-theme) .manager-widget.assigned { background: #f0fdfa !important; border-color: #99f6e4 !important; }
    :host-context(body.light-theme) .mgr-avatar { background: #ccfbf1 !important; color: #15655e !important; }
    :host-context(body.light-theme) .mgr-label { color: #64748b !important; }
    :host-context(body.light-theme) .mgr-name { color: #0f172a !important; }
    :host-context(body.light-theme) .mgr-empty { color: #64748b !important; }

    :host-context(body.light-theme) .section-box { background: #f8fafc !important; border-color: #e2e8f0 !important; }
    :host-context(body.light-theme) .section-title { color: #1e293b !important; }
    :host-context(body.light-theme) .btn-box-action { background: #ffffff !important; border-color: #99f6e4 !important; color: #1a756e !important; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05); }
    :host-context(body.light-theme) .btn-box-action:hover { background: #1a756e !important; color: #ffffff !important; }

    :host-context(body.light-theme) .emp-chip { background: #ffffff !important; border-color: #cbd5e1 !important; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); }
    :host-context(body.light-theme) .emp-name { color: #1e293b !important; }
    :host-context(body.light-theme) .sub-chip { background: #ffffff !important; border-color: #cbd5e1 !important; color: #334155 !important; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); }
    :host-context(body.light-theme) .empty-chips-note { color: #64748b !important; }

    :host-context(body.light-theme) .btn-action.edit { background: #f0fdfa !important; color: #15655e !important; border-color: #99f6e4 !important; }
    :host-context(body.light-theme) .btn-action.edit:hover { background: #1a756e !important; color: #ffffff !important; }

    :host-context(body.light-theme) .btn-action.delete { background: #fff1f2 !important; color: #e11d48 !important; border-color: #fecdd3 !important; }
    :host-context(body.light-theme) .btn-action.delete:hover { background: #e11d48 !important; color: #ffffff !important; }

    :host-context(body.light-theme) .dialog-footer-actions { border-top-color: #e2e8f0 !important; }
    :host-context(body.light-theme) .btn-dialog-cancel { background: #f1f5f9 !important; border-color: #cbd5e1 !important; color: #334155 !important; }
    :host-context(body.light-theme) .btn-dialog-cancel:hover { background: #e2e8f0 !important; color: #0f172a !important; }
    :host-context(body.light-theme) .btn-dialog-submit { background: linear-gradient(135deg, #1a756e 0%, #15655e 100%) !important; color: #ffffff !important; }
  `]
})
export class DepartmentsSectionsComponent implements OnInit {
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);

  departments: any[] = [];
  employees: any[] = [];

  rolesList = [
    { id: 'employee', label: 'موظف (Employee)' },
    { id: 'department_manager', label: 'مدير قسم (Department Manager)' },
    { id: 'admin', label: 'مدير نظام (Admin)' }
  ];

  paymentTypesList = [
    { id: 'salary_based', label: 'راتب ثابت' },
    { id: 'task_based', label: 'بالمهام / القطعة' },
    { id: 'percentage_based', label: 'نسبة مئوية' },
    { id: 'hybrid', label: 'هجين (راتب + عمولة)' }
  ];

  showAddModal = false;
  showSubModal = false;
  showSubEditModal = false;
  showEmployeeModal = false;
  editingDeptId: number | null = null;
  editingSubCategory: any = null;
  selectedDept: any = null;
  pageLoading = true;
  loading = false;

  employeeAddMode: 'existing' | 'new' = 'existing';
  selectedExistingEmployeeId: number | null = null;
  targetDeptId: number | null = null;

  deptForm!: FormGroup;
  subForm!: FormGroup;
  empForm!: FormGroup;

  currentUser: any = null;

  ngOnInit(): void {
    try {
      const uStr = localStorage.getItem('mediaglow_user') || sessionStorage.getItem('mediaglow_user');
      if (uStr) this.currentUser = JSON.parse(uStr);
    } catch(e){}
    this.initForms();
    this.loadData();
  }

  isSuperAdmin(): boolean {
    return (this.currentUser?.role || '').toLowerCase() === 'super_admin';
  }

  isAdmin(): boolean {
    return ['super_admin', 'admin'].includes((this.currentUser?.role || '').toLowerCase());
  }

  isEmployee(): boolean { return this.currentUser?.role === 'employee'; }
  isDepartmentManager(): boolean { return this.currentUser?.role === 'department_manager'; }
  isManagerOrAdmin(): boolean {
    if (!this.currentUser) return true;
    return ['super_admin', 'admin', 'department_manager'].includes(this.currentUser.role);
  }

  getDepartmentIcon(name: string): string {
    if (!name) return 'fa-folder';
    const n = name.toLowerCase();
    if (n.includes('video') || n.includes('photo') || n.includes('تصوير') || n.includes('فيديو')) return 'fa-camera-retro';
    if (n.includes('design') || n.includes('graphic') || n.includes('تصميم')) return 'fa-palette';
    if (n.includes('dev') || n.includes('code') || n.includes('برمجة') || n.includes('تطوير')) return 'fa-code';
    if (n.includes('market') || n.includes('تسويق') || n.includes('سوشيال')) return 'fa-bullhorn';
    if (n.includes('finance') || n.includes('مالية') || n.includes('حسابات')) return 'fa-coins';
    return 'fa-sitemap';
  }

  initForms(): void {
    this.deptForm = this.fb.group({
      name: ['', Validators.required],
      manager_id: [null],
      has_partner: [false],
      partner_name: [''],
      partner_percentage: [50],
      description: ['']
    });

    this.subForm = this.fb.group({
      name_ar: ['', Validators.required],
      name_en: ['']
    });

    this.empForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['12345678', [Validators.required, Validators.minLength(6)]],
      role: ['employee', Validators.required],
      department_id: [null],
      payment_type: ['salary_based'],
      base_salary: [0],
      commission_rate: [0]
    });
  }

  loadData(): void {
    this.pageLoading = true;
    this.apiService.getDepartments().subscribe({
      next: res => {
        this.departments = res || [];
        this.pageLoading = false;
      },
      error: () => {
        this.pageLoading = false;
      }
    });
    this.apiService.getUsers().subscribe(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      this.employees = arr.filter((u: any) => u.role !== 'client' && u.role !== 'Client' && !u.is_hold);
    });
  }

  togglePartnerCheckbox(): void {
    const current = this.deptForm.value.has_partner;
    this.deptForm.patchValue({ has_partner: !current });
    this.togglePartnerFields();
  }

  togglePartnerFields(): void {
    if (!this.deptForm.value.has_partner) {
      this.deptForm.patchValue({ partner_name: '', partner_percentage: 50 });
    }
  }

  closeAddModal(): void {
    this.showAddModal = false;
    this.editingDeptId = null;
    this.deptForm.reset({ has_partner: false, partner_percentage: 50 });
  }

  openAddModal(): void {
    this.closeAddModal();
    this.showAddModal = true;
  }

  openEditModal(dept: any): void {
    this.editingDeptId = dept.id;
    this.deptForm.patchValue({
      name: dept.name,
      manager_id: dept.manager_id || null,
      has_partner: !!dept.has_partner,
      partner_name: dept.partner_name || '',
      partner_percentage: dept.partner_percentage || 50,
      description: dept.description || ''
    });
    this.showAddModal = true;
  }

  confirmDeleteDepartment(dept: any): void {
    if (!this.isSuperAdmin()) {
      this.toastService.error('غير مصرح لك بحذف الأقسام. الحذف مقتصر حصرياً على السوبر أدمن');
      return;
    }

    this.confirmService.confirm({
      title: 'حذف القسم الرئيسي',
      message: `هل أنت تأكد من رغبتك في حذف القسم "${dept.name}"؟ قد يؤثر ذلك على الصفقات والمهام التابعة له.`,
      confirmText: 'نعم، حذف القسم',
      cancelText: 'إلغاء وتراجع',
      type: 'danger',
      icon: 'fa-solid fa-folder-minus',
      accept: () => {
        this.apiService.deleteDepartment(dept.id).subscribe({
          next: () => {
            this.toastService.success(`تم حذف القسم "${dept.name}" بنجاح`);
            this.loadData();
          },
          error: (err) => {
            this.toastService.error(err.error?.message || 'حدث خطأ أثناء حذف القسم.');
          }
        });
      }
    });
  }

  saveDepartment(): void {
    if (this.deptForm.invalid) {
      this.deptForm.markAllAsTouched();
      this.toastService.warning('يرجى كتابة اسم القسم والحقول المطلوبة بشكل صحيح قبل الحفظ');
      return;
    }
    this.loading = true;

    if (this.editingDeptId) {
      this.apiService.updateDepartment(this.editingDeptId, this.deptForm.value).subscribe({
        next: () => {
          this.loading = false;
          this.toastService.success('تم تحديث بيانات القسم بنجاح', 'تمت العملية');
          this.closeAddModal();
          this.loadData();
        },
        error: (err) => {
          this.loading = false;
          this.toastService.error(err.error?.message || 'تعذر تحديث القسم');
        }
      });
    } else {
      this.apiService.createDepartment(this.deptForm.value).subscribe({
        next: () => {
          this.loading = false;
          this.toastService.success('تم إنشاء القسم الجديد بنجاح', 'تمت العملية');
          this.closeAddModal();
          this.loadData();
        },
        error: (err) => {
          this.loading = false;
          this.toastService.error(err.error?.message || 'تعذر إضافة القسم');
        }
      });
    }
  }

  closeEmployeeModal(): void {
    this.showEmployeeModal = false;
    this.selectedExistingEmployeeId = null;
    this.targetDeptId = null;
    this.employeeAddMode = 'existing';
    this.empForm.reset({
      role: 'employee',
      department_id: null,
      payment_type: 'salary_based',
      base_salary: 0,
      commission_rate: 0,
      password: 'password123'
    });
  }

  openAddEmployeeModal(deptId?: number): void {
    this.closeEmployeeModal();
    this.targetDeptId = deptId || null;
    this.employeeAddMode = 'existing';
    this.empForm.patchValue({
      department_id: deptId || null
    });
    this.showEmployeeModal = true;
  }

  assignExistingEmployee(): void {
    if (!this.selectedExistingEmployeeId || !this.targetDeptId) {
      this.toastService.warning('يرجى اختيار الموظف والقسم أولاً');
      return;
    }
    this.loading = true;

    this.apiService.updateUserDepartment(this.selectedExistingEmployeeId, this.targetDeptId).subscribe({
      next: () => {
        this.loading = false;
        this.toastService.success('تم إسناد الموظف إلى القسم بنجاح');
        this.closeEmployeeModal();
        this.loadData();
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'تعذر إسناد الموظف للقسم');
      }
    });
  }

  saveEmployee(): void {
    if (this.empForm.invalid) return;
    this.loading = true;

    this.apiService.createUser(this.empForm.value).subscribe({
      next: () => {
        this.loading = false;
        this.closeEmployeeModal();
        this.loadData();
      },
      error: (err) => {
        this.loading = false;
        alert(err.error?.message || 'حدث خطأ أثناء إضافة الموظف. يرجى التأكد من أن البريد الإلكتروني غير مكرر.');
      }
    });
  }

  closeSubModal(): void {
    this.showSubModal = false;
    this.selectedDept = null;
    this.subForm.reset();
  }

  openSubCategoryModal(dept: any): void {
    this.closeSubModal();
    this.selectedDept = dept;
    this.showSubModal = true;
  }

  saveSubCategory(): void {
    if (this.subForm.invalid || !this.selectedDept) return;
    this.loading = true;

    this.apiService.addSubCategory(this.selectedDept.id, this.subForm.value).subscribe({
      next: () => {
        this.loading = false;
        this.closeSubModal();
        this.loadData();
      },
      error: () => this.loading = false
    });
  }

  closeSubEditModal(): void {
    this.showSubEditModal = false;
    this.editingSubCategory = null;
    this.selectedDept = null;
    this.subForm.reset();
  }

  openEditSubCategoryModal(sub: any, dept: any): void {
    this.closeSubEditModal();
    this.editingSubCategory = sub;
    this.selectedDept = dept;
    this.subForm.patchValue({
      name_ar: sub.name_ar || sub.name_en || '',
      name_en: sub.name_en || ''
    });
    this.showSubEditModal = true;
  }

  saveSubCategoryEdit(): void {
    if (this.subForm.invalid || !this.editingSubCategory) return;
    this.loading = true;

    this.apiService.updateSubCategory(this.editingSubCategory.id, this.subForm.value).subscribe({
      next: () => {
        this.loading = false;
        this.closeSubEditModal();
        this.loadData();
      },
      error: () => this.loading = false
    });
  }

  confirmDeleteSubCategory(sub: any, dept: any): void {
    if (!this.isSuperAdmin()) {
      this.toastService.error('غير مصرح لك بحذف التصنيفات الفرعية. الحذف مقتصر حصرياً على السوبر أدمن');
      return;
    }

    const subName = sub.name_ar || sub.name_en || '';
    this.confirmService.confirm({
      title: 'حذف التصنيف الفرعي',
      message: `هل أنت تأكد من حذف التصنيف الفرعي "${subName}" من هذا القسم؟`,
      confirmText: 'نعم، حذف التصنيف',
      cancelText: 'إلغاء وتراجع',
      type: 'danger',
      icon: 'fa-solid fa-tags',
      accept: () => {
        this.loading = true;
        this.apiService.deleteSubCategory(sub.id).subscribe({
          next: () => {
            this.loading = false;
            this.toastService.success(`تم حذف التصنيف الفرعي "${subName}" بنجاح`);
            this.loadData();
          },
          error: (err) => {
            this.loading = false;
            this.toastService.error(err.error?.message || 'تعذر حذف التصنيف الفرعي');
          }
        });
      }
    });
  }
}
