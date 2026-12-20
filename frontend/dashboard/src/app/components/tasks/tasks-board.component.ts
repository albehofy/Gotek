import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { PrimePickerSelectComponent } from '../shared/prime-picker-select/prime-picker-select.component';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { ToastService } from '../../services/toast.service';
import { ConfirmService } from '../../services/confirm.service';
import { PageSkeletonComponent } from '../shared/page-skeleton/page-skeleton.component';

@Component({
  selector: 'app-tasks-board',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrimePickerSelectComponent,
    DialogModule,
    InputTextModule,
    TextareaModule,
    DropdownModule,
    MultiSelectModule,
    PageSkeletonComponent
  ],
  template: `
    <div class="tb-shell">

      <!-- ── PAGE HEADER ────────────────────────────────────────── -->
      <div class="tb-header" [class.is-client-header]="isClient()">
        <div class="tb-header-left">
          <div class="tb-icon-badge" [class.client-badge-icon]="isClient()">
            <i class="fa-solid" [ngClass]="isClient() ? 'fa-clipboard-check' : 'fa-list-check'"></i>
          </div>
          <div>
            <h2>{{ isClient() ? 'لوحة مخرجات ومهام المشروع' : 'لوحة المهام والتنفيذ' }}</h2>
            <p>{{ isClient() ? 'متابعة مخرجات مشروعك والمهام واعتماد التكتيكات والمخرجات بسهولة' : 'سحب وإسقاط البطاقات بين الأعمدة لتحديث الحالة فوراً' }}</p>
          </div>
        </div>
        <div class="tb-header-right">
          <div class="tb-stats" *ngIf="!isClient()">
            <span class="stat-pill">
              <i class="fa-solid fa-circle-dot" style="color:var(--violet-light)"></i>
              {{ getMainTasksCount() }} الإجمالي
            </span>
            <span class="stat-pill emerald">
              <i class="fa-solid fa-check-circle"></i>
              {{ getTasksForColumn('done').length }} مكتمل
            </span>
          </div>

          <div class="tb-stats client-stats" *ngIf="isClient()">
            <span class="stat-pill client-stat-pill" (click)="clientStatusFilter = 'all'" [class.active]="clientStatusFilter === 'all'">
              <i class="fa-solid fa-layer-group"></i>
              <span>{{ tasks.length }}</span> الإجمالي
            </span>
            <span class="stat-pill client-stat-pill amber-glow" (click)="clientStatusFilter = 'pending'" [class.active]="clientStatusFilter === 'pending'" *ngIf="getClientPendingCount() > 0">
              <i class="fa-solid fa-clock-rotate-left fa-spin-pulse"></i>
              <span>{{ getClientPendingCount() }}</span> بانتظار موافقتك
            </span>
            <span class="stat-pill client-stat-pill emerald" (click)="clientStatusFilter = 'done'" [class.active]="clientStatusFilter === 'done'">
              <i class="fa-solid fa-circle-check"></i>
              <span>{{ getClientApprovedCount() }}</span> مكتمل ومعتمد
            </span>
            <span class="stat-pill client-stat-pill violet" (click)="clientStatusFilter = 'in_progress'" [class.active]="clientStatusFilter === 'in_progress'">
              <i class="fa-solid fa-spinner"></i>
              <span>{{ getClientInProgressCount() }}</span> قيد التنفيذ
            </span>
          </div>

          <button class="btn-new-task" *ngIf="isAdminOrManager()" (click)="openCreateModal()">
            <i class="fa-solid fa-plus"></i> مهمة جديدة
          </button>
        </div>
      </div>

      <!-- ── TOP TOOLBAR WITH SEARCH & STYLISH SIDE FILTER MODAL TRIGGER ── -->
      <div class="prime-board-toolbar glass-panel">
        
        <!-- Live Search Input -->
        <div class="toolbar-search-box">
          <i class="fa-solid fa-magnifying-glass search-icon"></i>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="ابحث في المهام، الصفقات، أو المسؤولين..."
            class="toolbar-search-input"
          />
          <button type="button" class="btn-clear-search" *ngIf="searchQuery" (click)="searchQuery = ''">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Ticket Type Segmented Controls (All / Main / Partials) -->
        <div class="ticket-type-segmented-control" role="group" aria-label="تصفية نوع التذاكر">
          <button 
            type="button" 
            class="type-tab-btn" 
            [class.active]="taskTypeFilter === 'all'" 
            (click)="setTaskTypeFilter('all')"
            title="عرض جميع التذاكر الأساسية والفرعية (All Tickets)"
          >
            <i class="fa-solid fa-layer-group"></i>
            <span>الكل</span>
            <span class="tab-count">{{ getTotalTasksRawCount() }}</span>
          </button>

          <button 
            type="button" 
            class="type-tab-btn" 
            [class.active]="taskTypeFilter === 'main'" 
            (click)="setTaskTypeFilter('main')"
            title="عرض التذاكر الأساسية فقط (Main Tasks)"
          >
            <i class="fa-solid fa-diagram-project"></i>
            <span>الأساسية</span>
            <span class="tab-count">{{ getMainTasksCount() }}</span>
          </button>

          <button 
            type="button" 
            class="type-tab-btn" 
            [class.active]="taskTypeFilter === 'partials'" 
            (click)="setTaskTypeFilter('partials')"
            title="عرض التذاكر والمهام الفرعية فقط (Partials / Subtasks)"
          >
            <i class="fa-solid fa-code-branch"></i>
            <span>الفرعية (Partials)</span>
            <span class="tab-count">{{ getPartialTasksCount() }}</span>
          </button>
        </div>

        <!-- Filter Modal Trigger & Active Filters Bar -->
        <div class="toolbar-actions-group">
          <button 
            type="button" 
            class="btn-trigger-filters" 
            [class.has-active]="getActiveFiltersCount() > 0"
            (click)="showFilterDrawer = true"
          >
            <i class="fa-solid fa-sliders"></i>
            <span>الفلاتر والتصفية</span>
            <span class="active-badge" *ngIf="getActiveFiltersCount() > 0">{{ getActiveFiltersCount() }}</span>
          </button>

          <!-- Reset Button -->
          <button 
            type="button" 
            class="btn-reset-filters" 
            *ngIf="getActiveFiltersCount() > 0"
            (click)="resetBoardFilters()"
            title="إعادة ضبط جميع الفلاتر"
          >
            <i class="fa-solid fa-rotate-left"></i> إعادة ضبط
          </button>
        </div>
      </div>

      <!-- ── SIDE FILTER MODAL (نافذة الفلاتر الجانبية الشيك) ── -->
      <div class="filter-drawer-overlay" *ngIf="showFilterDrawer" (click)="showFilterDrawer = false">
        <div class="filter-drawer-content glass-panel" (click)="$event.stopPropagation()">
          
          <!-- Drawer Header -->
          <div class="drawer-header">
            <div class="dh-title">
              <i class="fa-solid fa-sliders icon-violet"></i>
              <span>تصفية وفلترة المهام والمخرجات</span>
            </div>
            <button type="button" class="btn-close-drawer" (click)="showFilterDrawer = false">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Drawer Body Filters -->
          <div class="drawer-filters-body">
            
            <!-- Deal Filter -->
            <div class="filter-group-item" *ngIf="dealOptions.length > 1">
              <label class="filter-label"><i class="fa-solid fa-handshake"></i> الصفقة والمشروع</label>
              <p-dropdown
                [options]="dealOptions"
                [(ngModel)]="selectedDealFilter"
                placeholder="اختر الصفقة"
                [filter]="true"
                filterBy="label"
                styleClass="prime-luxury-dropdown"
                appendTo="body"
                [baseZIndex]="999999"
              ></p-dropdown>
            </div>

            <!-- Department Filter -->
            <div class="filter-group-item" *ngIf="departmentOptions.length > 1">
              <label class="filter-label"><i class="fa-solid fa-sitemap"></i> القسم / المركز</label>
              <p-dropdown
                [options]="departmentOptions"
                [(ngModel)]="selectedDepartmentFilter"
                placeholder="اختر القسم"
                [filter]="true"
                filterBy="label"
                styleClass="prime-luxury-dropdown"
                appendTo="body"
                [baseZIndex]="999999"
              ></p-dropdown>
            </div>

            <!-- Assignee Filter (Admin & Managers) -->
            <div class="filter-group-item" *ngIf="isAdminOrManager() && userOptions.length > 1">
              <label class="filter-label"><i class="fa-solid fa-user-gear"></i> عضو الفريق / المسؤول</label>
              <p-dropdown
                [options]="userOptions"
                [(ngModel)]="selectedUserFilter"
                placeholder="اختر المسؤول"
                [filter]="true"
                filterBy="label"
                styleClass="prime-luxury-dropdown"
                appendTo="body"
                [baseZIndex]="999999"
              ></p-dropdown>
            </div>

            <!-- Priority Filter -->
            <div class="filter-group-item">
              <label class="filter-label"><i class="fa-solid fa-fire"></i> درجة الأولوية</label>
              <p-dropdown
                [options]="priorityOptions"
                [(ngModel)]="selectedPriorityFilter"
                placeholder="الأولوية"
                styleClass="prime-luxury-dropdown"
                appendTo="body"
                [baseZIndex]="999999"
              ></p-dropdown>
            </div>

            <!-- Ticket Type Filter (Main / Partials / All) -->
            <div class="filter-group-item">
              <label class="filter-label"><i class="fa-solid fa-cubes-stacked"></i> تصنيف ونوع التذكرة</label>
              <p-dropdown
                [options]="taskTypeOptions"
                [(ngModel)]="taskTypeFilter"
                placeholder="نوع التذكرة (الكل / أساسية / فرعية)"
                styleClass="prime-luxury-dropdown"
                appendTo="body"
                [baseZIndex]="999999"
              ></p-dropdown>
            </div>

          </div>

          <!-- Drawer Footer Actions -->
          <div class="drawer-footer-actions">
            <button type="button" class="btn-apply-filters" (click)="showFilterDrawer = false">
              <i class="fa-solid fa-check"></i> عرض النتائج ({{ getTotalFilteredCount() }})
            </button>
            <button type="button" class="btn-clear-drawer" (click)="resetBoardFilters()">
              <i class="fa-solid fa-rotate-left"></i> إعادة ضبط
            </button>
          </div>

        </div>
      </div>

      <!-- ── BOARD SKELETON LOADER ──────────────── -->
      <app-page-skeleton *ngIf="boardLoading && isClient()" type="cards" [showHeader]="false" [showStats]="false" [showFilters]="false" [showMedia]="false" [count]="6" [columns]="3"></app-page-skeleton>
      <app-page-skeleton *ngIf="boardLoading && !isClient()" type="kanban" [showHeader]="false" [showStats]="false" [showFilters]="false"></app-page-skeleton>

      <!-- ── CLIENT DEDICATED CARDS GRID VIEW (للعميل فقط) ──────────────── -->
      <div class="client-cards-grid-shell" *ngIf="isClient() && !boardLoading">
        <div 
          class="client-card-item" 
          *ngFor="let task of getFilteredClientTasks()"
          [class.card-status-pending]="task.status === 'client_review' || task.status === 'in_review'"
          [class.card-status-done]="task.status === 'done' || task.status === 'approved'"
          [class.card-status-feedback]="task.status === 'client_feedback'"
          (click)="openTaskDetail(task)"
        >
          <!-- Card Top Info & Badges -->
          <div class="client-card-head">
            <div class="client-card-head-top">
              <span class="client-badge badge-approved" *ngIf="task.status === 'done' || task.status === 'approved' || task.status === 'completed'">
                <i class="fa-solid fa-circle-check"></i> مكتمل ومعتمد
              </span>
              <span class="client-badge badge-pending-approval" *ngIf="task.status === 'client_review' || task.status === 'client_feedback'">
                <i class="fa-solid fa-clock-rotate-left fa-spin-pulse"></i> بانتظار موافقتك واعتمادك
              </span>
              <span class="client-badge badge-in-review" *ngIf="task.status === 'in_review'" style="background:rgba(6,182,212,0.15); color:#22d3ee; border:1px solid rgba(6,182,212,0.3); font-weight:700;">
                <i class="fa-solid fa-magnifying-glass"></i> قيد المراجعة الفنية
              </span>
              <span class="client-badge badge-in-progress" *ngIf="!['done', 'approved', 'completed', 'client_review', 'client_feedback', 'in_review'].includes(task.status)">
                <i class="fa-solid fa-rotate fa-spin"></i> قيد التنفيذ
              </span>

              <span class="client-deal-chip" *ngIf="task.deal">
                <i class="fa-solid fa-handshake"></i> {{ task.deal.title }}
              </span>
            </div>

            <h3 class="client-card-title">{{ task.title }}</h3>
          </div>

          <!-- Card Description / Scope -->
          <div class="client-card-body">
            <div class="client-scope-box" *ngIf="task.scope || task.description">
              <i class="fa-solid fa-quote-right scope-icon"></i>
              <p>{{ task.scope || task.description }}</p>
            </div>

            <!-- Subtasks Checklist Section (الخطوات والمهام الفرعية) -->
            <div class="client-subtasks-box" *ngIf="task.subtasks && task.subtasks.length > 0" style="margin-top:10px; background:rgba(44,170,160,0.06); border:1px dashed rgba(44,170,160,0.25); border-radius: 8px; padding:10px 14px;">
              <div style="font-size:0.78rem; font-weight:800; color:var(--violet-light, #5eead4); margin-bottom:6px; display:flex; align-items:center; justify-content:space-between;">
                <span><i class="fa-solid fa-list-check"></i> الخطوات الفرعية ({{ getCompletedSubtasksCount(task) }}/{{ task.subtasks.length }})</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                <div *ngFor="let st of task.subtasks" style="font-size:0.8rem; color:var(--text); display:flex; align-items:center; justify-content:space-between; gap:6px;">
                  <div style="display:flex; align-items:center; gap:6px;">
                    <i class="fa-solid" [class.fa-circle-check]="isSubtaskCompleted(st)" [class.fa-circle]="!isSubtaskCompleted(st)" [style.color]="isSubtaskCompleted(st) ? '#10b981' : '#94a3b8'"></i>
                    <span [style.text-decoration]="isSubtaskCompleted(st) ? 'line-through' : 'none'" [style.opacity]="isSubtaskCompleted(st) ? '0.7' : '1'">{{ st.title }}</span>
                  </div>
                  <span style="font-size:0.68rem; font-weight:800; padding:2px 8px; border-radius:6px;" [style.background]="getSubtaskStatusBg(st.status)" [style.color]="getSubtaskStatusColor(st.status)">
                    {{ getSubtaskStatusLabel(st.status) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Attachments & Deliverables Section -->
            <div class="client-attachments-sec" *ngIf="getTaskAttachmentsForUser(task).length > 0">
              <div class="att-sec-header">
                <i class="fa-solid fa-folder-open"></i>
                <span>المرفقات والمخرجات للاعتماد:</span>
                <span class="att-count-badge">{{ getTaskAttachmentsForUser(task).length }}</span>
              </div>

              <div class="att-thumbs-grid">
                <div 
                  *ngFor="let att of getTaskAttachmentsForUser(task)" 
                  class="att-thumb-card"
                  (click)="isImage(att) ? openLightbox(getFileUrl(att), $event) : openFileUrl(getFileUrl(att), $event)"
                  [title]="att.file_name || 'عرض المرفق'"
                >
                  <ng-container *ngIf="isImage(att)">
                    <img [src]="getFileUrl(att)" alt="المرفق" class="att-img" />
                    <div class="att-zoom-overlay">
                      <i class="fa-solid fa-magnifying-glass-plus"></i>
                    </div>
                  </ng-container>
                  <ng-container *ngIf="!isImage(att)">
                    <div class="att-file-icon" [class.is-pdf]="isPdf(att)">
                      <i [class]="getFileIconClass(att)"></i>
                    </div>
                    <span class="att-file-badge" *ngIf="isPdf(att)">PDF</span>
                    <span class="att-file-name" [title]="att.file_name || 'ملف مرفق'">{{ att.file_name || 'ملف مرفق' }}</span>
                  </ng-container>
                </div>
              </div>
            </div>
          </div>

          <!-- Card Footer Actions -->
          <div class="client-card-footer" (click)="$event.stopPropagation()">
            <!-- If task is in client review / feedback stage -->
            <div class="client-actions-grid" *ngIf="task.status === 'client_review' || task.status === 'client_feedback'">
              <button 
                type="button" 
                class="btn-client-approve" 
                (click)="approveTaskByClient(task, $event)" 
              >
                <i class="fa-solid fa-circle-check"></i> اعتماد المهمة
              </button>
              <button 
                type="button" 
                class="btn-client-revision" 
                (click)="openRevisionModal(task, $event)"
              >
                <i class="fa-solid fa-pen-to-square"></i> طلب تعديلات
              </button>
            </div>

            <!-- If task is in progress / technical review before client review -->
            <div class="client-approved-bar" *ngIf="task.status !== 'client_review' && task.status !== 'client_feedback' && task.status !== 'done' && task.status !== 'approved' && task.status !== 'completed'">
              <div class="approved-status-text" style="color:var(--text-2);">
                <i class="fa-solid fa-clock-rotate-left" style="color:#fbbf24;"></i>
                <span>{{ task.status === 'in_review' ? 'قيد المراجعة الفنية من مدير القسم' : 'قيد التنفيذ والعمليات' }}</span>
              </div>
            </div>

            <!-- If task is already done/approved -->
            <div class="client-approved-bar" *ngIf="task.status === 'done' || task.status === 'approved'">
              <div class="approved-status-text">
                <i class="fa-solid fa-shield-check"></i>
                <span>تم اعتماد هذه المهمة والموافقة عليها</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!tasks || getFilteredClientTasks().length === 0" class="client-empty-state">
          <div class="empty-icon-wrap">
            <i class="fa-solid fa-clipboard-check"></i>
          </div>
          <h3>لا توجد مهام أو مخرجات مطابقة</h3>
          <p>لم يتم العثور على أي مهام حسب البحث أو الفلتر المعتمد حالياً.</p>
        </div>
      </div>

      <!-- ── KANBAN BOARD FOR STAFF / ADMIN ───────────────────────── -->
      <div class="kanban-board" *ngIf="!isClient() && !boardLoading" #kanbanBoard (wheel)="onBoardWheel($event, kanbanBoard)">
        <div
          class="kanban-col"
          *ngFor="let col of columns"
          [attr.data-col]="col.key"
          (dragover)="onDragOver($event, col.key)"
          (dragleave)="onDragLeave($event)"
          (drop)="onDrop($event, col.key)"
          [class.drag-over]="dragOverCol === col.key"
        >
          <!-- Column Header -->
          <div class="col-hd" [style.--col-accent]="col.color">
            <div class="col-hd-left">
              <span class="col-dot" [style.background]="col.color"></span>
              <span class="col-title">{{ col.title }}</span>
            </div>
            <span class="col-count" [style.color]="col.color">
              {{ getTasksForColumn(col.key).length }}
            </span>
          </div>

          <!-- Cards -->
          <div class="col-body">
            <div
              class="tk-card"
              *ngFor="let task of getTasksForColumn(col.key)"
              [draggable]="canReopenCompletedTasks() || !['done', 'completed', 'approved'].includes(task.status)"
              (dragstart)="onDragStart($event, task)"
              (dragend)="onDragEnd()"
              (click)="openTaskDetail(task)"
              [class.dragging]="draggingTask?.id === task.id"
            >
              <!-- Priority ribbon -->
              <div class="priority-ribbon" [class]="'p-' + (task.priority || 'medium')"></div>

              <!-- Top tags -->
              <div class="tk-tags" *ngIf="task.parent_id || task.parent || task.deal || task.sub_category || (task.subtasks?.length > 0)">
                <span class="tag tag-subtask" *ngIf="task.parent_id || task.parent" title="مهمة فرعية / جزئية">
                  <i class="fa-solid fa-code-branch"></i> فرعية{{ task.parent ? ': ' + (task.parent.title | slice:0:15) : '' }}
                </span>
                <span class="tag tag-main-task" *ngIf="!task.parent_id && !task.parent && (task.subtasks?.length > 0)" title="مهمة أساسية تتضمن مهام فرعية">
                  <i class="fa-solid fa-diagram-project"></i> أساسية ({{ task.subtasks.length }})
                </span>
                <span class="tag tag-deal" *ngIf="task.deal">
                  <i class="fa-solid fa-handshake"></i> {{ task.deal.title | slice:0:18 }}{{ task.deal.title?.length > 18 ? '...' : '' }}
                </span>
                <span class="tag tag-cat" *ngIf="task.sub_category">
                  {{ task.sub_category.name_ar }}
                </span>
              </div>

              <!-- Title -->
              <div class="tk-title">{{ task.title }}</div>

              <!-- Scope preview -->
              <div class="tk-scope" *ngIf="task.scope || task.description">{{ task.scope || task.description }}</div>

              <!-- Margin chip (Admins only) -->
              <div class="tk-margin" *ngIf="isAdmin() && task.client_price > 0">
                <span class="m-item"><i class="fa-solid fa-arrow-up-right-dots"></i> {{ task.client_price | number:'1.0-0' }} EGP</span>
                <span class="m-sep">→</span>
                <span class="m-profit">+{{ (task.client_price - task.employee_price) | number:'1.0-0' }} margin</span>
              </div>

              <!-- Subtasks Checklist Box inside Board Card -->
              <div class="tk-subtasks-preview" *ngIf="(task.subtasks || []).length > 0">
                <div class="tsp-head">
                  <span><i class="fa-solid fa-list-check"></i> الخطوات الفرعية ({{ getCompletedSubtasksCount(task) }}/{{ task.subtasks.length }})</span>
                </div>
                <div class="tsp-bar">
                  <div class="tsp-fill" [style.width.%]="getSubtasksProgressPercent(task)"></div>
                </div>
                <div class="tsp-list">
                  <div class="tsp-item" *ngFor="let st of (task.subtasks || []).slice(0, 3)" [class.done]="isSubtaskCompleted(st)" style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                    <div style="display:flex; align-items:center; gap:6px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1;">
                      <i class="fa-solid" [ngClass]="isSubtaskCompleted(st) ? 'fa-square-check text-emerald' : 'fa-square text-muted'"></i>
                      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">{{ st.title }}</span>
                    </div>
                    <span
                      class="tsp-st-badge"
                      style="font-size:0.65rem; font-weight:800; padding:1px 6px; border-radius:4px; flex-shrink:0;"
                      [style.background]="getSubtaskStatusBg(st.status)"
                      [style.color]="getSubtaskStatusColor(st.status)"
                    >
                      {{ getSubtaskStatusLabel(st.status) }}
                    </span>
                  </div>
                  <div class="tsp-more" *ngIf="task.subtasks.length > 3">
                    + {{ task.subtasks.length - 3 }} خطوات فرعية إضافية...
                  </div>
                </div>
              </div>

              <!-- Thumbnails -->
              <div class="tk-thumbs" *ngIf="getImageAttachments(task).length > 0">
                <img
                  *ngFor="let img of getImageAttachments(task).slice(0,3)"
                  [src]="getFileUrl(img)"
                  class="thumb"
                  (click)="expandImage(getFileUrl(img), $event)"
                  (error)="handleImageError($event)"
                  alt="مرفق"
                />
                <span class="thumb-more" *ngIf="getImageAttachments(task).length > 3">
                  +{{ getImageAttachments(task).length - 3 }}
                </span>
              </div>

              <!-- Footer -->
              <div class="tk-foot">
                <div class="tk-avatars">
                  <div
                    *ngFor="let u of (task.users || []).slice(0,4)"
                    class="av-sm"
                    [title]="isClient() ? 'مسؤول في النظام' : u.name"
                  >{{ isClient() ? 'م' : u.name?.charAt(0) }}</div>
                  <div class="av-sm av-more" *ngIf="(task.users || []).length > 4 && !isClient()">
                    +{{ (task.users || []).length - 4 }}
                  </div>
                </div>
                <div class="tk-foot-right">
                  <!-- Subtasks Progress Tag -->
                  <span class="tk-subtasks-tag" *ngIf="(task.subtasks || []).length > 0" title="المهام الفرعية الإجمالية والمكتملة">
                    <i class="fa-solid fa-list-check"></i> {{ getCompletedSubtasksCount(task) }}/{{ task.subtasks.length }}
                  </span>
                  <span class="tk-attach" *ngIf="(task.attachments || []).length > 0">
                    <i class="fa-solid fa-paperclip"></i> {{ (task.attachments || []).length }}
                  </span>
                  <span class="priority-badge" [class]="'pb-' + (task.priority || 'medium')">
                    {{ task.priority || 'medium' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Empty column drop zone -->
            <div class="col-empty" *ngIf="getTasksForColumn(col.key).length === 0">
              <i class="fa-regular fa-circle-dot"></i>
              <span>Drop here</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ── TASK DETAIL SIDE DRAWER ────────────────────────────── -->
      <div class="drawer-backdrop" *ngIf="selectedTask" (click)="closeDetail($event)">
        <div class="detail-drawer" [class.is-wide]="isWideDrawer" (click)="$event.stopPropagation()">

          <!-- Drawer Header -->
          <div class="drawer-hd">
            <div class="drawer-hd-left">
              <div class="drawer-task-av">
                <i class="fa-solid fa-list-check"></i>
              </div>
              <div class="drawer-hd-text">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <button class="btn-parent-crumb" *ngIf="selectedTask.parent_id || selectedTask.parent" (click)="openTaskDetail(selectedTask.parent || findParentTask(selectedTask.parent_id))" title="العودة للمهمة الرئيسية">
                    <i class="fa-solid fa-arrow-right"></i> المهمة الرئيسية: {{ (selectedTask.parent?.title || getTaskTitle(selectedTask.parent_id)) | slice:0:22 }}
                  </button>
                  <h3 class="drawer-title">{{ selectedTask.title }}</h3>
                </div>
                <div class="drawer-meta">
                  <span class="priority-badge" [class]="'pb-' + (selectedTask.priority || 'medium')">
                    <i class="fa-solid" [ngClass]="getPriorityIcon(selectedTask.priority)"></i> {{ getPriorityLabel(selectedTask.priority) }}
                  </span>
                  <span class="tag tag-subtask" *ngIf="selectedTask.parent_id || selectedTask.parent">
                    <i class="fa-solid fa-code-branch"></i> مهمة فرعية
                  </span>
                  <span class="deal-tag" *ngIf="selectedTask.deal">
                    <i class="fa-solid fa-handshake"></i> {{ selectedTask.deal.title }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Header Action Buttons -->
            <div class="drawer-hd-actions">
              <!-- Width Expand/Compress Toggle Button -->
              <button class="icon-action-btn" (click)="isWideDrawer = !isWideDrawer" [title]="isWideDrawer ? 'تصغير العرض' : 'توسيع العرض (90%)'">
                <i class="fa-solid" [class.fa-expand]="!isWideDrawer" [class.fa-compress]="isWideDrawer"></i>
              </button>

              <!-- Edit Task Button -->
              <button class="icon-action-btn btn-edit-task" *ngIf="isAdminOrManager()" (click)="openEditTaskModal(selectedTask)" title="تعديل بيانات وأسعار ومواصفات المهمة">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>

              <!-- Delete Task Button (Super Admin only) -->
              <button class="icon-action-btn btn-del-task" *ngIf="isSuperAdmin()" (click)="confirmDeleteMainTask(selectedTask)" title="حذف المهمة نهائياً">
                <i class="fa-solid fa-trash-can"></i>
              </button>

              <!-- Close Drawer Button -->
              <button class="close-btn" (click)="closeTaskDrawer()" title="إغلاق">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <!-- Drawer Navigation Tabs Bar (للإدارة والموظفين فقط) -->
          <div class="drawer-nav-tabs" *ngIf="!isClient()">
            <button
              class="dnav-tab"
              [class.active]="activeDrawerTab === 'details'"
              (click)="activeDrawerTab = 'details'"
            >
              <i class="fa-solid fa-rectangle-list"></i> تفاصيل المهمة والملفات
            </button>
            <button
              class="dnav-tab"
              [class.active]="activeDrawerTab === 'subtasks'"
              (click)="activeDrawerTab = 'subtasks'"
              *ngIf="!isClient()"
            >
              <i class="fa-solid fa-list-check"></i> المهام الفرعية
              <span class="dnav-badge" *ngIf="(selectedTask.subtasks || []).length">{{ selectedTask.subtasks.length }}</span>
            </button>
            <button
              class="dnav-tab"
              [class.active]="activeDrawerTab === 'history'"
              (click)="activeDrawerTab = 'history'"
              *ngIf="!isClient()"
            >
              <i class="fa-solid fa-clock-rotate-left"></i> سجل التغييرات والتاريخ
              <span class="dnav-badge" *ngIf="taskActivities.length">{{ taskActivities.length }}</span>
            </button>
          </div>

          <!-- Drawer Body -->
          <div class="drawer-body">

            <!-- TAB 1: TASK DETAILS -->
            <div class="drawer-tab-content" *ngIf="activeDrawerTab === 'details'">

              <!-- Scope / Description Card (وصف وتفاصيل ومواصفات المهمة أولاً) -->
              <div class="drawer-card description-hero-card" *ngIf="selectedTask.scope || selectedTask.description" style="border:1px solid rgba(44,170,160,0.25); background:linear-gradient(135deg, rgba(44,170,160,0.06), rgba(6,182,212,0.06)); padding:18px; border-radius:8px;">
                <div class="dc-head" style="font-size:0.95rem; font-weight:800; color:var(--violet-light); margin-bottom:10px; display:flex; align-items:center; gap:8px;">
                  <i class="fa-solid fa-file-lines"></i> وصف وتفاصيل المهمة
                </div>
                <div class="dc-body scope-text" style="font-size:0.92rem; line-height:1.7; white-space:pre-wrap; color:var(--text); background:rgba(0,0,0,0.15); padding:14px; border-radius:6px; border:1px solid rgba(255,255,255,0.04);">{{ selectedTask.scope || selectedTask.description }}</div>
              </div>

              <!-- Parent Task Info Card (When viewing a subtask) -->
              <div class="drawer-card parent-task-link-card" *ngIf="selectedTask.parent_id || selectedTask.parent" (click)="openTaskDetail(selectedTask.parent || findParentTask(selectedTask.parent_id))" style="cursor:pointer; background:rgba(44,170,160,0.06); border:1px solid rgba(44,170,160,0.25); transition:all 0.2s;" title="انقر لعرض المهمة الرئيسية المرتبطة">
                <div class="dc-head flex align-items-center justify-content-between" style="margin-bottom:6px;">
                  <span style="color:var(--violet-light, #5eead4); font-weight:800; font-size:0.88rem;">
                    <i class="fa-solid fa-code-branch"></i> المهمة الرئيسية المرتبطة
                  </span>
                  <span style="font-size:0.75rem; color:var(--text-2); display:flex; align-items:center; gap:4px;">
                    انقر للفتح <i class="fa-solid fa-chevron-left"></i>
                  </span>
                </div>
                <div style="font-size:0.95rem; font-weight:800; color:var(--text);">
                  {{ selectedTask.parent?.title || getTaskTitle(selectedTask.parent_id) }}
                </div>
              </div>

              <!-- Client Review Interactive Actions (للعميل أو الإدارة نيابة عن العميل) -->
              <div class="drawer-card client-review-actions-card" *ngIf="isClient() || canApproveOnBehalfOfClient(selectedTask)" style="background:linear-gradient(135deg, rgba(6,182,212,0.12), rgba(44,170,160,0.12)); border:1px solid rgba(6,182,212,0.3); border-radius: 8px; padding:16px;">
                <div class="dc-head" style="color:#67e8f9; font-weight:800; font-size:0.95rem; margin-bottom:8px;">
                  <i class="fa-solid fa-stamp"></i> حالة اعتماد وتفاعل العميل
                </div>

                <!-- If task is already approved/done -->
                <div *ngIf="['done', 'approved', 'completed'].includes(selectedTask.status)" style="display:flex; align-items:center; gap:10px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.3); padding:12px 16px; border-radius: 8px; color:#34d399; font-weight:800; font-size:0.9rem;">
                  <i class="fa-solid fa-shield-check" style="font-size:1.2rem;"></i>
                  <span>تم اعتماد واستلام هذه المهمة بنجاح.</span>
                </div>

                <!-- Interactive approval/revision buttons (client_review or client_feedback status) -->
                <ng-container *ngIf="selectedTask.status === 'client_review' || selectedTask.status === 'client_feedback'">
                  <p style="font-size:0.83rem; color:var(--text-2); margin-bottom:12px; line-height:1.5;">
                    {{ isClient() ? 'المهمة جاهزة للمعاينة الآن. يرجى الاطلاع على المرفقات والتفاصيل ثم اتخاذ الإجراء المناسب:' : 'المهمة في مرحلة مراجعة العميل (Client Review). يمكنك اعتماد المهمة نيابة عن العميل بصفتك الإدارية:' }}
                  </p>
                  <div class="client-btn-actions" style="display:flex; gap:10px;">
                    <button type="button" class="btn btn-emerald" (click)="approveTaskByClient(selectedTask)" style="flex:1; padding:12px; font-size:0.86rem; font-weight:800; border-radius: 8px; display:flex; align-items:center; justify-content:center; gap:8px; cursor:pointer; background:linear-gradient(135deg, #10b981, #059669); color:#fff; border:none; box-shadow:0 4px 14px rgba(16,185,129,0.35);">
                      <i class="fa-solid fa-check-double"></i> {{ isClient() ? 'اعتماد المهمة واستلامها' : 'اعتماد نيابة عن العميل' }}
                    </button>
                    <button *ngIf="isClient()" type="button" class="btn btn-amber" (click)="openRevisionModal()" style="flex:1; padding:12px; font-size:0.86rem; font-weight:800; border-radius: 8px; display:flex; align-items:center; justify-content:center; gap:8px; cursor:pointer; background:linear-gradient(135deg, #f59e0b, #d97706); color:#fff; border:none; box-shadow:0 4px 14px rgba(245,158,11,0.35);">
                      <i class="fa-solid fa-pen-to-square"></i> طلب تعديلات
                    </button>
                  </div>
                </ng-container>

                <!-- If client is viewing but task is not in client_review yet -->
                <div *ngIf="isClient() && selectedTask.status !== 'client_review' && selectedTask.status !== 'client_feedback' && !['done', 'approved', 'completed'].includes(selectedTask.status)" style="color:var(--text-2); font-size:0.82rem; padding:8px; background:rgba(255,255,255,0.03); border-radius:8px;">
                  <i class="fa-solid fa-clock-rotate-left" style="color:#fbbf24; margin-left:6px;"></i> المهمة قيد التنفيذ والمراجعة الفنية، وستتاح خيارات الاعتماد فور إرسالها لمرحلة مراجعة العميل.
                </div>
              </div>

              <!-- Priority Selector Dropdown (مستوى الأولوية) -->
              <div class="drawer-card priority-switcher-card" *ngIf="!isClient()">
                <div class="dc-head">
                  <i class="fa-solid fa-bolt" style="color:var(--amber);"></i> مستوى الأولوية
                  <span *ngIf="isRegularEmployee()" style="font-size:0.75rem; color:var(--text-3); font-weight:normal; margin-right:6px;">
                    <i class="fa-solid fa-lock"></i> (مقتصر على مدير القسم أو الإدارة)
                  </span>
                </div>
                <div style="margin-top: 8px;">
                  <app-prime-picker-select
                    [ngModel]="selectedTask.priority || 'medium'"
                    [items]="priorityList"
                    optionLabel="label"
                    optionValue="id"
                    placeholder="اختر مستوى الأولوية..."
                    [disabled]="isRegularEmployee()"
                    (onChange)="onTaskPriorityChange($event)"
                  ></app-prime-picker-select>
                </div>
              </div>

              <!-- Full Pricing Margin Hero Card (للإدارة والأدمن فقط) -->
              <div class="pricing-hero-card" *ngIf="isAdmin() && (selectedTask.client_price > 0 || selectedTask.employee_price > 0)">
                <div class="ph-stat">
                  <span class="ph-lbl"><i class="fa-solid fa-user-tie"></i> سعر العميل</span>
                  <strong class="ph-val teal">{{ selectedTask.client_price | number:'1.2-2' }} <small>EGP</small></strong>
                </div>
                <div class="ph-divider"></div>
                <div class="ph-stat">
                  <span class="ph-lbl"><i class="fa-solid fa-laptop-code"></i> تكلفة الموظف</span>
                  <strong class="ph-val amber">{{ selectedTask.employee_price | number:'1.2-2' }} <small>EGP</small></strong>
                </div>
                <div class="ph-divider"></div>
                <div class="ph-stat ph-margin">
                  <span class="ph-lbl"><i class="fa-solid fa-chart-line"></i> صافي الربح</span>
                  <strong class="ph-val emerald">+{{ (selectedTask.client_price - selectedTask.employee_price) | number:'1.2-2' }} <small>EGP</small></strong>
                </div>
              </div>

              <!-- Employee-Only Pricing Card (للموظف فقط) -->
              <div class="drawer-card" *ngIf="isEmployee() && selectedTask.employee_price > 0">
                <div class="dc-head"><i class="fa-solid fa-laptop-code" style="color:var(--amber)"></i> المستحق المالي للمهمة</div>
                <div style="font-size:1.25rem; font-weight:800; color:var(--amber); margin-top:4px;">
                  {{ selectedTask.employee_price | number:'1.2-2' }} <small style="font-size:0.75rem;">EGP</small>
                </div>
              </div>

              <!-- Client-Only Pricing Card (للعميل فقط) -->
              <div class="drawer-card" *ngIf="isClient() && selectedTask.client_price > 0">
                <div class="dc-head"><i class="fa-solid fa-user-tie" style="color:var(--teal)"></i> سعر المهمة</div>
                <div style="font-size:1.25rem; font-weight:800; color:var(--teal); margin-top:4px;">
                  {{ selectedTask.client_price | number:'1.2-2' }} <small style="font-size:0.75rem;">EGP</small>
                </div>
              </div>

              <!-- Deal Plan & Monthly Brief Card (خطة الشهر المعتمدة وبريف التعاقد) -->
              <div class="drawer-card deal-plan-brief-card" *ngIf="selectedTask.deal && hasDealAttachments(selectedTask.deal)" style="background:linear-gradient(135deg, rgba(44,170,160,0.08), rgba(16,185,129,0.08)); border:1px solid rgba(44,170,160,0.25); border-radius:8px; padding:16px;">
                <div class="dc-head flex align-items-center justify-content-between" style="margin-bottom:10px;">
                  <span style="color:var(--violet-light, #5eead4); font-weight:800; font-size:0.9rem; display:flex; align-items:center; gap:8px;">
                    <i class="fa-solid fa-folder-open"></i> خطة الشهر المعتمدة وبريف التعاقد (Deal Plan & Brief)
                  </span>
                  <span style="font-size:0.75rem; color:var(--text-2); background:rgba(255,255,255,0.05); padding:2px 8px; border-radius:6px;">
                    صفقة: {{ selectedTask.deal.title }}
                  </span>
                </div>
                <p style="font-size:0.78rem; color:var(--text-2); margin:0 0 12px; line-height:1.5;">
                  مستندات وخطة العمل المعتمدة للشهر الحالي متاحة للاطلاع لكافة أعضاء الفريق لتوضيح تفاصيل ونطاق التنفيذ:
                </p>

                <div class="deal-plan-files-list" style="display:flex; flex-direction:column; gap:8px;">
                  <div *ngFor="let dAtt of getDealAttachmentsList(selectedTask.deal)" class="deal-plan-file-row" style="display:flex; align-items:center; justify-content:space-between; gap:12px; background:rgba(0,0,0,0.2); border:1px solid var(--border); border-radius:8px; padding:10px 14px;">
                    <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
                      <i class="fa-solid" [ngClass]="getDealFileIconClass(dAtt)" style="font-size:1.3rem;"></i>
                      <div style="display:flex; flex-direction:column; gap:2px; min-width:0;">
                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                          <strong style="font-size:0.85rem; color:var(--text); word-break:break-all;">{{ dAtt.file_name || dAtt.name || 'ملف التعاقد' }}</strong>
                          <span [style.background]="getDealCategoryBg(dAtt.category)" style="font-size:0.68rem; font-weight:800; padding:2px 6px; border-radius:4px; color:#fff;">
                            {{ getDealCategoryLabel(dAtt.category) }}
                          </span>
                        </div>
                        <small style="color:var(--text-3); font-size:0.72rem;">{{ dAtt.human_file_size || formatDealFileSize(dAtt.file_size) }}</small>
                      </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                      <a [href]="getFileUrl(dAtt)" target="_blank" style="background:rgba(44,170,160,0.15); color:var(--violet-light); border:1px solid rgba(44,170,160,0.3); padding:5px 10px; border-radius:6px; font-size:0.75rem; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:4px;">
                        <i class="fa-solid fa-arrow-up-right-from-square"></i> معاينة
                      </a>
                      <a [href]="getDownloadUrl(dAtt)" download style="background:rgba(16,185,129,0.15); color:#34d399; border:1px solid rgba(16,185,129,0.3); padding:5px 10px; border-radius:6px; font-size:0.75rem; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:4px;">
                        <i class="fa-solid fa-download"></i> تحميل
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Team Assignment Section -->
              <div class="drawer-card">
                <div class="dc-head"><i class="fa-solid fa-user-check"></i> {{ isClient() ? 'الموظف المكلف بالمهمة' : 'الفريق المكلف بالمهمة' }}</div>
                <div class="team-assign-container" style="display:flex; flex-direction:column; gap:12px; margin-top:6px;">

                  <!-- User Picker Dropdown using app-prime-picker-select (Hidden for Client and Regular Employees) -->
                  <div class="assign-user-picker" *ngIf="!isClient() && !isRegularEmployee()">
                    <app-prime-picker-select
                      [items]="unassignedUsers()"
                      optionLabel="name"
                      optionValue="id"
                      optionSubLabel="email"
                      placeholder="+ انقر لاختيار وإسناد موظف للمهمة..."
                      (onChange)="onUserPickerSelect($event)"
                    ></app-prime-picker-select>
                  </div>

                  <!-- Assigned Team Members Chips (Placed ON BOTTOM) -->
                  <div class="team-chips-grid">
                    <div class="team-chip-card" *ngFor="let u of (selectedTask.users || [])">
                      <div class="tc-av">{{ isClient() ? 'م' : u.name?.charAt(0) }}</div>
                      <div class="tc-info">
                        <span class="tc-name">{{ isClient() ? 'مسؤول في النظام' : u.name }}</span>
                        <small class="tc-role">{{ isClient() ? 'مسؤول في النظام' : (u.email || 'عضو الفريق') }}</small>
                      </div>
                      <button class="tc-remove-btn" *ngIf="!isClient() && !isRegularEmployee()" (click)="removeUserFromTask(u.id)" title="إزالة من المهمة">
                        <i class="fa-solid fa-xmark"></i>
                      </button>
                    </div>
                    <div class="notes-empty" *ngIf="!(selectedTask.users || []).length" style="padding:4px 0;">
                      لا يوجد أعضاء مكلفين حالياً
                    </div>
                  </div>

                </div>
              </div>

              <!-- Attachments with Client Visibility Controls -->
              <div class="drawer-card">
                <div class="dc-head"><i class="fa-solid fa-paperclip"></i> المرفقات والملفات</div>
                <!-- Images Section (if any) -->
                <div class="att-section-block" *ngIf="getUserImages(selectedTask).length > 0">
                  <div class="att-section-label">
                    <i class="fa-solid fa-image"></i>
                    <span>الصور والمخرجات البصرية ({{ getUserImages(selectedTask).length }})</span>
                  </div>
                  <div class="att-grid">
                    <div *ngFor="let att of getUserImages(selectedTask)" class="att-item">
                      <div class="att-img-wrap">
                        <img
                          [src]="getFileUrl(att)"
                          class="att-img"
                          (click)="expandImage(getFileUrl(att), $event)"
                          (error)="handleImageError($event)"
                          alt="مرفق"
                        />
                        <!-- Delete Button on Top Left -->
                        <button class="att-del-btn" *ngIf="!isClient()" (click)="deleteAttachment(selectedTask, att, $event)" title="حذف المرفق">
                          <i class="fa-solid fa-trash-can"></i>
                        </button>
                        <!-- Client Visibility Pill Badge at Bottom Center -->
                        <button 
                          type="button" 
                          class="att-vis-btn" 
                          *ngIf="!isClient()"
                          [class.is-vis]="att.visible_to_client !== false" 
                          (click)="toggleAttachmentVisibility(selectedTask, att, $event)" 
                          [title]="att.visible_to_client !== false ? 'المرفق مرئي للعميل (انقر للتغيير إلى داخلي)' : 'المرفق داخلي فقط (انقر للتغيير إلى مرئي للعميل)'"
                        >
                          <i class="fa-solid" [ngClass]="att.visible_to_client !== false ? 'fa-eye' : 'fa-eye-slash'"></i>
                          <span>{{ att.visible_to_client !== false ? 'مرئي للعميل' : 'داخلي فقط' }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Documents & Files Section (if any) -->
                <div class="att-section-block" *ngIf="getUserDocuments(selectedTask).length > 0">
                  <div class="att-section-label">
                    <i class="fa-solid fa-file-lines"></i>
                    <span>المستندات والملفات المرفقة ({{ getUserDocuments(selectedTask).length }})</span>
                  </div>
                  <div class="docs-list-grid">
                    <div 
                      *ngFor="let att of getUserDocuments(selectedTask)" 
                      class="doc-attachment-card" 
                      [class.card-pdf]="isPdf(att)" 
                      [class.card-word]="isWord(att)" 
                      [class.card-excel]="isExcel(att)"
                      (click)="openFileUrl(getFileUrl(att), $event)"
                    >
                      <!-- Right: Icon Box -->
                      <div class="doc-icon-container">
                        <i [class]="getFileIconClass(att)"></i>
                        <span class="doc-type-pill">{{ getFileExtension(att) }}</span>
                      </div>

                      <!-- Middle: File Info -->
                      <div class="doc-info-container">
                        <div class="doc-title" [title]="att.file_name || att.name || 'مستند'">
                          {{ att.file_name || att.name || 'مستند' }}
                        </div>
                        <div class="doc-meta-row">
                          <span class="doc-meta-badge">{{ getFileMetaLabel(att) }}</span>
                          <span class="doc-click-hint"><i class="fa-solid fa-arrow-up-right-from-square"></i> انقر للفتح أو المعاينة</span>
                        </div>
                      </div>

                      <!-- Left: Action Controls -->
                      <div class="doc-actions-container" (click)="$event.stopPropagation()">
                        <!-- Download Link -->
                        <a [href]="getDownloadUrl(att)" target="_blank" download class="btn-doc-action btn-download" title="تحميل الملف">
                          <i class="fa-solid fa-download"></i>
                          <span>تحميل</span>
                        </a>

                        <!-- Visibility Toggle (Staff Only) -->
                        <button 
                          type="button" 
                          class="btn-doc-action btn-vis" 
                          *ngIf="!isClient()"
                          [class.is-vis]="att.visible_to_client !== false" 
                          (click)="toggleAttachmentVisibility(selectedTask, att, $event)" 
                          [title]="att.visible_to_client !== false ? 'المرفق مرئي للعميل (انقر للتغيير إلى داخلي)' : 'المرفق داخلي فقط (انقر للتغيير إلى مرئي للعميل)'"
                        >
                          <i class="fa-solid" [ngClass]="att.visible_to_client !== false ? 'fa-eye' : 'fa-eye-slash'"></i>
                          <span>{{ att.visible_to_client !== false ? 'مرئي للعميل' : 'داخلي فقط' }}</span>
                        </button>

                        <!-- Delete Button (Staff Only) -->
                        <button 
                          type="button" 
                          class="btn-doc-action btn-del" 
                          *ngIf="!isClient()" 
                          (click)="deleteAttachment(selectedTask, att, $event)" 
                          title="حذف الملف"
                        >
                          <i class="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Empty State if no attachments -->
                <div class="att-empty-state" *ngIf="getTaskAttachmentsForUser(selectedTask).length === 0">
                  <i class="fa-regular fa-folder-open"></i>
                  <span>لا توجد مرفقات أو ملفات مضافة لهذه المهمة حالياً</span>
                </div>

                <!-- Dual Upload Buttons: Images and Word/PDF Documents -->
                <div class="upload-dual-actions" *ngIf="!isClient()" style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:10px;">
                  <button type="button" class="btn-att-dual" (click)="imgFileInput.click()" style="display:flex; align-items:center; justify-content:center; gap:8px; padding:12px 14px; border-radius:8px; background:rgba(44,170,160,0.12); border:1px solid rgba(44,170,160,0.3); color:#5eead4; cursor:pointer; font-weight:700; font-size:0.84rem; font-family:inherit; transition:all 0.2s ease;">
                    <i class="fa-solid fa-image" style="font-size:1.15rem; color:#2caaa0;"></i>
                    <span>رفع صورة / مخرج</span>
                  </button>
                  <input type="file" #imgFileInput accept="image/*" (change)="onFileSelected($event)" style="display:none" />

                  <button type="button" class="btn-att-dual" (click)="docFileInput.click()" style="display:flex; align-items:center; justify-content:center; gap:8px; padding:12px 14px; border-radius:8px; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.3); color:#38bdf8; cursor:pointer; font-weight:700; font-size:0.84rem; font-family:inherit; transition:all 0.2s ease;">
                    <i class="fa-solid fa-file-lines" style="font-size:1.15rem; color:#38bdf8;"></i>
                    <span>رفع مستند Word أو PDF</span>
                  </button>
                  <input type="file" #docFileInput accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" (change)="onFileSelected($event)" style="display:none" />
                </div>
                
                <!-- Client Visibility Checkbox for Upload -->
                <div style="margin-top:10px; display:flex; align-items:center; justify-content:flex-end;" *ngIf="!isClient()">
                  <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.8rem; color:var(--text-2); cursor:pointer; background:rgba(255,255,255,0.03); padding:6px 12px; border-radius:8px; border:1px solid var(--border);">
                    <input type="checkbox" [(ngModel)]="newFileVisibleToClient" style="accent-color:var(--teal); cursor:pointer;" />
                    <span>إظهار الملف المرفوع للعميل 👁️</span>
                  </label>
                </div>
              </div>

              <!-- Embedded Subtasks Checklist Box -->
              <div class="drawer-card subtasks-embedded-card" *ngIf="(selectedTask.subtasks || []).length > 0">
                <div class="dc-head flex-between" style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="font-weight:800; color:var(--teal-light, #38bdf8);"><i class="fa-solid fa-list-check"></i> المهام والخطوات الفرعية التابعة للمهمة</span>
                  <span class="badge-sub-progress" style="background:rgba(44,170,160,0.12); color:var(--violet-light); font-size:0.75rem; font-weight:800; padding:2px 8px; border-radius: 8px; border:1px solid rgba(44,170,160,0.25);">
                    {{ getCompletedSubtasksCount(selectedTask) }} من {{ selectedTask.subtasks.length }} مكتملة ({{ getSubtasksProgressPercent(selectedTask) }}%)
                  </span>
                </div>
                <div class="subtask-progress-bar" style="height:8px; background:rgba(255,255,255,0.08); border-radius: 8px; overflow:hidden; margin:10px 0;">
                  <div class="subtask-progress-fill" [style.width.%]="getSubtasksProgressPercent(selectedTask)" style="height:100%; background:linear-gradient(90deg, var(--teal, #06b6d4), var(--emerald, #10b981)); border-radius: 8px;"></div>
                </div>
                <div class="subtask-list" style="display:flex; flex-direction:column; gap:8px;">
                  <div class="subtask-item-row" *ngFor="let st of selectedTask.subtasks" [class.completed]="isSubtaskCompleted(st)" style="display:flex; align-items:center; gap:10px; padding:10px 12px; background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius: 8px;">
                    <input type="checkbox" [checked]="isSubtaskCompleted(st)" (change)="toggleSubtaskStatus(selectedTask, st, $event)" style="width:16px; height:16px; cursor:pointer;" />
                    <span class="st-title" (click)="selectSubtaskInDrawer(st)" style="flex:1; font-size:0.86rem; font-weight:700; color:var(--text); cursor:pointer;" [style.text-decoration]="isSubtaskCompleted(st) ? 'line-through' : 'none'">{{ st.title }}</span>
                    <span
                      class="st-status"
                      [class.done]="isSubtaskCompleted(st)"
                      (click)="selectSubtaskInDrawer(st)"
                      style="font-size:0.75rem; font-weight:800; padding:4px 10px; border-radius: 8px; cursor:pointer; display:inline-flex; align-items:center; gap:5px;"
                      [style.background]="getSubtaskStatusBg(st.status)"
                      [style.color]="getSubtaskStatusColor(st.status)"
                      [title]="'المرحلة التشغيلية الحالية: ' + getSubtaskStatusLabel(st.status)"
                    >
                      <i class="fa-solid" [ngClass]="getSubtaskStatusIcon(st.status)"></i>
                      {{ getSubtaskStatusLabel(st.status) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Comments & Discussion with Client Visibility Controls -->
              <div class="drawer-card">
                <div class="dc-head"><i class="fa-solid fa-comments"></i> التعليقات والملاحظات</div>
                <div class="notes-timeline">
                  <div class="note-bubble" *ngFor="let note of getTaskNotesForUser(selectedTask)">
                    <div class="note-av">{{ getNoteAuthorAvatar(note) }}</div>
                    <div class="note-content">
                      <div class="note-meta" style="display:flex; align-items:center; justify-content:space-between; width:100%;">
                        <div>
                          <strong class="note-author">{{ getNoteAuthorName(note) }}</strong>
                          <span class="note-time" style="margin-right:8px;">{{ note.created_at | date:'short' }}</span>
                        </div>
                        <!-- Note Visibility Toggle Badge -->
                        <span 
                          class="note-vis-chip" 
                          *ngIf="!isClient()" 
                          (click)="toggleNoteVisibility(selectedTask, note)"
                          style="font-size:0.7rem; font-weight:700; padding:2px 8px; border-radius: 8px; cursor:pointer; display:inline-flex; align-items:center; gap:4px; transition:all 0.2s;"
                          [style.background]="note.visible_to_client !== false ? 'rgba(6,182,212,0.18)' : 'rgba(245,158,11,0.18)'"
                          [style.color]="note.visible_to_client !== false ? '#67e8f9' : '#fbbf24'"
                          [style.border]="note.visible_to_client !== false ? '1px solid rgba(6,182,212,0.3)' : '1px solid rgba(245,158,11,0.3)'"
                          [title]="note.visible_to_client !== false ? 'تعليق مرئي للعميل (انقر لتغييره لتعليق داخلي)' : 'تعليق داخلي فقط (انقر لتغييره لمرئي للعميل)'"
                        >
                          <i class="fa-solid" [ngClass]="note.visible_to_client !== false ? 'fa-eye' : 'fa-eye-slash'"></i>
                          <span>{{ note.visible_to_client !== false ? 'مرئي للعميل' : 'داخلي للفريق' }}</span>
                        </span>
                      </div>
                      <div class="note-text" style="margin-top:4px;" [innerHTML]="formatNoteText(note.note)"></div>
                    </div>
                  </div>
                  <div class="notes-empty" *ngIf="!getTaskNotesForUser(selectedTask).length">
                    <i class="fa-regular fa-comments"></i> لا توجد تعليقات بعد... كن أول من يضيف تعليقاً!
                  </div>
                </div>
                
                <div class="add-note-box" style="display:flex; flex-direction:column; gap:10px; position:relative;">
                  <div style="position:relative;">
                    <textarea
                      [(ngModel)]="newNoteText"
                      (input)="onNoteInput($event)"
                      (click)="onNoteInput($event)"
                      (keyup)="onNoteInput($event)"
                      placeholder="اكتب تعليقاً أو ملاحظة... (اكتب @ للإشارة لزميل من أي قسم)"
                      rows="2"
                      dir="rtl"
                      style="width:100%; box-sizing:border-box;"
                    ></textarea>

                    <!-- Mention Suggestions Dropdown Popup -->
                    <div 
                      class="mention-suggestions-box" 
                      *ngIf="showMentionDropdown"
                      style="position:absolute; bottom:calc(100% + 6px); right:0; left:0; max-height:220px; overflow-y:auto; background:#1e1b4b; border:1px solid rgba(139,92,246,0.4); border-radius:12px; box-shadow:0 12px 30px rgba(0,0,0,0.55); z-index:100; backdrop-filter:blur(12px); padding:6px;"
                    >
                      <div style="padding:6px 10px; font-size:0.75rem; color:#5eead4; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center;">
                        <span><i class="fa-solid fa-at" style="color:var(--violet-light)"></i> إشارة إلى زميل من أي تيم ({{ filteredMentionUsers.length }})</span>
                        <i class="fa-solid fa-xmark" style="cursor:pointer; color:#f43f5e;" (click)="showMentionDropdown = false"></i>
                      </div>
                      <div 
                        *ngFor="let mUser of filteredMentionUsers" 
                        (click)="selectMentionUser(mUser)"
                        class="mention-user-row"
                        style="display:flex; align-items:center; justify-content:space-between; padding:8px 10px; border-radius:8px; cursor:pointer; margin-top:2px;"
                      >
                        <div style="display:flex; align-items:center; gap:8px;">
                          <div style="width:28px; height:28px; border-radius:50%; background:linear-gradient(135deg, #2caaa0, #a855f7); color:#fff; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700;">
                            {{ mUser.name ? mUser.name.charAt(0).toUpperCase() : 'U' }}
                          </div>
                          <div>
                            <div style="font-size:0.85rem; font-weight:700; color:#fff;">{{ mUser.name }}</div>
                            <div style="font-size:0.72rem; color:#94a3b8;">{{ mUser.email || mUser.role }}</div>
                          </div>
                        </div>
                        <span style="font-size:0.7rem; font-weight:600; padding:2px 8px; border-radius:6px; background:rgba(44,170,160,0.25); color:#99f6e4;">
                          {{ mUser.department?.name || 'عام' }}
                        </span>
                      </div>
                      <div *ngIf="!filteredMentionUsers.length" style="padding:12px; text-align:center; color:#94a3b8; font-size:0.8rem;">
                        لا يوجد موظف مطابق للبحث
                      </div>
                    </div>
                  </div>

                  <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                    <div style="display:flex; align-items:center; gap:12px;">
                      <button 
                        type="button" 
                        class="btn-quick-mention" 
                        (click)="openMentionPicker()"
                        style="background:rgba(44,170,160,0.15); border:1px solid rgba(44,170,160,0.3); color:#5eead4; border-radius:8px; padding:4px 10px; font-size:0.78rem; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:5px; transition:all 0.2s;"
                        title="إشارة إلى أي موظف من أي قسم"
                      >
                        <i class="fa-solid fa-at"></i> إشارة لزميل
                      </button>

                      <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.8rem; color:var(--text-2); cursor:pointer;" *ngIf="!isClient()">
                        <input type="checkbox" [(ngModel)]="newNoteVisibleToClient" style="accent-color:var(--violet); cursor:pointer;" />
                        <span>إظهار التعليق للعميل 👁️</span>
                      </label>
                    </div>

                    <button class="btn-send-note-modern" (click)="submitNote()" [disabled]="!newNoteText.trim()">
                      <i class="fa-solid fa-paper-plane"></i> إرسال التعليق
                    </button>
                  </div>
                </div>
              </div>

            </div>

            <!-- TAB 2: SUBTASKS MANAGEMENT IN DRAWER -->
            <div class="drawer-tab-content" *ngIf="activeDrawerTab === 'subtasks'">
              <div class="subtasks-drawer-view" dir="rtl" style="display:flex; flex-direction:column; gap:16px;">

                <!-- Progress & Stats Header -->
                <div class="subtask-progress-card" style="background:rgba(44,170,160,0.06); padding:16px 18px; border-radius: 8px; border:1px solid rgba(44,170,160,0.2);">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <strong style="font-size:0.92rem; color:var(--text);"><i class="fa-solid fa-list-check" style="color:var(--violet-light)"></i> إنجاز المهام الفرعية</strong>
                    <span class="subtask-progress-pill" *ngIf="(selectedTask.subtasks || []).length">
                      {{ getCompletedSubtasksCount(selectedTask) }} من {{ selectedTask.subtasks.length }} مكتملة ({{ getSubtasksProgressPercent(selectedTask) }}%)
                    </span>
                  </div>
                  <div class="subtask-progress-bar" style="height:8px; margin:0;" *ngIf="(selectedTask.subtasks || []).length">
                    <div class="subtask-progress-fill" [style.width.%]="getSubtasksProgressPercent(selectedTask)"></div>
                  </div>
                </div>

                <!-- Subtasks List (Clickable items to view details right inside drawer) -->
                <div class="drawer-card">
                  <div class="dc-head flex align-items-center justify-content-between">
                    <span>قائمة المهام الفرعية</span>
                    <button class="btn-open-st-modal" (click)="toggleNewSubtaskForm()" title="إضافة مهمة فرعية جديدة">
                      <i class="fa-solid fa-plus"></i> مهمة فرعية جديدة
                    </button>
                  </div>

                  <div class="subtask-list" *ngIf="(selectedTask.subtasks || []).length">
                    <div
                      class="subtask-item-clean"
                      *ngFor="let st of selectedTask.subtasks"
                      [class.active-st]="selectedSubtask?.id === st.id"
                      [class.completed]="isSubtaskCompleted(st)"
                    >
                      <label class="st-checkbox-label">
                        <input
                          type="checkbox"
                          [checked]="isSubtaskCompleted(st)"
                          (change)="toggleSubtaskStatus(selectedTask, st, $event)"
                        />
                        <span class="st-checkmark"><i class="fa-solid fa-check"></i></span>
                      </label>
                      <span class="st-title-clean" (click)="selectSubtaskInDrawer(st)">
                        {{ st.title }}
                      </span>
                      <span
                        class="st-stage-badge"
                        (click)="selectSubtaskInDrawer(st)"
                        style="font-size:0.72rem; font-weight:800; padding:2px 8px; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:4px;"
                        [style.background]="getSubtaskStatusBg(st.status)"
                        [style.color]="getSubtaskStatusColor(st.status)"
                        [title]="'المرحلة التشغيلية الحالية: ' + getSubtaskStatusLabel(st.status)"
                      >
                        <i class="fa-solid" [ngClass]="getSubtaskStatusIcon(st.status)"></i>
                        {{ getSubtaskStatusLabel(st.status) }}
                      </span>
                      <span class="priority-badge pb-mini" [class]="'pb-' + (st.priority || 'medium')">
                        {{ st.priority | uppercase }}
                      </span>
                      <button class="st-open-btn" (click)="selectSubtaskInDrawer(st)" title="عرض التفاصيل في نفس اللوحة">
                        <i class="fa-solid fa-chevron-left"></i>
                      </button>
                      <button class="st-del-btn" *ngIf="isSuperAdmin()" (click)="deleteSubtask(selectedTask, st)" title="حذف المهمة الفرعية">
                        <i class="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </div>

                  <!-- Add Step / Action Input Box -->
                  <div class="add-subtask-box">
                    <input
                      type="text"
                      class="st-input"
                      [(ngModel)]="newSubtaskTitle"
                      (keyup.enter)="addSubtask()"
                      placeholder="+ إضافة خطوة تنفيذ / بند جديد (Steps & Actions)..."
                    />
                    <button class="btn-add-st" (click)="addSubtask()" [disabled]="!newSubtaskTitle.trim()">
                      <i class="fa-solid fa-plus"></i> إضافة خطوة
                    </button>
                  </div>
                </div>

                <!-- Selected Subtask Full Details (Displayed right inside the same drawer) -->
                <div class="drawer-card" *ngIf="selectedSubtask" style="border:1px solid rgba(44,170,160,0.3); background:rgba(44,170,160,0.03);">
                  <div class="dc-head flex align-items-center justify-content-between">
                    <span><i class="fa-solid fa-circle-info" style="color:var(--violet-light)"></i> تفاصيل المهمة الفرعية: {{ selectedSubtask.title }}</span>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span
                        style="font-size:0.75rem; font-weight:800; padding:3px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;"
                        [style.background]="getSubtaskStatusBg(selectedSubtask.status)"
                        [style.color]="getSubtaskStatusColor(selectedSubtask.status)"
                      >
                        <i class="fa-solid" [ngClass]="getSubtaskStatusIcon(selectedSubtask.status)"></i>
                        {{ getSubtaskStatusLabel(selectedSubtask.status) }}
                      </span>
                      <span class="priority-badge" [class]="'pb-' + (selectedSubtask.priority || 'medium')">
                        <i class="fa-solid fa-bolt"></i> {{ (selectedSubtask.priority || 'medium') | uppercase }}
                      </span>
                    </div>
                  </div>

                  <!-- Subtask Pipeline Stages Selector -->
                  <div class="subtask-pipeline-card" *ngIf="!isClient()" style="margin: 8px 0 12px 0; background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:8px; padding:10px 12px;">
                    <div style="font-size:0.75rem; font-weight:700; color:var(--text-2); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
                      <i class="fa-solid fa-bars-progress"></i> المرحلة التشغيلية للمهمة الفرعية:
                    </div>
                    <div class="ps-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(105px, 1fr)); gap:6px;">
                      <button
                        *ngFor="let col of columns"
                        type="button"
                        class="ps-step"
                        [class.active]="selectedSubtask.status === col.key"
                        [style.borderColor]="selectedSubtask.status === col.key ? col.color : 'transparent'"
                        (click)="updateSubtaskStage(selectedTask, selectedSubtask, col.key, $event)"
                        style="font-size:0.75rem; padding:6px 8px; border-radius:6px; cursor:pointer;"
                      >
                        <span class="ps-dot" [style.background]="col.color"></span>
                        <span class="ps-name">{{ col.title }}</span>
                        <i class="fa-solid fa-check ps-check" *ngIf="selectedSubtask.status === col.key"></i>
                      </button>
                    </div>
                  </div>

                  <!-- Subtask Description -->
                  <div class="scope-text" *ngIf="selectedSubtask.description || selectedSubtask.scope" style="font-size:0.86rem; line-height:1.5;">
                    {{ selectedSubtask.description || selectedSubtask.scope }}
                  </div>

                  <!-- Subtask Team Members -->
                  <div style="margin-top:8px;">
                    <div style="font-size:0.75rem; font-weight:700; color:var(--text-2); margin-bottom:6px;"><i class="fa-solid fa-user"></i> الموظفون المكلفون:</div>
                    <div class="st-users-chips" *ngIf="(selectedSubtask.users || []).length">
                      <span class="st-user-tag" *ngFor="let u of selectedSubtask.users" style="padding:4px 8px; font-size:0.75rem;">
                        <i class="fa-solid fa-user"></i> {{ isClient() ? 'مسؤول في النظام' : u.name }}
                      </span>
                    </div>
                    <div class="notes-empty" *ngIf="!(selectedSubtask.users || []).length" style="padding:2px 0;">
                      لا يوجد موظفين مكلفين حالياً
                    </div>
                  </div>

                  <!-- Subtask Attachments Grid -->
                  <div style="margin-top:8px;">
                    <!-- Subtask Images (if any) -->
                    <div *ngIf="getSubtaskImages(selectedSubtask).length > 0" style="margin-bottom:8px;">
                      <div style="font-size:0.75rem; font-weight:700; color:var(--text-2); margin-bottom:6px;"><i class="fa-solid fa-image"></i> الصور المرفقة:</div>
                      <div class="att-grid">
                        <div *ngFor="let att of getSubtaskImages(selectedSubtask)" class="att-item">
                          <div class="att-img-wrap">
                            <img [src]="getFileUrl(att)" class="att-img" (click)="expandImage(getFileUrl(att), $event)" (error)="handleImageError($event)" alt="مرفق" />
                            <button class="att-del-btn" (click)="deleteSubtaskAttachment(selectedSubtask, att, $event)" title="حذف المرفق"><i class="fa-solid fa-trash-can"></i></button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Subtask Documents (if any) -->
                    <div *ngIf="getSubtaskDocuments(selectedSubtask).length > 0" style="margin-bottom:8px;">
                      <div style="font-size:0.75rem; font-weight:700; color:var(--text-2); margin-bottom:6px;"><i class="fa-solid fa-file-lines"></i> المستندات والملفات:</div>
                      <div class="docs-list-grid">
                        <div 
                          *ngFor="let att of getSubtaskDocuments(selectedSubtask)" 
                          class="doc-attachment-card"
                          [class.card-pdf]="isPdf(att)"
                          [class.card-word]="isWord(att)"
                          [class.card-excel]="isExcel(att)"
                          (click)="openFileUrl(getFileUrl(att), $event)"
                        >
                          <div class="doc-icon-container">
                            <i [class]="getFileIconClass(att)"></i>
                            <span class="doc-type-pill">{{ getFileExtension(att) }}</span>
                          </div>
                          <div class="doc-info-container">
                            <div class="doc-title" [title]="att.file_name || att.name || 'مستند'">{{ att.file_name || att.name || 'مستند' }}</div>
                            <div class="doc-meta-row">
                              <span class="doc-meta-badge">{{ getFileMetaLabel(att) }}</span>
                            </div>
                          </div>
                          <div class="doc-actions-container" (click)="$event.stopPropagation()">
                            <a [href]="getDownloadUrl(att)" target="_blank" download class="btn-doc-action btn-download" title="تحميل">
                              <i class="fa-solid fa-download"></i>
                            </a>
                            <button type="button" class="btn-doc-action btn-del" (click)="deleteSubtaskAttachment(selectedSubtask, att, $event)" title="حذف">
                              <i class="fa-solid fa-trash-can"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Dual Upload Buttons for Subtask -->
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px;">
                      <button type="button" (click)="drawerSubtaskImgInput.click()" style="display:flex; align-items:center; justify-content:center; gap:6px; padding:8px 10px; border-radius:6px; background:rgba(44,170,160,0.12); border:1px solid rgba(44,170,160,0.3); color:#5eead4; cursor:pointer; font-weight:700; font-size:0.78rem; font-family:inherit;">
                        <i class="fa-solid fa-image"></i> رفع صورة
                      </button>
                      <input type="file" #drawerSubtaskImgInput accept="image/*" (change)="onSubtaskDetailFileSelected($event)" style="display:none" />

                      <button type="button" (click)="drawerSubtaskDocInput.click()" style="display:flex; align-items:center; justify-content:center; gap:6px; padding:8px 10px; border-radius:6px; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.3); color:#38bdf8; cursor:pointer; font-weight:700; font-size:0.78rem; font-family:inherit;">
                        <i class="fa-solid fa-file-lines"></i> مستند Word/PDF
                      </button>
                      <input type="file" #drawerSubtaskDocInput accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" (change)="onSubtaskDetailFileSelected($event)" style="display:none" />
                    </div>
                  </div>
                </div>

                <!-- Add New Detailed Subtask Section (In Drawer) -->
                <div class="drawer-card" *ngIf="showNewSubtaskForm">
                  <div class="dc-head"><i class="fa-solid fa-plus-circle"></i> إضافة مهمة فرعية تفصيلية جديدة</div>
                  <div style="display:flex; flex-direction:column; gap:12px;">
                    <div class="fg full">
                      <label class="fg-lbl">عنوان المهمة الفرعية <span class="req">*</span></label>
                      <input type="text" [(ngModel)]="subtaskForm.title" placeholder="أدخل العنوان..." class="w-full st-dialog-input">
                    </div>
                    <div class="fg full">
                      <label class="fg-lbl">الوصف والتفاصيل</label>
                      <textarea [(ngModel)]="subtaskForm.description" placeholder="اكتب المواصفات والتفاصيل..." rows="2" class="w-full st-dialog-textarea"></textarea>
                    </div>
                    <div class="form-grid">
                      <div class="fg">
                        <label class="fg-lbl">الأولوية</label>
                        <app-prime-picker-select
                          [(ngModel)]="subtaskForm.priority"
                          [items]="priorityList"
                          optionLabel="label"
                          optionValue="id"
                          placeholder="اختر الأولوية..."
                        ></app-prime-picker-select>
                      </div>
                      <div class="fg">
                        <label class="fg-lbl">إسناد لموظف</label>
                        <app-prime-picker-select
                          [items]="assignableUsers"
                          optionLabel="name"
                          optionValue="id"
                          optionSubLabel="email"
                          placeholder="+ اختر موظف..."
                          (onChange)="onSubtaskUserSelect($event)"
                        ></app-prime-picker-select>
                      </div>
                    </div>
                    <div class="modal-ft" style="padding:10px 0 0 0; display:flex; justify-content:flex-end; gap:8px;">
                      <button class="btn-cancel" (click)="closeNewSubtaskForm()">إلغاء</button>
                      <button class="btn-save" (click)="saveFullSubtask()" [disabled]="!subtaskForm.title.trim()"><i class="fa-solid fa-check"></i> حفظ المهمة الفرعية</button>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <!-- TAB 2: TASK ACTIVITY HISTORY -->
            <div class="drawer-tab-content" *ngIf="activeDrawerTab === 'history'">
              <div class="history-dialog-container" dir="rtl">

                <div class="history-subhd">
                  <span class="hist-count-pill"><i class="fa-solid fa-list-check"></i> {{ taskActivities.length }} أحداث مسجلة</span>
                  <span class="hist-tip"><i class="fa-solid fa-circle-info"></i> سجل التاريخ الشامل للمهمة الحالية</span>
                </div>

                <div class="activity-timeline-enhanced" *ngIf="taskActivities.length > 0">
                  <div class="act-enhanced-card" *ngFor="let act of taskActivities">
                    <div class="act-icon-box" [style.background]="act.color || '#2caaa0'">
                      <i class="fa-solid" [class]="act.icon || 'fa-clock-rotate-left'"></i>
                    </div>
                    <div class="act-enhanced-content">
                      <div class="act-enhanced-head">
                        <span class="act-title-tag" [style.color]="act.color || '#5eead4'">{{ act.action_title || 'نشاط' }}</span>
                        <span class="act-time-pill"><i class="fa-regular fa-clock"></i> {{ act.created_at | date:'yyyy-MM-dd | hh:mm a' }}</span>
                      </div>
                      <div class="act-enhanced-desc">{{ act.description }}</div>
                      <div class="act-enhanced-footer">
                        <span class="act-author-chip"><i class="fa-solid fa-user"></i> {{ act.user_name || 'النظام' }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="notes-empty" *ngIf="taskActivities.length === 0" style="padding: 40px 0;">
                  <i class="fa-solid fa-history" style="font-size: 2rem; color: var(--violet-light); margin-bottom: 10px;"></i>
                  <p>لا توجد سجلات تغييرات حتى الآن للمهمة الحالية</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- History Audit Log Modal Dialog -->
      <p-dialog
        header="سجل النشاط والتاريخ المفصل للمهمة - {{ selectedTask?.title }}"
        [(visible)]="showHistoryModal"
        [modal]="true"
        [appendTo]="'body'"
        [dismissableMask]="true"
        [style]="{ width: '680px', 'max-width': '95vw' }"
        styleClass="crm-modal"
      >
        <div class="history-dialog-container" dir="rtl">

          <div class="history-subhd">
            <span class="hist-count-pill"><i class="fa-solid fa-list-check"></i> {{ taskActivities.length }} أحداث مسجلة</span>
            <span class="hist-tip"><i class="fa-solid fa-circle-info"></i> يعرض جميع الأنشطة والتعليقات والمرفقات بترتيب زمني</span>
          </div>

          <div class="activity-timeline-enhanced" *ngIf="taskActivities.length > 0">
            <div class="act-enhanced-card" *ngFor="let act of taskActivities">
              <div class="act-icon-box" [style.background]="act.color || '#2caaa0'">
                <i class="fa-solid" [class]="act.icon || 'fa-clock-rotate-left'"></i>
              </div>
              <div class="act-enhanced-content">
                <div class="act-enhanced-head">
                  <span class="act-title-tag" [style.color]="act.color || '#5eead4'">{{ act.action_title || 'نشاط' }}</span>
                  <span class="act-time-pill"><i class="fa-regular fa-clock"></i> {{ act.created_at | date:'yyyy-MM-dd | hh:mm a' }}</span>
                </div>
                <div class="act-enhanced-desc">{{ act.description }}</div>
                <div class="act-enhanced-footer">
                  <span class="act-author-chip"><i class="fa-solid fa-user"></i> {{ act.user_name || 'النظام' }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="notes-empty" *ngIf="taskActivities.length === 0" style="padding: 40px 0;">
            <i class="fa-solid fa-history" style="font-size: 2rem; color: var(--violet-light); margin-bottom: 10px;"></i>
            <p>لا توجد سجلات تغييرات حتى الآن للمهمة الحالية</p>
          </div>
        </div>
      </p-dialog>

      <!-- Subtask View & Edit Detail Modal Dialog -->
      <p-dialog
        [header]="'تفاصيل المهمة الفرعية - ' + (selectedSubtask?.title || '')"
        [(visible)]="showSubtaskDetailModal"
        [modal]="true"
        [appendTo]="'body'"
        [dismissableMask]="true"
        [style]="{ width: '600px', maxWidth: '95vw' }"
        styleClass="custom-dark-dialog"
      >
        <div class="subtask-detail-modal-body" *ngIf="selectedSubtask" dir="rtl" style="display:flex; flex-direction:column; gap:16px; padding-top:8px;">

          <!-- Title & Priority Header Card -->
          <div class="st-hd-card" style="background:rgba(44,170,160,0.06); padding:16px 18px; border-radius: 8px; border:1px solid rgba(44,170,160,0.2); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <h4 style="margin:0 0 6px 0; font-size:1.05rem; font-weight:800; color:var(--text);">{{ selectedSubtask.title }}</h4>
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="priority-badge" [class]="'pb-' + (selectedSubtask.priority || 'medium')">
                  <i class="fa-solid fa-bolt"></i> {{ (selectedSubtask.priority || 'medium') | uppercase }}
                </span>
                <span
                  style="font-size:0.75rem; font-weight:800; padding:3px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;"
                  [style.background]="getSubtaskStatusBg(selectedSubtask.status)"
                  [style.color]="getSubtaskStatusColor(selectedSubtask.status)"
                >
                  <i class="fa-solid" [ngClass]="getSubtaskStatusIcon(selectedSubtask.status)"></i>
                  {{ getSubtaskStatusLabel(selectedSubtask.status) }}
                </span>
              </div>
            </div>
            <button
              class="ps-step"
              [class.active]="isSubtaskCompleted(selectedSubtask)"
              (click)="toggleSubtaskStatus(selectedTask, selectedSubtask, $event)"
              style="padding:8px 16px; border-radius: 8px; border:none; cursor:pointer; font-weight:700; display:inline-flex; align-items:center; gap:6px;"
            >
              <i class="fa-solid" [class.fa-check-double]="isSubtaskCompleted(selectedSubtask)" [class.fa-circle]="!isSubtaskCompleted(selectedSubtask)"></i>
              {{ isSubtaskCompleted(selectedSubtask) ? 'مكتملة' : 'إكمال المهمة' }}
            </button>
          </div>

          <!-- Description Section (الوصف أولاً) -->
          <div class="drawer-card" *ngIf="selectedSubtask.description || selectedSubtask.scope" style="border:1px solid rgba(44,170,160,0.25); background:rgba(44,170,160,0.04);">
            <div class="dc-head"><i class="fa-solid fa-file-lines" style="color:var(--violet-light);"></i> الوصف والمواصفات التفصيلية</div>
            <div class="dc-body scope-text" style="font-size:0.9rem; line-height:1.7; white-space:pre-wrap;">{{ selectedSubtask.description || selectedSubtask.scope }}</div>
          </div>

          <!-- Pipeline Stages Selector in Modal -->
          <div class="drawer-card pipeline-card" *ngIf="!isClient()" style="margin:0; padding:12px; border-radius:8px; background:rgba(255,255,255,0.02); border:1px solid var(--border);">
            <div class="dc-head" style="font-size:0.8rem; margin-bottom:8px;"><i class="fa-solid fa-bars-progress"></i> تحديد المرحلة التشغيلية الحالية للمهمة الفرعية:</div>
            <div class="ps-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap:6px;">
              <button
                *ngFor="let col of columns"
                type="button"
                class="ps-step"
                [class.active]="selectedSubtask.status === col.key"
                [style.borderColor]="selectedSubtask.status === col.key ? col.color : 'transparent'"
                (click)="updateSubtaskStage(selectedTask, selectedSubtask, col.key, $event)"
                style="font-size:0.75rem; padding:6px 8px; border-radius:6px; cursor:pointer;"
              >
                <span class="ps-dot" [style.background]="col.color"></span>
                <span class="ps-name">{{ col.title }}</span>
                <i class="fa-solid fa-check ps-check" *ngIf="selectedSubtask.status === col.key"></i>
              </button>
            </div>
          </div>

          <!-- Assigned Team Section -->
          <div class="drawer-card">
            <div class="dc-head"><i class="fa-solid fa-user-plus"></i> الموظفون المكلفون بالمهمة الفرعية</div>
            <div class="team-chips-grid" style="display:flex; flex-wrap:wrap; gap:8px;">
              <div class="team-chip-card" *ngFor="let u of (selectedSubtask.users || [])">
                <div class="tc-av">{{ isClient() ? 'م' : u.name?.charAt(0) }}</div>
                <div class="tc-info">
                  <span class="tc-name">{{ isClient() ? 'مسؤول في النظام' : u.name }}</span>
                  <small class="tc-role">{{ isClient() ? 'مسؤول في النظام' : (u.email || 'عضو الفريق') }}</small>
                </div>
              </div>
              <div class="notes-empty" *ngIf="!(selectedSubtask.users || []).length" style="padding:4px 0;">
                لا يوجد موظف مكلف حالياً بهذه المهمة الفرعية
              </div>
            </div>
          </div>

          <!-- Subtask Attachments Grid & Upload -->
          <div class="drawer-card">
            <div class="dc-head"><i class="fa-solid fa-paperclip"></i> المرفقات والصور للمهمة الفرعية</div>
            <!-- Subtask Images (if any) -->
            <div *ngIf="getSubtaskImages(selectedSubtask).length > 0" style="margin-bottom:10px;">
              <div style="font-size:0.75rem; font-weight:700; color:var(--text-2); margin-bottom:6px;"><i class="fa-solid fa-image"></i> الصور المرفقة:</div>
              <div class="att-grid">
                <div *ngFor="let att of getSubtaskImages(selectedSubtask)" class="att-item">
                  <div class="att-img-wrap">
                    <img
                      [src]="getFileUrl(att)"
                      class="att-img"
                      (click)="expandImage(getFileUrl(att), $event)"
                      (error)="handleImageError($event)"
                      alt="مرفق"
                    />
                    <button class="att-del-btn" (click)="deleteSubtaskAttachment(selectedSubtask, att, $event)" title="حذف المرفق">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Subtask Documents (if any) -->
            <div *ngIf="getSubtaskDocuments(selectedSubtask).length > 0" style="margin-bottom:10px;">
              <div style="font-size:0.75rem; font-weight:700; color:var(--text-2); margin-bottom:6px;"><i class="fa-solid fa-file-lines"></i> المستندات والملفات:</div>
              <div class="docs-list-grid">
                <div 
                  *ngFor="let att of getSubtaskDocuments(selectedSubtask)" 
                  class="doc-attachment-card"
                  [class.card-pdf]="isPdf(att)"
                  [class.card-word]="isWord(att)"
                  [class.card-excel]="isExcel(att)"
                  (click)="openFileUrl(getFileUrl(att), $event)"
                >
                  <div class="doc-icon-container">
                    <i [class]="getFileIconClass(att)"></i>
                    <span class="doc-type-pill">{{ getFileExtension(att) }}</span>
                  </div>
                  <div class="doc-info-container">
                    <div class="doc-title" [title]="att.file_name || att.name || 'مستند'">{{ att.file_name || att.name || 'مستند' }}</div>
                    <div class="doc-meta-row">
                      <span class="doc-meta-badge">{{ getFileMetaLabel(att) }}</span>
                    </div>
                  </div>
                  <div class="doc-actions-container" (click)="$event.stopPropagation()">
                    <a [href]="getDownloadUrl(att)" target="_blank" download class="btn-doc-action btn-download" title="تحميل">
                      <i class="fa-solid fa-download"></i>
                    </a>
                    <button type="button" class="btn-doc-action btn-del" (click)="deleteSubtaskAttachment(selectedSubtask, att, $event)" title="حذف">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Subtask File Upload Zone -->
            <div class="upload-zone-modern" (click)="subtaskDetailFileInput.click()">
              <input type="file" #subtaskDetailFileInput (change)="onSubtaskDetailFileSelected($event)" style="display:none" />
              <div class="uz-icon"><i class="fa-solid fa-cloud-arrow-up"></i></div>
              <div class="uz-text">
                <strong>اضغط لرفع صورة أو مستند للمهمة الفرعية الحالية</strong>
                <small>يدعم جميع أنواع الصور والملفات</small>
              </div>
            </div>
          </div>

        </div>
      </p-dialog>

      <!-- ── SUBTASK CREATION SIDE DRAWER (إضافة مهمة فرعية جديدة من الجانب) ── -->
      <div class="drawer-backdrop" *ngIf="showSubtaskModal" (click)="closeSubtaskModal()">
        <div class="detail-drawer glass-panel" (click)="$event.stopPropagation()" style="width: 580px;">
          <!-- Drawer Header -->
          <div class="drawer-hd">
            <div class="drawer-hd-left">
              <div class="drawer-task-av">
                <i class="fa-solid fa-code-branch"></i>
              </div>
              <div class="drawer-hd-text">
                <div class="drawer-title">إضافة مهمة فرعية جديدة</div>
                <div class="drawer-meta">مرتبطة بالمهمة الرئيسية: {{ selectedTask?.title }}</div>
              </div>
            </div>
            <button type="button" class="icon-action-btn" (click)="closeSubtaskModal()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Drawer Body -->
          <div class="drawer-body">
            <!-- Title -->
            <div class="fg full">
              <label class="fg-lbl" style="font-weight:700; font-size:0.85rem; margin-bottom:4px; display:block;"><i class="fa-solid fa-heading" style="color:var(--violet-light)"></i> عنوان المهمة الفرعية <span class="req" style="color:#f43f5e">*</span></label>
              <input type="text" [(ngModel)]="subtaskForm.title" placeholder="أدخل اسم وعنوان المهمة الفرعية..." class="w-full st-dialog-input">
            </div>

            <!-- Description -->
            <div class="fg full">
              <label class="fg-lbl" style="font-weight:700; font-size:0.85rem; margin-bottom:4px; display:block;"><i class="fa-solid fa-file-lines" style="color:var(--violet-light)"></i> الوصف والتفاصيل</label>
              <textarea [(ngModel)]="subtaskForm.description" placeholder="أدخل تفاصيل ومواصفات هذه المهمة الفرعية..." rows="3" class="w-full st-dialog-textarea"></textarea>
            </div>

            <!-- Priority & Assign Grid -->
            <div class="form-grid">
              <!-- Priority Selector -->
              <div class="fg">
                <label class="fg-lbl" style="font-weight:700; font-size:0.85rem; margin-bottom:4px; display:block;"><i class="fa-solid fa-bolt" style="color:var(--amber)"></i> الأولوية</label>
                <app-prime-picker-select
                  [(ngModel)]="subtaskForm.priority"
                  [items]="priorityList"
                  optionLabel="label"
                  optionValue="id"
                  placeholder="اختر الأولوية..."
                ></app-prime-picker-select>
              </div>

              <!-- Employee Assign Dropdown -->
              <div class="fg">
                <label class="fg-lbl" style="font-weight:700; font-size:0.85rem; margin-bottom:4px; display:block;"><i class="fa-solid fa-user-plus" style="color:var(--teal)"></i> إسناد لموظف</label>
                <app-prime-picker-select
                  [items]="assignableUsers"
                  optionLabel="name"
                  optionValue="id"
                  optionSubLabel="email"
                  placeholder="+ اختر موظف..."
                  (onChange)="onSubtaskUserSelect($event)"
                ></app-prime-picker-select>
              </div>
            </div>

            <!-- Selected Assignees Chips -->
            <div class="subtask-assigned-chips" *ngIf="subtaskForm.user_ids.length" style="display:flex; flex-wrap:wrap; gap:6px;">
              <span class="tc-chip" *ngFor="let uid of subtaskForm.user_ids" style="background:rgba(44,170,160,0.15); color:#5eead4; padding:4px 10px; border-radius:8px; font-size:0.75rem; display:inline-flex; align-items:center; gap:6px;">
                <i class="fa-solid fa-user"></i> {{ getUserName(uid) }}
                <i class="fa-solid fa-xmark remove-chip" (click)="removeSubtaskUser(uid)" style="cursor:pointer; color:#f43f5e"></i>
              </span>
            </div>

            <!-- File Upload -->
            <div class="fg full">
              <label class="fg-lbl" style="font-weight:700; font-size:0.82rem; margin-bottom:4px; display:block;"><i class="fa-solid fa-image" style="color:var(--cyan)"></i> صورة أو مرفق المهمة الفرعية</label>
              <div class="upload-zone-modern" (click)="stFileInput.click()">
                <input type="file" #stFileInput (change)="onSubtaskFileSelected($event)" style="display:none" />
                <div class="uz-icon"><i class="fa-solid fa-cloud-arrow-up"></i></div>
                <div class="uz-text">
                  <strong *ngIf="!subtaskForm.file">اضغط لرفع صورة أو مرفق للمهمة الفرعية</strong>
                  <strong *ngIf="subtaskForm.file" class="teal" style="color:#2dd4bf">{{ subtaskForm.file.name }}</strong>
                  <small>يدعم جميع أنواع الصور والملفات</small>
                </div>
              </div>
              <div class="st-img-preview" *ngIf="subtaskFilePreview" style="margin-top:10px; text-align:center;">
                <img [src]="subtaskFilePreview" style="max-height:120px; border-radius: 8px; border:1px solid rgba(44,170,160,0.3);" alt="Preview">
              </div>
            </div>

            <!-- Footer Actions -->
            <div style="display:flex; justify-content:flex-end; gap:10px; border-top:1px solid rgba(255,255,255,0.08); padding-top:16px; margin-top:10px;">
              <button type="button" class="btn-cancel" (click)="closeSubtaskModal()">إلغاء</button>
              <button type="button" class="btn-save" (click)="saveFullSubtask()" [disabled]="!subtaskForm.title.trim()">
                <i class="fa-solid fa-check"></i> حفظ المهمة الفرعية
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ── CREATE TASK SIDE DRAWER (إنشاء مهمة جديدة من الجانب) ── -->
      <div class="drawer-backdrop" *ngIf="showCreateModal" (click)="closeCreateModal()">
        <div class="detail-drawer glass-panel" (click)="$event.stopPropagation()" style="width: 620px;">
          <!-- Drawer Header -->
          <div class="drawer-hd">
            <div class="drawer-hd-left">
              <div class="drawer-task-av">
                <i class="fa-solid" [class.fa-plus]="!isEditingTask" [class.fa-pen-to-square]="isEditingTask"></i>
              </div>
              <div class="drawer-hd-text">
                <div class="drawer-title">{{ isEditingTask ? 'تعديل بيانات وأسعار المهمة' : 'إنشاء مهمة جديدة' }}</div>
                <div class="drawer-meta">{{ isEditingTask ? 'تعديل الأسعار والمواصفات وربطها بالصفقات والحسابات' : 'إضافة وتسعير وتكليف مهمة في النظام' }}</div>
              </div>
            </div>
            <button type="button" class="icon-action-btn" (click)="closeCreateModal()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Drawer Body Form -->
          <div class="drawer-body">
            <form [formGroup]="taskForm" (ngSubmit)="saveTask()">
              <div class="form-grid">

                <div class="fg full">
                  <label>عنوان المهمة <span class="req">*</span></label>
                  <input type="text" pInputText formControlName="title" placeholder="مثال: تصميم 10 فيديو ريلز للحملة..." />
                </div>

                <!-- Standalone Task Option -->
                <div class="fg full" style="background:rgba(44,170,160,0.06); border:1px solid rgba(44,170,160,0.25); border-radius: 8px; padding:12px;">
                  <label style="display:flex; align-items:center; gap:8px; cursor:pointer; color:#fff; font-weight:700; margin:0;">
                    <input type="checkbox" formControlName="is_standalone" style="accent-color:var(--violet); width:18px; height:18px;" />
                    <span>مهمة مباشرة ومستقلة بدون صفقة (Standalone Task)</span>
                  </label>
                  <small style="display:block; color:var(--text-3); font-size:0.75rem; margin-top:4px;">
                    يمكن تكليف الموظف بهذه المهمة مباشرة دون ربطها بعقد صفقة محدد.
                  </small>
                </div>

                <div class="fg" *ngIf="!taskForm.get('is_standalone')?.value">
                  <label>الصفقة المرتبطة</label>
                  <app-prime-picker-select
                    formControlName="deal_id"
                    [items]="deals"
                    optionLabel="title"
                    optionValue="id"
                    placeholder="اختر الصفقة..."
                  ></app-prime-picker-select>
                </div>

                <!-- Direct Assignee for standalone or general task -->
                <div class="fg" *ngIf="taskForm.get('is_standalone')?.value">
                  <label>الموظف المكلف بالمهمة مباشرة</label>
                  <app-prime-picker-select
                    formControlName="assigned_to"
                    [items]="employeeUsers"
                    optionLabel="name"
                    optionValue="id"
                    placeholder="اختر الموظف المسؤول..."
                  ></app-prime-picker-select>
                </div>

                <div class="fg">
                  <label>القسم</label>
                  <app-prime-picker-select
                    formControlName="department_id"
                    [items]="departments"
                    optionLabel="name"
                    optionValue="id"
                    placeholder="اختر القسم..."
                  ></app-prime-picker-select>
                </div>

                <div class="fg" *ngIf="isAdmin()">
                  <label>سعر العميل / قيمة المهمة (ج.م) (اختياري)</label>
                  <input type="number" pInputText formControlName="client_price" (input)="computeMargin()" placeholder="0 (اختياري)..." />
                </div>

                <div class="fg" *ngIf="isAdmin()">
                  <label>تكلفة الموظف (ج.م) (اختياري)</label>
                  <input type="number" pInputText formControlName="employee_price" (input)="computeMargin()" placeholder="0 (اختياري)..." />
                </div>

                <div class="fg full margin-preview" *ngIf="isAdmin() && computedMarginVal > 0">
                  <i class="fa-solid fa-chart-line"></i>
                  هامش أرباح الشركة: <strong>+{{ computedMarginVal | number:'1.2-2' }} ج.م</strong>
                </div>

                <!-- Dynamic Department Dates -->
                <div class="fg full" style="background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius: 8px; padding:12px;">
                  <div style="font-weight:700; color:var(--violet-light); font-size:0.84rem; margin-bottom:8px;">
                    <i class="fa-solid fa-calendar-days"></i> مواعيد تنفيذ وتسليم المهمة
                  </div>

                  <!-- Photography & Editing -->
                  <div *ngIf="isCreateTaskPhotoDept()" style="display:flex; flex-direction:column; gap:8px;">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer; color:#fff; font-size:0.82rem;">
                      <input type="checkbox" formControlName="dates_not_specified" style="accent-color:var(--violet);" />
                      <span>لم يتم تحديد المواعيد بعد</span>
                    </label>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;" *ngIf="!taskForm.get('dates_not_specified')?.value">
                      <div class="form-group">
                        <label style="font-size:0.75rem; color:var(--text-2);">تاريخ التصوير</label>
                        <input type="date" pInputText formControlName="shooting_date" />
                      </div>
                      <div class="form-group">
                        <label style="font-size:0.75rem; color:var(--text-2);">تاريخ التسليم</label>
                        <input type="date" pInputText formControlName="delivery_date" />
                      </div>
                    </div>
                  </div>

                  <!-- Social Media -->
                  <div *ngIf="isCreateTaskSocialDept()" style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
                    <div class="form-group">
                      <label style="font-size:0.75rem; color:var(--text-2);">تاريخ بداية التنفيذ</label>
                      <input type="date" pInputText formControlName="start_date" />
                    </div>
                    <div class="form-group">
                      <label style="font-size:0.75rem; color:var(--text-2);">تاريخ النهاية</label>
                      <input type="date" pInputText formControlName="end_date" />
                    </div>
                  </div>

                  <!-- General / Other -->
                  <div *ngIf="!isCreateTaskPhotoDept() && !isCreateTaskSocialDept()" class="form-group">
                    <label style="font-size:0.75rem; color:var(--text-2);">تاريخ الاستحقاق والتسليم (Due Date)</label>
                    <input type="date" pInputText formControlName="due_date" />
                  </div>
                </div>

                <!-- Multi-file Attachments Upload -->
                <div class="fg full">
                  <label>مرفقات وصور المهمة (يمكن رفع أكثر من ملف)</label>
                  <input type="file" multiple (change)="onCreateTaskFilesSelected($event)" style="padding:8px; background:var(--bg-input); border:1px solid var(--border); border-radius:var(--r); color:var(--text-2); font-size:0.82rem; width:100%; box-sizing:border-box;" />
                  <div *ngIf="createTaskFiles.length > 0" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;">
                    <span *ngFor="let f of createTaskFiles; let fIdx = index" style="background:rgba(44,170,160,0.15); color:var(--violet-light); border:1px solid rgba(44,170,160,0.3); padding:3px 8px; border-radius:6px; font-size:0.74rem; display:inline-flex; align-items:center; gap:6px;">
                      <i class="fa-solid fa-paperclip"></i> {{ f.name }}
                      <i class="fa-solid fa-xmark" (click)="removeCreateTaskFile(fIdx)" style="cursor:pointer; color:#f87171;"></i>
                    </span>
                  </div>
                </div>

                <div class="fg">
                  <label>الحالة</label>
                  <app-prime-picker-select
                    formControlName="status"
                    [items]="statusList"
                    optionLabel="label"
                    optionValue="id"
                    placeholder="اختر الحالة..."
                  ></app-prime-picker-select>
                </div>

                <div class="fg">
                  <label>الأولوية</label>
                  <app-prime-picker-select
                    formControlName="priority"
                    [items]="priorityList"
                    optionLabel="label"
                    optionValue="id"
                    placeholder="اختر الأولوية..."
                  ></app-prime-picker-select>
                </div>

                <div class="fg full">
                  <label>الوصف والمواصفات (Scope)</label>
                  <textarea pTextarea formControlName="scope" rows="3" placeholder="اكتب تفاصيل ومطلوبات المهمة..."></textarea>
                </div>

              </div>

              <div style="display:flex; justify-content:flex-end; gap:10px; border-top:1px solid rgba(255,255,255,0.08); padding-top:16px; margin-top:20px;">
                <button type="button" class="btn-cancel" (click)="closeCreateModal()">إلغاء</button>
                <button type="submit" class="btn-save" [disabled]="taskForm.invalid || loading">
                  <i class="fa-solid fa-floppy-disk"></i>
                  {{ loading ? 'جاري الحفظ...' : (isEditingTask ? 'حفظ تعديلات المهمة' : 'إنشاء المهمة') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- ── CLIENT REVISION SIDE DRAWER (طلب تعديلات العميل من الجانب) ── -->
      <div class="drawer-backdrop" *ngIf="showRevisionModal" (click)="closeRevisionModal()">
        <div class="detail-drawer glass-panel" (click)="$event.stopPropagation()" style="width: 520px;">
          <!-- Drawer Header -->
          <div class="drawer-hd">
            <div class="drawer-hd-left">
              <div class="drawer-task-av" style="background:linear-gradient(135deg, var(--amber), #d97706)">
                <i class="fa-solid fa-pen-to-square"></i>
              </div>
              <div class="drawer-hd-text">
                <div class="drawer-title">طلب تعديلات من العميل</div>
                <div class="drawer-meta">كتابة الملاحظات المطلوب تنفيذها</div>
              </div>
            </div>
            <button type="button" class="icon-action-btn" (click)="closeRevisionModal()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Drawer Body -->
          <div class="drawer-body">
            <p style="font-size:0.88rem; color:var(--text-2); margin-bottom:14px; line-height:1.6;">يرجى كتابة التعديلات والملاحظات المطلوبة على المهمة ليقوم فريق العمل بتنفيذها فوراً:</p>
            <div class="fg full" style="margin-bottom:16px;">
              <label class="fg-lbl" style="font-weight:700; font-size:0.85rem; margin-bottom:6px; display:block;"><i class="fa-solid fa-pen-to-square" style="color:var(--amber)"></i> تفاصيل التعديل المطلوب <span style="color:var(--rose)">*</span></label>
              <textarea [(ngModel)]="revisionNotes" pInputTextarea rows="4" placeholder="مثال: يرجى تعديل الألوان في التصميم وتغيير الشعار في الصورة الثانية..." style="width:100%; border-radius: 8px; padding:12px; background:var(--bg-input); border:1px solid var(--border); color:var(--text); font-family:inherit; outline:none;"></textarea>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:10px; border-top:1px solid rgba(255,255,255,0.08); padding-top:16px;">
              <button type="button" class="btn-cancel" (click)="closeRevisionModal()">إلغاء</button>
              <button type="button" class="btn-save" style="background:linear-gradient(135deg, var(--amber), #d97706); box-shadow:0 4px 16px rgba(245,158,11,0.35);" [disabled]="!revisionNotes.trim()" (click)="submitRevisionByClient()">
                <i class="fa-solid fa-paper-plane"></i> إرسال طلب التعديل
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ── LIGHTBOX ────────────────────────────────────────────── -->
      <div class="lightbox" *ngIf="expandedImageUrl" (click)="expandedImageUrl = null">
        <div class="lb-modal-wrapper" (click)="$event.stopPropagation()">
          <img [src]="expandedImageUrl" alt="معاينة المرفق" (error)="handleImageError($event)" />
          <div class="lb-toolbar-bottom">
            <a [href]="getDownloadUrl(expandedImageUrl)" target="_blank" download class="btn-lb-action btn-lb-download" title="تحميل الصورة بالجودة الأصلية الكاملة">
              <i class="fa-solid fa-download"></i> تحميل بالجودة الأصلية
            </a>
            <a [href]="expandedImageUrl" target="_blank" class="btn-lb-action" title="فتح الصورة كاملة في نافذة جديدة">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> فتح بنافذة جديدة
            </a>
            <button type="button" class="btn-lb-action btn-lb-close-txt" (click)="expandedImageUrl = null">
              <i class="fa-solid fa-xmark"></i> إغلاق
            </button>
          </div>
        </div>
        <button class="lb-close" (click)="expandedImageUrl = null" title="إغلاق"><i class="fa-solid fa-xmark"></i></button>
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Inter','Cairo',sans-serif; }

    /* PRIMENG UNIVERSAL TOOLBAR */
    .prime-board-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px 20px;
      margin-bottom: 24px;
      border-radius: var(--r-xl, 20px);
      background: var(--bg-card, rgba(18,18,30,0.7));
      border: 1px solid var(--border, rgba(255,255,255,0.1));
      backdrop-filter: blur(16px);
      box-shadow: var(--shadow-sm);
    }
    .toolbar-search-box {
      position: relative;
      flex: 1;
      min-width: 260px;
    }
    .toolbar-search-box .search-icon {
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--violet, #5eead4);
      font-size: 0.95rem;
      pointer-events: none;
    }
    .toolbar-search-input {
      width: 100%;
      padding: 11px 42px 11px 38px;
      border-radius: 8px;
      background: rgba(255,255,255,0.04);
      border: 1px solid var(--border, rgba(255,255,255,0.1));
      color: #fff;
      font-size: 0.88rem;
      font-weight: 600;
      font-family: inherit;
      outline: none;
      transition: all 0.2s ease;
    }
    .toolbar-search-input:focus {
      border-color: var(--violet, #2caaa0);
      box-shadow: 0 0 0 3px rgba(44,170,160,0.2);
    }
    .btn-clear-search {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--text-3);
      cursor: pointer;
      padding: 4px;
      font-size: 0.85rem;
    }
    /* TICKET TYPE SEGMENTED CONTROL */
    .ticket-type-segmented-control {
      display: inline-flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.05);
      padding: 4px;
      border-radius: 12px;
      border: 1px solid var(--border, rgba(255, 255, 255, 0.1));
      gap: 4px;
    }
    .type-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 14px;
      border-radius: 9px;
      border: none;
      background: transparent;
      color: var(--text-2, rgba(255, 255, 255, 0.7));
      font-size: 0.85rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      white-space: nowrap;
    }
    .type-tab-btn:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.08);
    }
    .type-tab-btn.active {
      background: linear-gradient(135deg, #2caaa0 0%, #8b5cf6 100%);
      color: #fff !important;
      box-shadow: 0 2px 10px rgba(44, 170, 160, 0.4);
    }
    .type-tab-btn .tab-count {
      display: inline-block;
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
      background: rgba(255, 255, 255, 0.15);
      color: inherit;
    }
    .type-tab-btn.active .tab-count {
      background: rgba(255, 255, 255, 0.28);
      color: #fff;
    }
    :host-context(body.light-theme) .ticket-type-segmented-control {
      background: #f1f5f9;
      border-color: #cbd5e1;
    }
    :host-context(body.light-theme) .type-tab-btn {
      color: #475569;
    }
    :host-context(body.light-theme) .type-tab-btn:hover {
      color: #0f172a;
      background: #e2e8f0;
    }
    :host-context(body.light-theme) .type-tab-btn.active {
      color: #fff !important;
    }

    .toolbar-actions-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .btn-trigger-filters {
      padding: 11px 22px;
      border-radius: 8px;
      background: linear-gradient(135deg, #2caaa0 0%, #8b5cf6 100%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #ffffff !important;
      font-size: 0.9rem;
      font-weight: 800;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      transition: all 0.25s ease;
      box-shadow: 0 4px 18px rgba(44, 170, 160, 0.4);
    }
    .btn-trigger-filters:hover {
      background: linear-gradient(135deg, #1a756e 0%, #7c3aed 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(44, 170, 160, 0.6);
    }
    .btn-trigger-filters.has-active {
      background: linear-gradient(135deg, #1a756e 0%, #7c3aed 100%);
      border-color: rgba(255, 255, 255, 0.4);
      box-shadow: 0 6px 22px rgba(124, 58, 237, 0.5);
    }
    .btn-trigger-filters .icon-sliders {
      color: #ffffff;
      font-size: 1rem;
    }
    .btn-trigger-filters .active-badge {
      background: #ffffff;
      color: #1a756e;
      font-size: 0.78rem;
      font-weight: 900;
      padding: 2px 9px;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }

    /* CENTERED FILTER MODAL (نافذة الفلاتر المنبثقة المركزية) */
    .filter-drawer-overlay {
      position: fixed;
      inset: 0;
      z-index: 100000;
      background: rgba(9, 9, 24, 0.7);
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 24px;
      direction: rtl;
      box-sizing: border-box;
    }
    .filter-drawer-content {
      width: 480px;
      max-width: 95vw;
      height: auto;
      max-height: 90vh;
      border-radius: 8px;
      background: linear-gradient(165deg, rgba(15, 16, 38, 0.98) 0%, rgba(8, 9, 24, 0.99) 100%);
      border: 1px solid rgba(44, 170, 160, 0.28);
      display: flex;
      flex-direction: column;
      animation: modalFadeInScale 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 25px 70px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(44, 170, 160, 0.15);
      overflow: hidden;
      margin: auto;
      position: relative;
    }
    :host-context(body.light-theme) .filter-drawer-content {
      background: #ffffff !important;
      border: 1px solid rgba(44, 170, 160, 0.2) !important;
      box-shadow: 0 25px 70px rgba(15, 23, 42, 0.2) !important;
    }
    .drawer-header {
      padding: 20px 24px;
      border-bottom: 1px solid var(--border, rgba(255, 255, 255, 0.1));
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .dh-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.05rem;
      font-weight: 800;
      color: #fff;
    }
    .dh-title .icon-violet {
      color: var(--violet, #5eead4);
    }
    .btn-close-drawer {
      background: rgba(255,255,255,0.06);
      border: 1px solid var(--border, rgba(255,255,255,0.1));
      color: var(--text-2, #94a3b8);
      width: 36px;
      height: 36px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }
    .btn-close-drawer:hover {
      background: rgba(239,68,68,0.2);
      color: #f87171;
    }
    .drawer-filters-body {
      padding: 24px;
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .filter-group-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .filter-label {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--violet-light, #5eead4);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .drawer-footer-actions {
      padding: 16px 24px;
      border-top: 1px solid var(--border, rgba(255, 255, 255, 0.1));
      display: flex;
      gap: 12px;
    }
    .btn-apply-filters {
      flex: 1;
      padding: 12px;
      border-radius: 8px;
      background: linear-gradient(135deg, #2caaa0, #1a756e);
      color: #fff;
      font-size: 0.88rem;
      font-weight: 800;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 16px rgba(44,170,160,0.35);
      transition: all 0.2s ease;
    }
    .btn-apply-filters:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(44,170,160,0.5);
    }
    .btn-clear-drawer {
      padding: 12px 18px;
      border-radius: 8px;
      background: rgba(255,255,255,0.06);
      border: 1px solid var(--border, rgba(255,255,255,0.1));
      color: var(--text-2, #cbd5e1);
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-clear-drawer:hover {
      background: rgba(239,68,68,0.15);
      color: #f87171;
    }
    ::ng-deep .prime-luxury-dropdown {
      width: 100% !important;
      background: rgba(255,255,255,0.04) !important;
      border: 1px solid var(--border, rgba(255,255,255,0.1)) !important;
      border-radius: 8px !important;
      transition: all 0.2s ease !important;
    }
    ::ng-deep .prime-luxury-dropdown:hover,
    ::ng-deep .prime-luxury-dropdown.p-inputwrapper-focus {
      border-color: var(--violet, #2caaa0) !important;
      box-shadow: 0 0 0 3px rgba(44,170,160,0.2) !important;
    }
    ::ng-deep .prime-luxury-dropdown .p-dropdown-label {
      padding: 9px 14px !important;
      font-size: 0.84rem !important;
      font-weight: 700 !important;
      color: #fff !important;
      font-family: inherit !important;
    }
    ::ng-deep .prime-luxury-dropdown .p-dropdown-trigger {
      width: 2.5rem !important;
      color: var(--violet-light, #5eead4) !important;
    }
    ::ng-deep .p-dropdown-panel,
    ::ng-deep .p-connected-overlay,
    ::ng-deep body > .p-dropdown-panel {
      background: #0f0f1e !important;
      border: 1px solid var(--border, rgba(255,255,255,0.12)) !important;
      border-radius: 8px !important;
      box-shadow: 0 20px 60px rgba(0,0,0,0.8) !important;
      backdrop-filter: none !important;
      z-index: 999999 !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-header {
      background: rgba(15,15,30,0.95) !important;
      border-bottom: 1px solid var(--border, rgba(255,255,255,0.1)) !important;
      padding: 10px 12px !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-filter-container {
      position: relative !important;
      width: 100% !important;
      margin: 0 !important;
      display: block !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-filter {
      width: 100% !important;
      background: rgba(255,255,255,0.06) !important;
      border: 1px solid var(--border, rgba(255,255,255,0.15)) !important;
      color: #ffffff !important;
      border-radius: 8px !important;
      padding: 8px 36px 8px 14px !important;
      font-size: 0.84rem !important;
      font-family: inherit !important;
      box-shadow: none !important;
    }
    :host-context(body.light-theme) ::ng-deep .p-dropdown-panel .p-dropdown-filter {
      background: #f8fafc !important;
      border-color: #cbd5e1 !important;
      color: #0f172a !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-filter-icon {
      position: absolute !important;
      right: 12px !important;
      left: auto !important;
      top: 50% !important;
      margin-top: 0 !important;
      transform: translateY(-50%) !important;
      color: #5eead4 !important;
      font-size: 0.9rem !important;
      pointer-events: none !important;
      z-index: 5 !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-items .p-dropdown-item {
      padding: 10px 14px !important;
      color: #cbd5e1 !important;
      font-size: 0.84rem !important;
      font-weight: 600 !important;
      border-radius: 8px !important;
      margin: 2px 6px !important;
      transition: all 0.15s ease !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-items .p-dropdown-item:hover,
    ::ng-deep .p-dropdown-panel .p-dropdown-items .p-dropdown-item.p-highlight {
      background: rgba(44,170,160,0.2) !important;
      color: #ffffff !important;
    }
    .btn-reset-filters {
      padding: 9px 16px;
      border-radius: 8px;
      background: rgba(239,68,68,0.12);
      border: 1px solid rgba(239,68,68,0.3);
      color: #f87171;
      font-size: 0.82rem;
      font-weight: 800;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
    }
    .btn-reset-filters:hover {
      background: rgba(239,68,68,0.22);
      transform: translateY(-1px);
    }

    /* ── SHELL ──────────────────────────────────────────────────── */
    .tb-shell {
      padding: 0;
      height: calc(100vh - var(--nav-h) - 64px);
      display: flex;
      flex-direction: column;
      background: var(--bg);
      background-image: var(--bg-gradient);
      background-attachment: fixed;
      overflow: hidden;
    }

    /* ── HEADER ─────────────────────────────────────────────────── */
    .tb-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 20px; gap: 16px; flex-wrap: wrap; flex-shrink: 0;
    }
    .tb-header-left { display: flex; align-items: center; gap: 14px; }
    .tb-icon-badge {
      width: 46px; height: 46px; border-radius: 8px;
      background: linear-gradient(135deg, var(--violet), var(--teal));
      display: flex; align-items: center; justify-content: center;
      font-size: 1.1rem; color: #fff;
      box-shadow: 0 0 24px var(--violet-glow);
      flex-shrink: 0;
    }
    .tb-header-left h2 {
      font-size: 1.35rem; font-weight: 800; color: var(--text, #fff);
      letter-spacing: -0.3px; margin: 0;
    }
    .tb-header-left p { color: var(--text-2); font-size: 0.82rem; margin: 0; }
    .tb-header-right { display: flex; align-items: center; gap: 12px; }
    .tb-stats { display: flex; gap: 8px; }
    .stat-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 5px 12px; border-radius: 8px;
      background: rgba(255,255,255,0.04);
      border: 1px solid var(--border);
      font-size: 0.76rem; font-weight: 600; color: var(--text-2);
    }
    .stat-pill.emerald { color: var(--emerald-light, #10b981); border-color: rgba(16,185,129,0.2); }
    .btn-new-task {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 10px 20px; border-radius: 8px; border: none;
      background: linear-gradient(135deg, var(--violet), var(--violet-2));
      color: #fff; font-weight: 700; font-size: 0.86rem;
      cursor: pointer; transition: all 0.25s;
      box-shadow: 0 4px 20px var(--violet-glow);
      font-family: inherit;
    }
    .btn-new-task:hover { box-shadow: 0 8px 28px var(--violet-glow); }

    .tb-icon-badge.client-badge-icon {
      background: linear-gradient(135deg, #2caaa0, #06b6d4);
      box-shadow: 0 4px 20px rgba(44,170,160,0.35);
    }

    /* ── CLIENT STATS & TOOLBAR ── */
    .client-stats { display: flex; gap: 8px; flex-wrap: wrap; }
    .client-stat-pill {
      cursor: pointer;
      transition: all 0.2s ease;
      background: var(--bg-card);
      border: 1px solid var(--border);
      color: var(--text-2);
      padding: 6px 14px;
      font-size: 0.8rem;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .client-stat-pill span { font-weight: 800; color: var(--text); }
    .client-stat-pill:hover, .client-stat-pill.active {
      border-color: var(--violet, #2caaa0);
      box-shadow: 0 4px 12px rgba(44,170,160,0.15);
      color: var(--text);
    }
    .client-stat-pill.amber-glow {
      background: rgba(245,158,11,0.1);
      border-color: rgba(245,158,11,0.3);
      color: #f59e0b;
    }
    .client-stat-pill.amber-glow span { color: #f59e0b; }
    .client-stat-pill.emerald {
      color: #10b981;
      border-color: rgba(16,185,129,0.3);
    }
    .client-stat-pill.emerald span { color: #10b981; }
    .client-stat-pill.violet {
      color: #8b5cf6;
      border-color: rgba(139,92,246,0.3);
    }
    .client-stat-pill.violet span { color: #8b5cf6; }

    .client-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .client-search-box {
      position: relative;
      flex: 1;
      min-width: 260px;
      max-width: 420px;
    }
    .client-search-box .search-icon {
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-3);
      font-size: 0.9rem;
      pointer-events: none;
    }
    .client-search-input {
      width: 100%;
      padding: 10px 42px 10px 36px;
      border-radius: 8px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      color: var(--text);
      font-size: 0.88rem;
      font-family: inherit;
      outline: none;
      transition: all 0.2s ease;
      box-shadow: var(--shadow-sm, 0 2px 8px rgba(0,0,0,0.04));
    }
    .client-search-input:focus {
      border-color: var(--violet);
      box-shadow: 0 0 0 3px rgba(44,170,160,0.2);
    }
    .btn-clear-search {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--text-3);
      cursor: pointer;
      padding: 4px;
      font-size: 0.85rem;
    }

    /* Client Deal Filter Box */
    .client-deal-filter-box {
      position: relative;
      min-width: 240px;
      max-width: 380px;
      flex: 1;
    }
    .client-deal-filter-box .deal-filter-icon {
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--violet);
      font-size: 0.9rem;
      pointer-events: none;
    }
    .client-deal-select {
      width: 100%;
      padding: 10px 42px 10px 14px;
      border-radius: 8px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      color: var(--text);
      font-size: 0.88rem;
      font-weight: 700;
      font-family: inherit;
      outline: none;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: var(--shadow-sm, 0 2px 8px rgba(0,0,0,0.04));
      appearance: none;
      -webkit-appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='%23818cf8' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: left 12px center;
      background-size: 20px;
    }
    .client-deal-select:focus {
      border-color: var(--violet);
      box-shadow: 0 0 0 3px rgba(44,170,160,0.2);
    }

    .client-filter-tabs {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 2px;
    }
    .c-tab {
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg-card);
      color: var(--text-2);
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: inherit;
    }
    .c-tab:hover {
      border-color: var(--violet);
      color: var(--text);
    }
    .c-tab.active {
      background: linear-gradient(135deg, var(--violet), #1a756e);
      color: #ffffff !important;
      border-color: transparent;
      box-shadow: 0 4px 14px rgba(44,170,160,0.35);
    }
    .c-tab-amber.active {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      box-shadow: 0 4px 14px rgba(245,158,11,0.35);
    }
    .c-tab-emerald.active {
      background: linear-gradient(135deg, #10b981, #059669);
      box-shadow: 0 4px 14px rgba(16,185,129,0.35);
    }
    .c-tab-violet.active {
      background: linear-gradient(135deg, #8b5cf6, #6d28d9);
      box-shadow: 0 4px 14px rgba(139,92,246,0.35);
    }

    /* ── CLIENT CARDS GRID ── */
    .client-cards-grid-shell {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 22px;
      overflow-y: auto;
      flex: 1;
      padding-bottom: 20px;
    }

    /* Client Card Item */
    .client-card-item {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 24px 24px 28px 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.04);
      cursor: pointer;
    }

    /* Top Status Border Accent */
    .client-card-item::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 4px;
      background: linear-gradient(90deg, #2caaa0, #06b6d4);
      border-radius: 8px 8px 0 0;
    }
    .client-card-item.card-status-pending::before {
      background: linear-gradient(90deg, #f59e0b, #fbbf24);
    }
    .client-card-item.card-status-done::before {
      background: linear-gradient(90deg, #10b981, #34d399);
    }
    .client-card-item.card-status-feedback::before {
      background: linear-gradient(90deg, #ec4899, #f43f5e);
    }

    /* Card Head */
    .client-card-head { margin-bottom: 16px; }
    .client-card-head-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    /* Badges */
    .client-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 5px 14px;
      border-radius: 8px;
      line-height: 1;
    }
    .badge-pending-approval {
      background: rgba(245,158,11,0.12);
      color: #d97706;
      border: 1px solid rgba(245,158,11,0.3);
      box-shadow: 0 0 12px rgba(245,158,11,0.15);
    }
    .badge-approved {
      background: rgba(16,185,129,0.12);
      color: #059669;
      border: 1px solid rgba(16,185,129,0.3);
    }
    .badge-in-progress {
      background: rgba(44,170,160,0.12);
      color: #1a756e;
      border: 1px solid rgba(44,170,160,0.3);
    }
    .badge-feedback {
      background: rgba(236,72,153,0.12);
      color: #db2777;
      border: 1px solid rgba(236,72,153,0.3);
    }

    .client-deal-chip {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-2);
      background: rgba(44,170,160,0.06);
      padding: 4px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .client-deal-chip i { color: var(--violet); }

    .client-card-title {
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--text);
      line-height: 1.4;
      margin: 0;
    }

    /* Scope Box */
    .client-scope-box {
      position: relative;
      background: rgba(44,170,160,0.03);
      border: 1px solid var(--border);
      border-right: 3px solid var(--violet);
      border-radius: 8px;
      padding: 12px 14px 12px 34px;
      margin-bottom: 16px;
    }
    .client-scope-box .scope-icon {
      position: absolute;
      left: 12px;
      top: 12px;
      font-size: 0.85rem;
      color: var(--text-3);
      opacity: 0.6;
    }
    .client-scope-box p {
      margin: 0;
      font-size: 0.84rem;
      color: var(--text-2);
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Attachments Section */
    .client-attachments-sec {
      margin-bottom: 18px;
    }
    .att-sec-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.78rem;
      font-weight: 800;
      color: var(--text-2);
      margin-bottom: 10px;
    }
    .att-sec-header i { color: var(--violet); }
    .att-count-badge {
      background: rgba(44,170,160,0.12);
      color: var(--violet);
      font-size: 0.7rem;
      padding: 2px 8px;
      border-radius: 8px;
      font-weight: 800;
    }

    .att-thumbs-grid {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .att-thumb-card {
      position: relative;
      width: 64px;
      height: 64px;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: rgba(0,0,0,0.04);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .att-thumb-card:hover {
      transform: scale(1.06);
      border-color: var(--violet);
      box-shadow: 0 4px 14px rgba(0,0,0,0.15);
    }
    .att-thumb-card .att-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .att-zoom-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 1.1rem;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .att-thumb-card:hover .att-zoom-overlay { opacity: 1; }

    .att-file-icon {
      font-size: 1.3rem;
      color: var(--violet);
      margin-bottom: 2px;
    }
    .att-file-name {
      font-size: 0.65rem;
      color: var(--text-2);
      width: 100%;
      text-align: center;
      padding: 0 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Footer Action Buttons */
    .client-card-footer {
      margin-top: 8px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .client-actions-grid {
      display: flex;
      gap: 10px;
    }
    .btn-client-approve {
      flex: 1;
      padding: 12px;
      font-size: 0.84rem;
      font-weight: 800;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 16px rgba(16,185,129,0.3);
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .btn-client-approve:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(16,185,129,0.45);
    }

    .btn-client-revision {
      flex: 1;
      padding: 12px;
      font-size: 0.84rem;
      font-weight: 800;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 16px rgba(245,158,11,0.3);
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .btn-client-revision:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(245,158,11,0.45);
    }

    .client-approved-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: rgba(16,185,129,0.08);
      border: 1px solid rgba(16,185,129,0.25);
      border-radius: 8px;
      padding: 10px 14px;
    }
    .approved-status-text {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.82rem;
      font-weight: 800;
      color: #059669;
    }
    .btn-client-revision-subtle {
      padding: 6px 12px;
      font-size: 0.78rem;
      font-weight: 700;
      border-radius: 8px;
      border: 1px solid rgba(245,158,11,0.4);
      background: rgba(245,158,11,0.1);
      color: #d97706;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .btn-client-revision-subtle:hover {
      background: rgba(245,158,11,0.2);
    }

    /* Empty State */
    .client-empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px 20px;
      background: var(--bg-card);
      border: 1px dashed var(--border);
      border-radius: 8px;
      color: var(--text-2);
    }
    .empty-icon-wrap {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: rgba(44,170,160,0.1);
      color: var(--violet);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
      margin: 0 auto 16px;
    }
    .client-empty-state h3 {
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--text);
      margin: 0 0 6px;
    }
    .client-empty-state p {
      font-size: 0.86rem;
      color: var(--text-2);
      margin: 0;
    }

    /* ── KANBAN BOARD ───────────────────────────────────────────── */
    .kanban-board {
      display: flex; gap: 14px;
      overflow-x: auto;
      overflow-y: hidden;
      flex: 1;
      min-height: 0;
      align-items: stretch;
      padding-bottom: 12px;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: thin;
      scrollbar-color: rgba(44, 170, 160, 0.45) rgba(255, 255, 255, 0.04);
    }
    .kanban-board::-webkit-scrollbar {
      height: 9px;
    }
    .kanban-board::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.5);
      border-radius: 8px;
    }
    .kanban-board::-webkit-scrollbar-thumb {
      background: linear-gradient(90deg, #2caaa0, #38bdf8);
      border-radius: 8px;
    }
    .kanban-board::-webkit-scrollbar-thumb:hover {
      background: linear-gradient(90deg, #5eead4, #0ea5e9);
    }

    /* ── COLUMN ─────────────────────────────────────────────────── */
    /* ── COLUMN ─────────────────────────────────────────────────── */
    .kanban-col {
      flex: 0 0 280px; min-width: 280px;
      background: linear-gradient(90deg, rgba(9, 9, 24, 0.85) 0%, rgba(9, 9, 24, 0.4) 60%, rgba(9, 9, 24, 0.7) 100%);
      border: 1px solid var(--border-v);
      border-radius: 8px;
      display: flex; flex-direction: column;
      height: 100%;
      max-height: 100%;
      overflow: hidden;
      transition: border-color 0.2s, box-shadow 0.2s;
      backdrop-filter: blur(12px);
    }
    .kanban-col.drag-over {
      border-color: rgba(44,170,160,0.6);
      box-shadow: 0 0 0 2px rgba(44,170,160,0.25), 0 8px 32px rgba(44,170,160,0.15);
    }

    /* Column Header */
    .col-hd {
      padding: 14px 16px;
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 1px solid var(--border);
      background: rgba(44, 170, 160, 0.08);
      border-radius: 8px 8px 0 0;
      border-top: 3px solid var(--col-accent, var(--violet));
    }
    .col-hd-left { display: flex; align-items: center; gap: 9px; }
    .col-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 8px currentColor; }
    .col-title { font-size: 0.82rem; font-weight: 700; color: var(--text); }
    .col-count {
      font-size: 0.72rem; font-weight: 800;
      padding: 3px 9px; border-radius: 8px;
      background: var(--violet-soft);
      border: 1px solid var(--border-v);
      color: var(--violet-light);
    }

    /* Column Body */
    .col-body {
      padding: 12px 10px 32px 10px;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .col-body::-webkit-scrollbar { width: 7px; }
    .col-body::-webkit-scrollbar-track { background: rgba(10, 11, 28, 0.4); border-radius: 8px; }
    .col-body::-webkit-scrollbar-thumb { background: linear-gradient(180deg, rgba(44,170,160,0.65), rgba(6,182,212,0.65)); border-radius: 8px; border: 1px solid rgba(10,11,28,0.5); }
    .col-body::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #5eead4, #22d3ee); box-shadow: 0 0 8px rgba(44,170,160,0.5); }

    .col-empty {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 6px; padding: 28px 12px;
      color: var(--text-2); font-size: 0.78rem;
      border: 2px dashed var(--border-v);
      border-radius: 8px; min-height: 80px;
      background: rgba(44, 170, 160, 0.03);
    }
    .col-empty i { font-size: 1.2rem; color: var(--violet-light); opacity: 0.85; }

    /* ── TASK CARD ──────────────────────────────────────────────── */
    .tk-card {
      background: linear-gradient(90deg, rgba(15, 15, 35, 0.9) 0%, rgba(12, 12, 28, 0.6) 60%, rgba(15, 15, 35, 0.8) 100%);
      border: 1px solid var(--border);
      border-radius: 8px; padding: 14px 14px 20px 14px !important;
      flex-shrink: 0 !important;
      cursor: grab; transition: border-color 0.2s, box-shadow 0.2s;
      position: relative; overflow: hidden;
      user-select: none;
      margin-bottom: 2px;
    }
    .tk-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 10px;
      padding-top: 8px;
      padding-bottom: 6px;
      border-top: 1px solid var(--border, rgba(255, 255, 255, 0.08));
    }
    .tk-foot-right {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .tk-avatars {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .av-sm {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--violet, #2caaa0), var(--teal, #06b6d4));
      color: #fff;
      font-size: 0.7rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--border, rgba(255, 255, 255, 0.15));
    }
    .priority-badge {
      font-size: 0.68rem;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: 8px;
      text-transform: capitalize;
      line-height: 1.2;
      display: inline-block;
    }
    .pb-low { background: rgba(16, 185, 129, 0.14); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); }
    .pb-medium { background: rgba(245, 158, 11, 0.14); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); }
    .pb-high { background: rgba(244, 63, 94, 0.14); color: #f43f5e; border: 1px solid rgba(244, 63, 94, 0.3); }
    .pb-urgent { background: linear-gradient(135deg, #f43f5e, #e11d48); color: #ffffff; }
    .tk-card:hover {
      background: linear-gradient(90deg, rgba(20, 20, 45, 0.95) 0%, rgba(15, 15, 35, 0.75) 60%, rgba(20, 20, 45, 0.88) 100%);
      border-color: var(--border-v);
      box-shadow: 0 8px 24px rgba(0,0,0,0.4);
    }
    .tk-card:active { cursor: grabbing; }
    .tk-card.dragging {
      opacity: 0.4; transform: scale(0.97);
    }

    /* Priority ribbon */
    .priority-ribbon {
      position: absolute; top: 0; left: 0; right: 0;
      height: 2px; border-radius: 8px 8px 0 0;
    }
    .priority-ribbon.p-low    { background: var(--emerald); }
    .priority-ribbon.p-medium { background: var(--amber); }
    .priority-ribbon.p-high   { background: var(--rose); }
    .priority-ribbon.p-urgent { background: linear-gradient(90deg, var(--rose), #ff0050); }

    /* Tags */
    .tk-tags { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 8px; margin-top: 6px; }
    .tag {
      font-size: 0.65rem; padding: 2px 7px; border-radius: 8px;
      font-weight: 600; display: inline-flex; align-items: center; gap: 4px;
    }
    .tag-subtask {
      background: rgba(168, 85, 247, 0.18);
      color: #d8b4fe;
      border: 1px solid rgba(168, 85, 247, 0.35);
    }
    :host-context(body.light-theme) .tag-subtask {
      background: rgba(147, 51, 234, 0.1) !important;
      color: #7e22ce !important;
      border-color: rgba(147, 51, 234, 0.25) !important;
    }
    .tag-main-task {
      background: rgba(14, 165, 233, 0.15);
      color: #38bdf8;
      border: 1px solid rgba(14, 165, 233, 0.3);
    }
    :host-context(body.light-theme) .tag-main-task {
      background: #e0f2fe !important;
      color: #0284c7 !important;
      border-color: #bae6fd !important;
    }
    .tag-deal { background: var(--violet-soft); color: var(--violet-light); border: 1px solid rgba(44,170,160,0.2); }
    .tag-cat  { background: var(--teal-soft);   color: var(--teal-light);   border: 1px solid rgba(6,182,212,0.2); }

    /* Card content */
    .tk-title {
      font-size: 0.85rem; font-weight: 700; color: var(--text);
      line-height: 1.3; margin-bottom: 5px;
    }
    .tk-scope {
      font-size: 0.76rem; color: var(--text-2); line-height: 1.4;
      margin-bottom: 8px;
      display: -webkit-box; -webkit-line-clamp: 2;
      -webkit-box-orient: vertical; overflow: hidden;
    }

    /* Light Mode Overrides for Kanban Board */
    :host-context(body.light-theme) .kanban-col,
    :host-context(body.light-theme) .kanban-col {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.2) !important;
      box-shadow: 0 4px 20px -2px rgba(44, 170, 160, 0.08) !important;
    }
    :host-context(body.light-theme) .col-hd,
    :host-context(body.light-theme) .col-hd {
      background: rgba(44, 170, 160, 0.05) !important;
      border-bottom-color: rgba(44, 170, 160, 0.12) !important;
    }
    :host-context(body.light-theme) .col-title,
    :host-context(body.light-theme) .col-title {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .col-count,
    :host-context(body.light-theme) .col-count {
      color: #1a756e !important;
      background: rgba(44, 170, 160, 0.1) !important;
      border-color: rgba(44, 170, 160, 0.2) !important;
    }
    :host-context(body.light-theme) .col-empty,
    :host-context(body.light-theme) .col-empty {
      background: rgba(248, 250, 252, 0.8) !important;
      border-color: rgba(44, 170, 160, 0.2) !important;
      color: #64748b !important;
    }
    :host-context(body.light-theme) .col-empty i,
    :host-context(body.light-theme) .col-empty i {
      color: #1a756e !important;
    }
    :host-context(body.light-theme) .tk-card,
    :host-context(body.light-theme) .tk-card {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.18) !important;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04) !important;
    }
    :host-context(body.light-theme) .tk-card:hover,
    :host-context(body.light-theme) .tk-card:hover {
      background: #f8fafc !important;
      border-color: rgba(44, 170, 160, 0.35) !important;
    }
    :host-context(body.light-theme) .tk-title,
    :host-context(body.light-theme) .tk-title {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .tk-scope,
    :host-context(body.light-theme) .tk-scope {
      color: #475569 !important;
    }

    /* Margin chip */
    .tk-margin {
      display: inline-flex; align-items: center; gap: 5px;
      background: rgba(16,185,129,0.08);
      border: 1px solid rgba(16,185,129,0.15);
      padding: 3px 8px; border-radius: 8px;
      margin-bottom: 8px; font-size: 0.68rem;
    }
    .m-item { color: var(--teal-light); font-weight: 600; }
    .m-sep  { color: rgba(255,255,255,0.2); }
    .m-profit { color: var(--emerald-light); font-weight: 700; }

    /* Subtasks preview box inside board card */
    .tk-subtasks-preview {
      background: rgba(0, 0, 0, 0.15);
      border: 1px solid var(--border, rgba(255, 255, 255, 0.08));
      border-radius: 8px;
      padding: 8px 10px;
      margin-bottom: 8px;
      display: flex; flex-direction: column; gap: 6px;
    }
    .tsp-head {
      font-size: 0.7rem; font-weight: 800; color: var(--text-2);
      display: flex; justify-content: space-between; align-items: center;
    }
    .tsp-bar {
      height: 4px; background: rgba(255, 255, 255, 0.08);
      border-radius: 8px; overflow: hidden;
    }
    .tsp-fill {
      height: 100%; background: linear-gradient(90deg, #06b6d4, #10b981);
      border-radius: 8px;
    }
    .tsp-list { display: flex; flex-direction: column; gap: 4px; }
    .tsp-item {
      font-size: 0.72rem; color: var(--text-2); display: flex; align-items: center; gap: 6px;
    }
    .tsp-item.done { color: var(--text); }
    .tsp-more { font-size: 0.65rem; color: var(--text-3); font-weight: 700; }
    
    :host-context(body.light-theme) .tk-subtasks-preview {
      background: #f8fafc !important;
      border-color: #cbd5e1 !important;
    }
    :host-context(body.light-theme) .tsp-head { color: #0f172a !important; }
    :host-context(body.light-theme) .tsp-item { color: #334155 !important; }

    /* Thumbnails */
    .tk-thumbs { display: flex; gap: 4px; margin-bottom: 8px; align-items: center; }
    .thumb {
      width: 38px; height: 38px; object-fit: cover;
      border-radius: 8px; border: 1px solid var(--border);
      cursor: pointer; transition: transform 0.2s;
    }
    .thumb:hover { transform: scale(1.1); }
    .thumb-more {
      width: 38px; height: 38px; border-radius: 8px;
      background: rgba(44,170,160,0.15); border: 1px solid rgba(44,170,160,0.3);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.68rem; font-weight: 700; color: var(--violet-light);
    }
    .tk-subtasks-tag {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 0.68rem; font-weight: 800;
      color: var(--violet-light, #5eead4);
      background: rgba(44, 170, 160, 0.12);
      border: 1px solid rgba(44, 170, 160, 0.25);
      padding: 2px 7px; border-radius: 6px;
    }
    :host-context(body.light-theme) .tk-subtasks-tag {
      background: rgba(44, 170, 160, 0.1) !important;
      color: #1a756e !important;
      border-color: rgba(44, 170, 160, 0.3) !important;
    }

    .drawer-backdrop {
      position: fixed; inset: 0; z-index: 1200;
      background: rgba(9, 9, 24, 0.7);
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 24px;
      direction: rtl;
      box-sizing: border-box;
    }
    .detail-drawer {
      width: 680px; max-width: 95vw;
      height: auto;
      max-height: 90vh;
      border-radius: 8px;
      background: linear-gradient(165deg, rgba(15, 16, 38, 0.98) 0%, rgba(8, 9, 24, 0.99) 100%);
      border: 1px solid rgba(44, 170, 160, 0.28);
      display: flex; flex-direction: column;
      animation: modalFadeInScale 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 25px 70px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(44, 170, 160, 0.15);
      transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
      position: relative;
      margin: auto;
    }
    :host-context(body.light-theme) .detail-drawer {
      background: #ffffff !important;
      border: 1px solid rgba(44, 170, 160, 0.2) !important;
      box-shadow: 0 25px 70px rgba(15, 23, 42, 0.2) !important;
    }
    .detail-drawer.is-wide {
      width: 92vw !important;
      max-width: 1100px !important;
    }

    /* Drawer Header Actions */
    .drawer-hd-actions {
      display: flex; align-items: center; gap: 8px;
    }
    .icon-action-btn {
      width: 36px; height: 36px; border-radius: 8px;
      background: rgba(44, 170, 160, 0.1);
      border: 1px solid rgba(44, 170, 160, 0.25);
      color: var(--violet-light); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.95rem; position: relative;
      transition: all 0.2s;
    }
    .icon-action-btn:hover {
      background: var(--violet); color: #ffffff;
      transform: translateY(-2px);
    }
    .icon-action-btn.btn-del-task {
      background: rgba(244, 63, 94, 0.1);
      border-color: rgba(244, 63, 94, 0.25);
      color: #fb7185;
    }
    .icon-action-btn.btn-del-task:hover {
      background: #f43f5e;
      color: #ffffff;
      border-color: #f43f5e;
    }
    .icon-action-btn.active-btn {
      background: var(--violet, #2caaa0) !important;
      color: #ffffff !important;
      box-shadow: 0 0 12px var(--violet-glow);
    }
    .btn-badge {
      position: absolute; top: -5px; right: -5px;
      background: #f43f5e; color: #ffffff;
      font-size: 0.62rem; font-weight: 800;
      padding: 2px 5px; border-radius: 8px;
      line-height: 1; min-width: 16px; text-align: center;
    }
    .btn-parent-crumb {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(44, 170, 160, 0.12);
      border: 1px solid rgba(44, 170, 160, 0.28);
      color: var(--violet-light, #5eead4);
      font-size: 0.74rem; font-weight: 700;
      cursor: pointer; transition: all 0.2s; font-family: inherit;
    }
    .btn-parent-crumb:hover {
      background: var(--violet, #2caaa0);
      color: #ffffff;
    }
    :host-context(body.light-theme) .btn-parent-crumb {
      background: rgba(44, 170, 160, 0.1) !important;
      color: #1a756e !important;
      border-color: rgba(44, 170, 160, 0.3) !important;
    }
    .parent-task-link-card:hover {
      border-color: var(--violet, #2caaa0) !important;
      background: rgba(44, 170, 160, 0.14) !important;
      transform: translateY(-2px);
    }
    :host-context(body.light-theme) .parent-task-link-card {
      background: rgba(44, 170, 160, 0.05) !important;
      border-color: rgba(44, 170, 160, 0.25) !important;
    }
    :host-context(body.light-theme) .parent-task-link-card:hover {
      background: rgba(44, 170, 160, 0.12) !important;
      border-color: #2caaa0 !important;
    }

    /* Drawer Navigation Tabs */
    .drawer-nav-tabs {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 24px;
      background: rgba(0, 0, 0, 0.15);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      flex-shrink: 0;
      overflow-x: auto;
    }
    :host-context(body.light-theme) .drawer-nav-tabs {
      background: #f8fafc !important;
      border-bottom-color: rgba(44, 170, 160, 0.15) !important;
    }
    .dnav-tab {
      padding: 8px 16px; border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-2, #94a3b8);
      font-size: 0.82rem; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
      transition: all 0.2s; font-family: inherit;
      white-space: nowrap; flex-shrink: 0;
    }
    .dnav-tab:hover {
      color: var(--text, #ffffff);
      background: rgba(44, 170, 160, 0.08);
    }
    .dnav-tab.active {
      background: var(--violet, #2caaa0) !important;
      color: #ffffff !important;
      box-shadow: 0 4px 14px var(--violet-glow, rgba(44, 170, 160, 0.4));
    }
    :host-context(body.light-theme) .dnav-tab.active {
      background: #2caaa0 !important;
      color: #ffffff !important;
    }
    .dnav-badge {
      background: rgba(255, 255, 255, 0.25);
      color: #ffffff; font-size: 0.65rem; font-weight: 800;
      padding: 2px 6px; border-radius: 8px; line-height: 1;
    }

    /* PrimeNG Grouped Dropdown Custom Overrides */
    ::ng-deep .prime-grouped-dropdown {
      width: 100% !important;
    }
    ::ng-deep .prime-grouped-dropdown .p-dropdown {
      width: 100% !important;
      background: rgba(44, 170, 160, 0.04) !important;
      border: 1px solid var(--border, rgba(44, 170, 160, 0.2)) !important;
      border-radius: 8px !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-grouped-dropdown .p-dropdown {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.2) !important;
      color: #0f172a !important;
    }
    ::ng-deep .p-group-header {
      display: flex; align-items: center; gap: 8px;
      font-weight: 800; font-size: 0.8rem;
      color: var(--violet-light, #2caaa0); padding: 8px 12px;
      background: rgba(44, 170, 160, 0.08); border-radius: 6px;
    }
    ::ng-deep .p-item-row {
      display: flex; justify-content: space-between; align-items: center;
      width: 100%; font-size: 0.84rem; padding: 4px 0;
    }
    ::ng-deep .p-item-email {
      color: var(--text-2, #64748b); font-size: 0.72rem;
    }
    @keyframes drawerFadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }

    /* Drawer Header */
    .drawer-hd {
      display: flex; align-items: flex-start; justify-content: space-between;
      padding: 22px 26px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      background: linear-gradient(135deg, rgba(44, 170, 160, 0.1) 0%, rgba(6, 182, 212, 0.04) 100%);
      flex-shrink: 0;
    }
    .drawer-hd-left { display: flex; align-items: flex-start; gap: 14px; flex: 1; min-width: 0; }
    .drawer-task-av {
      width: 44px; height: 44px; border-radius: 8px; flex-shrink: 0;
      background: linear-gradient(135deg, var(--violet), var(--teal));
      display: flex; align-items: center; justify-content: center;
      font-size: 1.15rem; color: #fff;
      box-shadow: 0 0 20px var(--violet-glow);
    }
    .drawer-hd-text { flex: 1; min-width: 0; }
    .drawer-title {
      font-size: 1.1rem; font-weight: 800; color: var(--text);
      line-height: 1.35; margin-bottom: 8px;
      word-break: break-word;
    }
    .drawer-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .deal-tag {
      font-size: 0.72rem; font-weight: 700;
      padding: 3px 10px; border-radius: 8px;
      background: var(--violet-soft); color: var(--violet-light);
      border: 1px solid rgba(44, 170, 160, 0.25);
    }

    /* Pipeline Progress Switcher */
    .pipeline-switcher {
      padding: 16px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
      background: rgba(0, 0, 0, 0.1);
      flex-shrink: 0;
    }
    .ps-label {
      font-size: 0.74rem; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.8px; color: var(--text-2); margin-bottom: 10px;
      display: flex; align-items: center; gap: 6px;
    }
    .ps-grid {
      display: flex; gap: 6px; flex-wrap: wrap;
    }
    .ps-step {
      padding: 6px 12px; border-radius: 8px;
      border: 1px solid var(--border);
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-2); font-size: 0.75rem; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; gap: 7px;
      transition: all 0.2s; font-family: inherit;
    }
    .ps-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .ps-check { font-size: 0.7rem; color: #fff; }
    .ps-step.active {
      background: var(--violet); border-color: var(--violet);
      color: #ffffff; box-shadow: 0 4px 16px var(--violet-glow);
    }
    .ps-step:not(.active):hover {
      background: rgba(255, 255, 255, 0.08); color: var(--text);
    }
    .priority-steps-grid {
      display: flex; gap: 8px; flex-wrap: wrap;
    }
    .priority-step-btn {
      padding: 7px 14px; border-radius: 8px;
      border: 1px solid var(--border, rgba(255,255,255,0.12));
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-2); font-size: 0.78rem; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; gap: 7px;
      transition: all 0.2s; font-family: inherit;
    }
    .priority-step-btn:hover {
      background: rgba(255, 255, 255, 0.08); color: var(--text);
      transform: translateY(-1px);
    }
    .priority-step-btn.p-step-low.active {
      background: rgba(56, 189, 248, 0.2) !important;
      border-color: #38bdf8 !important;
      color: #38bdf8 !important;
      box-shadow: 0 4px 14px rgba(56, 189, 248, 0.25) !important;
    }
    .priority-step-btn.p-step-medium.active {
      background: rgba(245, 158, 11, 0.2) !important;
      border-color: #f59e0b !important;
      color: #f59e0b !important;
      box-shadow: 0 4px 14px rgba(245, 158, 11, 0.25) !important;
    }
    .priority-step-btn.p-step-high.active {
      background: rgba(249, 115, 22, 0.2) !important;
      border-color: #f97316 !important;
      color: #f97316 !important;
      box-shadow: 0 4px 14px rgba(249, 115, 22, 0.25) !important;
    }
    .priority-step-btn.p-step-urgent.active {
      background: rgba(244, 63, 94, 0.2) !important;
      border-color: #f43f5e !important;
      color: #f43f5e !important;
      box-shadow: 0 4px 14px rgba(244, 63, 94, 0.25) !important;
    }
    :host-context(body.light-theme) .priority-step-btn,
    :host-context(body.light-theme) .priority-step-btn {
      background: #f8fafc !important;
      border-color: #e2e8f0 !important;
      color: #475569 !important;
    }

    /* Drawer body */
    .drawer-body {
      flex: 1; overflow-y: auto; padding: 22px 26px;
      display: flex; flex-direction: column; gap: 18px;
    }
    .drawer-body::-webkit-scrollbar { width: 8px; }
    .drawer-body::-webkit-scrollbar-track { background: rgba(10, 11, 28, 0.4); border-radius: 8px; }
    .drawer-body::-webkit-scrollbar-thumb { background: linear-gradient(180deg, rgba(44, 170, 160, 0.75), rgba(26, 117, 110, 0.9)); border-radius: 8px; border: 1px solid rgba(10, 11, 28, 0.5); }
    .drawer-body::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #5eead4, #2caaa0); box-shadow: 0 0 8px rgba(44, 170, 160, 0.5); }

    /* Pricing Hero Card */
    .pricing-hero-card {
      display: grid; grid-template-columns: 1fr auto 1fr auto 1fr;
      align-items: center;
      background: linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(44, 170, 160, 0.08) 100%);
      border: 1px solid rgba(44, 170, 160, 0.2);
      border-radius: 8px; padding: 16px 18px; gap: 10px;
      margin-bottom: 16px;
    }
    .ph-stat { display: flex; flex-direction: column; gap: 4px; }
    .ph-lbl { font-size: 0.68rem; font-weight: 700; color: var(--text-2); display: flex; align-items: center; gap: 5px; }
    .ph-val { font-size: 1.05rem; font-weight: 900; }
    .ph-val small { font-size: 0.7rem; font-weight: 700; }
    .ph-divider { width: 1px; height: 28px; background: rgba(255, 255, 255, 0.1); }
    .ph-margin {
      background: rgba(16, 185, 129, 0.1);
      padding: 8px 12px; border-radius: 8px;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }

    .subtask-item-clean {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 14px; border-radius: 8px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border, rgba(255, 255, 255, 0.08));
      transition: all 0.2s; margin-bottom: 8px;
    }
    :host-context(body.light-theme) .subtask-item-clean {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.15) !important;
    }
    .subtask-item-clean.completed {
      opacity: 0.65; background: rgba(16, 185, 129, 0.04);
    }
    .subtask-item-clean.completed .st-title-clean {
      text-decoration: line-through; color: var(--text-2);
    }
    .st-title-clean {
      flex: 1; font-size: 0.86rem; font-weight: 700; color: var(--text);
      cursor: pointer; transition: color 0.2s;
    }
    .st-title-clean:hover {
      color: var(--violet-light, #5eead4);
    }
    :host-context(body.light-theme) .st-title-clean { color: #0f172a !important; }
    .st-open-btn {
      background: none; border: none; color: var(--text-2);
      cursor: pointer; font-size: 0.8rem; padding: 4px 6px; border-radius: 6px;
      transition: all 0.2s;
    }
    .st-open-btn:hover {
      color: var(--violet-light); background: rgba(44, 170, 160, 0.1);
    }

    .btn-open-st-modal {
      padding: 4px 12px; border-radius: 8px;
      background: rgba(44, 170, 160, 0.15); border: 1px solid rgba(44, 170, 160, 0.3);
      color: var(--violet-light, #5eead4); font-size: 0.72rem; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      transition: all 0.2s; font-family: inherit;
    }
    .btn-open-st-modal:hover {
      background: var(--violet); color: #ffffff;
    }
    .subtask-item-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border, rgba(255, 255, 255, 0.08));
      border-radius: 8px; padding: 10px 14px;
      transition: all 0.2s; margin-bottom: 8px;
    }
    .st-item-main { display: flex; align-items: flex-start; gap: 10px; }
    .st-info-body { flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .st-title-row { display: flex; align-items: center; gap: 8px; }
    .pb-mini { font-size: 0.6rem !important; padding: 1px 6px !important; }
    .st-desc { font-size: 0.78rem; color: var(--text-2); margin: 0; line-height: 1.4; }
    .st-meta-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
    .st-users-chips, .st-atts-chips { display: flex; flex-wrap: wrap; gap: 4px; }
    .st-user-tag, .st-att-tag {
      font-size: 0.68rem; font-weight: 700; padding: 2px 6px; border-radius: 6px;
      display: inline-flex; align-items: center; gap: 4px;
    }
    .st-user-tag { background: rgba(44, 170, 160, 0.12); color: #5eead4; }
    .st-att-tag { background: rgba(6, 182, 212, 0.12); color: #67e8f9; cursor: pointer; }
    .st-att-tag:hover { text-decoration: underline; }
    .st-dialog-input, .st-dialog-textarea, .st-dialog-select {
      background: rgba(44, 170, 160, 0.05) !important;
      border: 1px solid var(--border, rgba(44, 170, 160, 0.2)) !important;
      border-radius: 8px !important; padding: 10px 14px !important;
      color: var(--text) !important; font-size: 0.85rem !important; font-family: inherit;
    }
    :host-context(body.light-theme) .st-dialog-input,
    :host-context(body.light-theme) .st-dialog-textarea,
    :host-context(body.light-theme) .st-dialog-select {
      background: #ffffff !important; border-color: rgba(44, 170, 160, 0.2) !important; color: #0f172a !important;
    }
    .subtask-progress-pill {
      font-size: 0.72rem; font-weight: 800;
      color: var(--violet-light); background: rgba(44, 170, 160, 0.1);
      padding: 3px 10px; border-radius: 8px; border: 1px solid rgba(44, 170, 160, 0.2);
    }
    .subtask-progress-bar {
      width: 100%; height: 6px; border-radius: 8px;
      background: rgba(255, 255, 255, 0.08); overflow: hidden;
      margin-bottom: 6px;
    }
    .subtask-progress-fill {
      height: 100%; border-radius: 8px;
      background: linear-gradient(90deg, var(--violet), var(--teal));
      transition: width 0.3s ease;
    }
    .subtask-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px; }
    .subtask-item {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 14px; border-radius: 8px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border, rgba(255, 255, 255, 0.08));
      transition: all 0.2s;
    }
    :host-context(body.light-theme) .subtask-item {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.15) !important;
    }
    .subtask-item.completed {
      opacity: 0.7; background: rgba(16, 185, 129, 0.04);
    }
    .subtask-item.completed .st-title {
      text-decoration: line-through; color: var(--text-2);
    }
    .st-checkbox-label { position: relative; cursor: pointer; display: flex; align-items: center; }
    .st-checkbox-label input { display: none; }
    .st-checkmark {
      width: 20px; height: 20px; border-radius: 6px;
      border: 2px solid var(--violet-light);
      display: flex; align-items: center; justify-content: center;
      color: transparent; font-size: 0.75rem; transition: all 0.2s;
    }
    .st-checkbox-label input:checked + .st-checkmark {
      background: #10b981; border-color: #10b981; color: #ffffff;
    }
    .st-title { flex: 1; font-size: 0.85rem; font-weight: 600; color: var(--text); }
    :host-context(body.light-theme) .st-title { color: #0f172a !important; }
    .st-del-btn {
      background: none; border: none; color: var(--text-2);
      cursor: pointer; font-size: 0.8rem; padding: 4px; transition: color 0.2s;
    }
    .st-del-btn:hover { color: #f43f5e; }
    .add-subtask-box { display: flex; gap: 8px; }
    .st-input {
      flex: 1; padding: 10px 14px; border-radius: 8px;
      background: rgba(44, 170, 160, 0.04); border: 1px solid var(--border);
      color: var(--text); font-size: 0.82rem; outline: none; font-family: inherit;
    }
    :host-context(body.light-theme) .st-input {
      background: #ffffff !important; border-color: rgba(44, 170, 160, 0.2) !important; color: #0f172a !important;
    }
    .btn-add-st {
      padding: 10px 16px; border-radius: 8px; border: none;
      background: var(--violet); color: #ffffff; font-size: 0.82rem;
      font-weight: 700; cursor: pointer; display: inline-flex; align-items: center;
      gap: 6px; transition: all 0.2s; font-family: inherit;
    }
    .btn-add-st:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
    .btn-add-st:disabled { opacity: 0.4; cursor: not-allowed; }

    /* Drawer Card Section */
    .drawer-tab-content {
      padding-top: 6px;
      padding-bottom: 24px;
    }
    .drawer-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      border-radius: 8px; padding: 18px 20px 24px 20px;
      display: flex; flex-direction: column; gap: 12px;
      margin-bottom: 16px;
      transition: all 0.2s;
    }
    .drawer-card:last-child {
      margin-bottom: 0;
    }
    :host-context(body.light-theme) .drawer-card {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.15) !important;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04) !important;
    }
    .dc-head {
      font-size: 0.78rem; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.8px; color: var(--violet-light);
      display: flex; align-items: center; gap: 8px;
    }
    .dc-body { font-size: 0.88rem; color: var(--text); line-height: 1.6; }

    /* Team Chips & Assign */
    .team-chips-grid { display: flex; flex-wrap: wrap; gap: 10px; }
    .team-chip-card {
      display: flex; align-items: center; gap: 10px;
      background: rgba(44, 170, 160, 0.08); border: 1px solid rgba(44, 170, 160, 0.2);
      padding: 6px 12px; border-radius: 8px;
    }
    .tc-av {
      width: 28px; height: 28px; border-radius: 50%;
      background: linear-gradient(135deg, var(--violet), var(--teal));
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 800; color: #fff;
    }
    .tc-info { display: flex; flex-direction: column; }
    .tc-name { font-size: 0.82rem; font-weight: 700; color: var(--text); }
    .tc-role { font-size: 0.65rem; color: var(--text-2); }
    .tc-remove-btn {
      background: none; border: none; color: var(--text-2);
      cursor: pointer; font-size: 0.85rem; margin-right: 4px;
      padding: 2px 4px; transition: color 0.2s;
    }
    .tc-remove-btn:hover { color: #f43f5e; }
    .team-assign-container { display: flex; flex-direction: column; gap: 12px; }
    .assign-user-picker { width: 100%; }
    .user-select-input {
      width: 100%; padding: 10px 14px;
      background: var(--surface-1, rgba(255, 255, 255, 0.04));
      border: 1px solid var(--border); border-radius: 8px;
      color: var(--text); font-size: 0.82rem; outline: none;
      cursor: pointer; font-family: inherit;
    }
    :host-context(body.light-theme) .user-select-input {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.2) !important;
      color: #0f172a !important;
    }

    /* Attachments Grid & Luxury Card Styling */
    .att-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 10px;
    }
    .att-item {
      width: 124px;
      height: 118px;
      flex-shrink: 0;
      border-radius: 8px;
      overflow: hidden;
      position: relative;
      border: 1px solid var(--border);
      background: var(--bg-card);
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .att-item:hover {
      border-color: var(--violet-light);
      box-shadow: 0 4px 16px rgba(44, 170, 160, 0.25);
    }
    .att-img-wrap { position: relative; width: 100%; height: 100%; overflow: hidden; }
    .att-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      cursor: pointer;
      transition: transform 0.3s ease;
    }
    .att-item:hover .att-img {
      transform: scale(1.05);
    }
    .att-del-btn {
      position: absolute; top: 6px; left: 6px;
      width: 24px; height: 24px; border-radius: 6px;
      background: rgba(225, 29, 72, 0.9); color: #fff;
      border: none; cursor: pointer; display: flex;
      align-items: center; justify-content: center;
      font-size: 0.7rem; transition: all 0.2s ease; z-index: 10;
      backdrop-filter: blur(6px);
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    }
    .att-del-btn:hover { background: #e11d48; transform: scale(1.08); }

    .att-vis-btn {
      position: absolute; bottom: 6px; left: 6px; right: 6px;
      padding: 4px 6px; border-radius: 8px;
      font-size: 0.65rem; font-weight: 700; font-family: inherit;
      border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 4px;
      white-space: nowrap; z-index: 10;
      backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      transition: all 0.2s ease;
      background: rgba(245, 158, 11, 0.92); color: #ffffff;
      box-shadow: 0 2px 8px rgba(0,0,0,0.25);
    }
    .att-vis-btn.is-vis {
      background: rgba(16, 185, 129, 0.92); color: #ffffff;
      box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
    }
    .att-vis-btn:hover {
      opacity: 0.95;
    }
    .att-doc {
      width: 100%;
      height: 100%;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
    }

    /* Executive Document Cards & Attachments Styling */
    .att-section-block {
      margin-bottom: 14px;
    }
    .att-section-label {
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-2);
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .att-section-label i {
      color: var(--violet);
    }
    .att-empty-state {
      padding: 16px;
      text-align: center;
      color: var(--text-2);
      font-size: 0.8rem;
      background: rgba(255, 255, 255, 0.02);
      border-radius: 8px;
      border: 1px dashed var(--border);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      margin-bottom: 10px;
    }
    .att-empty-state i {
      font-size: 1.4rem;
      opacity: 0.6;
    }

    .docs-list-grid {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 100%;
      margin-bottom: 6px;
    }

    .doc-attachment-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 12px 16px;
      border-radius: 12px;
      background: var(--bg-card, #131322);
      border: 1px solid var(--border);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
      cursor: pointer;
      transition: all 0.22s ease;
      position: relative;
      width: 100%;
      box-sizing: border-box;
    }
    .doc-attachment-card:hover {
      transform: translateY(-1.5px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
      border-color: var(--violet-light);
    }

    /* Word Card Theme */
    .doc-attachment-card.card-word {
      border-color: rgba(59, 130, 246, 0.3);
      background: linear-gradient(90deg, rgba(59, 130, 246, 0.08) 0%, rgba(59, 130, 246, 0.02) 100%);
    }
    .doc-attachment-card.card-word:hover {
      border-color: #3b82f6;
      box-shadow: 0 6px 20px rgba(59, 130, 246, 0.22);
    }
    .doc-attachment-card.card-word .doc-icon-container {
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.18) 0%, rgba(37, 99, 235, 0.28) 100%);
      color: #3b82f6;
      border: 1px solid rgba(59, 130, 246, 0.35);
    }
    .doc-attachment-card.card-word .doc-type-pill {
      background: #2563eb;
      color: #ffffff;
    }

    /* PDF Card Theme */
    .doc-attachment-card.card-pdf {
      border-color: rgba(239, 68, 68, 0.3);
      background: linear-gradient(90deg, rgba(239, 68, 68, 0.08) 0%, rgba(239, 68, 68, 0.02) 100%);
    }
    .doc-attachment-card.card-pdf:hover {
      border-color: #ef4444;
      box-shadow: 0 6px 20px rgba(239, 68, 68, 0.22);
    }
    .doc-attachment-card.card-pdf .doc-icon-container {
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(220, 38, 38, 0.28) 100%);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.35);
    }
    .doc-attachment-card.card-pdf .doc-type-pill {
      background: #dc2626;
      color: #ffffff;
    }

    /* Excel Card Theme */
    .doc-attachment-card.card-excel {
      border-color: rgba(16, 185, 129, 0.3);
      background: linear-gradient(90deg, rgba(16, 185, 129, 0.08) 0%, rgba(16, 185, 129, 0.02) 100%);
    }
    .doc-attachment-card.card-excel:hover {
      border-color: #10b981;
      box-shadow: 0 6px 20px rgba(16, 185, 129, 0.22);
    }
    .doc-attachment-card.card-excel .doc-icon-container {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(5, 150, 105, 0.28) 100%);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.35);
    }
    .doc-attachment-card.card-excel .doc-type-pill {
      background: #059669;
      color: #ffffff;
    }

    .doc-icon-container {
      position: relative;
      width: 46px;
      height: 46px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      flex-shrink: 0;
      background: rgba(44, 170, 160, 0.12);
      color: var(--violet-light);
      border: 1px solid rgba(44, 170, 160, 0.25);
    }
    .doc-type-pill {
      position: absolute;
      bottom: -4px;
      right: -4px;
      font-size: 0.55rem;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 3px;
      background: var(--violet);
      color: #fff;
      line-height: 1.1;
      letter-spacing: 0.5px;
    }

    .doc-info-container {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .doc-title {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      direction: rtl;
    }
    .doc-meta-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.72rem;
      color: var(--text-2);
    }
    .doc-meta-badge {
      font-weight: 600;
      opacity: 0.85;
    }
    .doc-click-hint {
      font-size: 0.68rem;
      color: var(--violet-light);
      opacity: 0.8;
      display: flex;
      align-items: center;
      gap: 3px;
    }

    .doc-actions-container {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .btn-doc-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 6px 12px;
      border-radius: 7px;
      font-size: 0.76rem;
      font-weight: 700;
      font-family: inherit;
      border: none;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.2s ease;
      white-space: nowrap;
    }
    .btn-doc-action.btn-download {
      background: rgba(44, 170, 160, 0.12);
      color: #5eead4;
      border: 1px solid rgba(44, 170, 160, 0.25);
    }
    .btn-doc-action.btn-download:hover {
      background: #2caaa0;
      color: #ffffff;
      border-color: #2caaa0;
    }

    .btn-doc-action.btn-vis {
      background: rgba(245, 158, 11, 0.15);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }
    .btn-doc-action.btn-vis.is-vis {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .btn-doc-action.btn-vis:hover {
      opacity: 0.9;
      transform: scale(1.02);
    }

    .btn-doc-action.btn-del {
      background: rgba(239, 68, 68, 0.1);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.25);
      padding: 6px 9px;
    }
    .btn-doc-action.btn-del:hover {
      background: #ef4444;
      color: #ffffff;
      border-color: #ef4444;
    }

    /* Light Theme Support */
    :host-context(body.light-theme) .doc-attachment-card {
      background: #ffffff !important;
      border-color: #e2e8f0 !important;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05) !important;
    }
    :host-context(body.light-theme) .doc-attachment-card.card-word {
      background: #f0f7ff !important;
      border-color: #bfdbfe !important;
    }
    :host-context(body.light-theme) .doc-attachment-card.card-pdf {
      background: #fff5f5 !important;
      border-color: #fecaca !important;
    }
    :host-context(body.light-theme) .doc-attachment-card.card-excel {
      background: #f0fdf4 !important;
      border-color: #bbf7d0 !important;
    }
    :host-context(body.light-theme) .doc-title {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .doc-meta-row {
      color: #64748b !important;
    }

    /* Board card preview enhancement */
    .att-file-icon.is-pdf {
      color: #ef4444 !important;
    }
    .att-file-badge {
      position: absolute;
      top: 4px;
      right: 4px;
      background: #ef4444;
      color: #fff;
      font-size: 0.55rem;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 4px;
      line-height: 1;
    }

    :host-context(body.light-theme) .att-item {
      background: #ffffff !important;
      border-color: #e2e8f0 !important;
    }
    :host-context(body.light-theme) .att-doc-wrap {
      background: #f8fafc !important;
    }
    :host-context(body.light-theme) .att-doc-wrap.is-pdf-card {
      background: #fff5f5 !important;
      border-color: #fecaca !important;
    }
    :host-context(body.light-theme) .att-doc-filename {
      color: #0f172a !important;
    }

    /* Enhanced History Timeline & Dialog */
    .history-dialog-container { display: flex; flex-direction: column; gap: 16px; }
    .history-subhd {
      display: flex; justify-content: space-between; align-items: center;
      padding: 10px 14px; background: rgba(44, 170, 160, 0.06);
      border-radius: 8px; border: 1px solid rgba(44, 170, 160, 0.18);
    }
    .hist-count-pill { font-size: 0.82rem; font-weight: 800; color: var(--violet-light); display: flex; align-items: center; gap: 6px; }
    .hist-tip { font-size: 0.72rem; color: var(--text-2); display: flex; align-items: center; gap: 4px; }
    .activity-timeline-enhanced {
      display: flex; flex-direction: column; gap: 12px;
      max-height: 480px; overflow-y: auto; padding-left: 4px;
    }
    .act-enhanced-card {
      display: flex; gap: 14px; align-items: flex-start;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border, rgba(255, 255, 255, 0.08));
      border-radius: 8px; padding: 14px 16px;
      transition: all 0.2s;
    }
    :host-context(body.light-theme) .act-enhanced-card {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.15) !important;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04) !important;
    }
    .act-icon-box {
      width: 36px; height: 36px; border-radius: 8px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      color: #ffffff; font-size: 0.95rem;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    }
    .act-enhanced-content { flex: 1; display: flex; flex-direction: column; gap: 6px; }
    .act-enhanced-head { display: flex; justify-content: space-between; align-items: center; }
    .act-title-tag { font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
    .act-time-pill { font-size: 0.7rem; color: var(--text-2); display: flex; align-items: center; gap: 4px; }
    .act-enhanced-desc { font-size: 0.88rem; font-weight: 600; color: var(--text); line-height: 1.5; }
    :host-context(body.light-theme) .act-enhanced-desc { color: #0f172a !important; }
    .act-enhanced-footer { display: flex; align-items: center; }
    .act-author-chip {
      font-size: 0.72rem; font-weight: 700; color: var(--violet-light);
      background: rgba(44, 170, 160, 0.08); padding: 3px 10px; border-radius: 8px;
    }

    /* Modern Upload Zone */
    .upload-zone-modern {
      display: flex; align-items: center; gap: 14px;
      padding: 16px; border-radius: 8px;
      border: 2px dashed rgba(44, 170, 160, 0.3);
      background: rgba(44, 170, 160, 0.03);
      cursor: pointer; transition: all 0.2s;
    }
    .upload-zone-modern:hover {
      border-color: var(--violet); background: rgba(44, 170, 160, 0.08);
    }
    .uz-icon {
      width: 42px; height: 42px; border-radius: 8px;
      background: var(--violet-soft); color: var(--violet-light);
      display: flex; align-items: center; justify-content: center;
      font-size: 1.3rem; flex-shrink: 0;
    }
    .uz-text { display: flex; flex-direction: column; gap: 2px; }
    .uz-text strong { font-size: 0.82rem; font-weight: 700; color: var(--text); }
    .uz-text small { font-size: 0.7rem; color: var(--text-2); }

    /* Notes & Activity Timeline */
    .notes-timeline { display: flex; flex-direction: column; gap: 14px; max-height: 260px; overflow-y: auto; }
    .note-bubble { display: flex; gap: 12px; align-items: flex-start; }
    .note-av {
      width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
      background: linear-gradient(135deg, var(--violet-2), var(--teal-2));
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 800; color: #fff;
    }
    .note-content {
      flex: 1; background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border); border-radius: 8px;
      padding: 10px 14px;
    }
    .note-meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .note-author { font-size: 0.8rem; font-weight: 800; color: var(--violet-light); }
    .note-time { font-size: 0.65rem; color: var(--text-3); }
    .note-text { font-size: 0.84rem; color: var(--text); line-height: 1.5; }
    .notes-empty { font-size: 0.8rem; color: var(--text-2); text-align: center; padding: 18px; }

    .add-note-box { display: flex; flex-direction: column; gap: 10px; margin-top: 6px; }
    .add-note-box textarea {
      width: 100%; padding: 12px 15px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border); border-radius: 8px;
      color: var(--text); font-family: inherit; font-size: 0.85rem;
      outline: none; resize: none; transition: all 0.2s;
    }
    .add-note-box textarea:focus { border-color: var(--violet); background: rgba(44, 170, 160, 0.06); box-shadow: 0 0 0 3px rgba(44, 170, 160, 0.12); }
    .btn-send-note-modern {
      align-self: flex-end; display: inline-flex; align-items: center; gap: 8px;
      padding: 9px 20px; border-radius: 8px; border: none;
      background: linear-gradient(135deg, var(--violet), var(--violet-2));
      color: #fff; font-weight: 700; font-size: 0.82rem; cursor: pointer;
      box-shadow: 0 4px 16px var(--violet-glow); transition: all 0.2s;
    }
    .mention-user-row:hover { background: rgba(44, 170, 160, 0.22) !important; }
    ::ng-deep .mention-pill {
      background: rgba(44, 170, 160, 0.2);
      color: #5eead4;
      border: 1px solid rgba(44, 170, 160, 0.35);
      padding: 1px 6px;
      border-radius: 6px;
      font-weight: 700;
      display: inline-block;
      direction: rtl;
    }
    :host-context(body.light-theme) ::ng-deep .mention-pill {
      background: rgba(44, 170, 160, 0.12);
      color: #1a756e;
      border-color: rgba(44, 170, 160, 0.25);
    }
    :host-context(body.light-theme) .mention-suggestions-box {
      background: #ffffff !important;
      border: 1px solid rgba(44, 170, 160, 0.25) !important;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15) !important;
    }
    :host-context(body.light-theme) .mention-suggestions-box .mention-user-row:hover {
      background: rgba(44, 170, 160, 0.08) !important;
    }

    /* ── LIGHT THEME OVERRIDES FOR DETAIL DRAWER ─────────────────────── */
    :host-context(body.light-theme) .detail-drawer,
    :host-context(body.light-theme) .detail-drawer {
      background: #ffffff !important;
      border: 1px solid rgba(44, 170, 160, 0.2) !important;
      box-shadow: 0 25px 70px rgba(15, 23, 42, 0.18) !important;
    }
    :host-context(body.light-theme) .drawer-hd,
    :host-context(body.light-theme) .drawer-hd {
      background: rgba(44, 170, 160, 0.05) !important;
      border-bottom-color: rgba(44, 170, 160, 0.12) !important;
    }
    :host-context(body.light-theme) .drawer-title,
    :host-context(body.light-theme) .drawer-title {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .pipeline-switcher,
    :host-context(body.light-theme) .pipeline-switcher {
      background: rgba(248, 250, 252, 0.8) !important;
      border-bottom-color: rgba(44, 170, 160, 0.12) !important;
    }
    :host-context(body.light-theme) .ps-step,
    :host-context(body.light-theme) .ps-step {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.2) !important;
      color: #475569 !important;
    }
    :host-context(body.light-theme) .ps-step.active,
    :host-context(body.light-theme) .ps-step.active {
      background: #1a756e !important;
      border-color: #1a756e !important;
      color: #ffffff !important;
      box-shadow: 0 4px 14px rgba(26, 117, 110, 0.3) !important;
    }
    :host-context(body.light-theme) .pricing-hero-card,
    :host-context(body.light-theme) .pricing-hero-card {
      background: rgba(44, 170, 160, 0.05) !important;
      border-color: rgba(44, 170, 160, 0.18) !important;
    }
    :host-context(body.light-theme) .ph-lbl,
    :host-context(body.light-theme) .ph-lbl {
      color: #64748b !important;
    }
    :host-context(body.light-theme) .ph-val,
    :host-context(body.light-theme) .ph-val {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .drawer-card,
    :host-context(body.light-theme) .drawer-card {
      background: #f8fafc !important;
      border-color: rgba(44, 170, 160, 0.15) !important;
    }
    :host-context(body.light-theme) .dc-head,
    :host-context(body.light-theme) .dc-head {
      color: #1a756e !important;
    }
    :host-context(body.light-theme) .dc-body,
    :host-context(body.light-theme) .dc-body {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .tc-name,
    :host-context(body.light-theme) .tc-name {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .upload-zone-modern,
    :host-context(body.light-theme) .upload-zone-modern {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.25) !important;
    }
    :host-context(body.light-theme) .uz-text strong,
    :host-context(body.light-theme) .uz-text strong {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .note-content,
    :host-context(body.light-theme) .note-content {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.15) !important;
    }
    :host-context(body.light-theme) .note-author,
    :host-context(body.light-theme) .note-author {
      color: #1a756e !important;
    }
    :host-context(body.light-theme) .note-text,
    :host-context(body.light-theme) .note-text {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .add-note-box textarea,
    :host-context(body.light-theme) .add-note-box textarea {
      background: #ffffff !important;
      border-color: rgba(44, 170, 160, 0.2) !important;
      color: #0f172a !important;
    }
    .btn-send-note:disabled { opacity: 0.4; cursor: not-allowed; }

    /* ── CREATE MODAL ───────────────────────────────────────────── */
    .crm-modal-backdrop {
      position: fixed; inset: 0; z-index: 1200;
      background: rgba(0,0,0,0.75);
      backdrop-filter: blur(10px);
      display: flex; align-items: center; justify-content: center;
      padding: 20px;
    }
    .create-modal {
      width: 100%; max-width: 640px;
      background: linear-gradient(90deg, rgba(9, 9, 24, 0.95) 0%, rgba(9, 9, 24, 0.7) 60%, rgba(9, 9, 24, 0.9) 100%);
      border: 1px solid rgba(44,170,160,0.2);
      border-radius: 8px;
      box-shadow: 0 24px 80px rgba(0,0,0,0.7);
      animation: modalIn 0.25s cubic-bezier(0.16,1,0.3,1);
      max-height: 90vh; overflow-y: auto;
    }
    @keyframes modalIn {
      from { opacity: 0; transform: translateY(20px) scale(0.96); }
      to   { opacity: 1; transform: none; }
    }
    .modal-hd {
      display: flex; align-items: center; justify-content: space-between;
      padding: 20px 24px; border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .modal-hd h3 { font-size: 1.05rem; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 9px; margin: 0; }
    .close-btn {
      width: 32px; height: 32px; border-radius: 8px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.04); color: var(--text-2);
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      font-size: 0.9rem; transition: all 0.2s; font-family: inherit;
    }
    .close-btn:hover { background: var(--rose-soft); color: var(--rose-light); border-color: rgba(225,29,72,0.2); }
    .modal-body { padding: 20px 24px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .fg { display: flex; flex-direction: column; gap: 6px; }
    .fg.full { grid-column: span 2; }
    .fg label { font-size: 0.65rem; font-weight: 700; color: var(--text-2); text-transform: uppercase; letter-spacing: 1px; }
    .fg input, .fg select, .fg textarea {
      width: 100%; padding: 10px 13px;
      background: rgba(255,255,255,0.04);
      border: 1px solid var(--border); border-radius: 8px;
      color: var(--text); outline: none; font-family: inherit;
      font-size: 0.86rem; transition: all 0.2s;
    }
    /* PrimeNG Luxury MultiSelect Styling */
    ::ng-deep .prime-luxury-multiselect {
      width: 100% !important;
      background: rgba(44, 170, 160, 0.05) !important;
      border: 1px solid var(--border, rgba(44, 170, 160, 0.2)) !important;
      border-radius: 8px !important;
      padding: 4px 8px !important;
      transition: all 0.2s ease !important;
    }
    ::ng-deep .prime-luxury-multiselect:hover,
    ::ng-deep .prime-luxury-multiselect.p-multiselect-focus {
      border-color: var(--violet-light) !important;
      box-shadow: 0 0 0 3px rgba(44, 170, 160, 0.18) !important;
      background: rgba(44, 170, 160, 0.08) !important;
    }
    ::ng-deep .prime-luxury-multiselect .p-multiselect-label {
      padding: 6px 10px !important;
      font-family: inherit !important;
      font-size: 0.85rem !important;
      color: var(--text) !important;
      display: flex !important;
      flex-wrap: wrap !important;
      gap: 6px !important;
    }
    ::ng-deep .prime-luxury-multiselect .p-multiselect-token {
      background: linear-gradient(135deg, rgba(44,170,160,0.25), rgba(6,182,212,0.25)) !important;
      border: 1px solid rgba(44,170,160,0.35) !important;
      color: #ffffff !important;
      border-radius: 8px !important;
      padding: 3px 10px !important;
      font-size: 0.76rem !important;
      font-weight: 700 !important;
    }
    ::ng-deep .prime-luxury-multiselect .p-multiselect-token-icon {
      margin-left: 4px !important;
      color: rgba(255,255,255,0.7) !important;
    }
    ::ng-deep .prime-luxury-multiselect .p-multiselect-token-icon:hover {
      color: #f43f5e !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel,
    ::ng-deep body > .prime-luxury-multiselect-panel,
    ::ng-deep .p-multiselect-panel {
      background: #10101e !important;
      border: 1px solid rgba(44, 170, 160, 0.3) !important;
      border-radius: 8px !important;
      box-shadow: 0 20px 60px rgba(0,0,0,0.85) !important;
      backdrop-filter: blur(16px) !important;
      z-index: 99999999 !important;
      overflow: hidden !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-header,
    ::ng-deep .p-multiselect-panel .p-multiselect-header {
      background: rgba(255,255,255,0.04) !important;
      border-bottom: 1px solid rgba(44, 170, 160, 0.2) !important;
      padding: 10px 14px !important;
      border-radius: 8px 8px 0 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter-container,
    ::ng-deep .p-multiselect-panel .p-multiselect-filter-container {
      position: relative !important;
      flex: 1 !important;
      width: 100% !important;
      display: flex !important;
      align-items: center !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter,
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter-input,
    ::ng-deep .prime-luxury-multiselect-panel .p-inputtext,
    ::ng-deep .p-multiselect-panel .p-multiselect-filter,
    ::ng-deep .p-multiselect-panel .p-inputtext {
      width: 100% !important;
      background: rgba(0, 0, 0, 0.3) !important;
      border: 1px solid rgba(44, 170, 160, 0.3) !important;
      color: #ffffff !important;
      border-radius: 8px !important;
      padding: 8px 36px 8px 12px !important;
      font-size: 0.84rem !important;
      font-family: inherit !important;
      outline: none !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter-icon,
    ::ng-deep .prime-luxury-multiselect-panel .p-inputicon,
    ::ng-deep .p-multiselect-panel .p-multiselect-filter-icon {
      position: absolute !important;
      right: 12px !important;
      left: auto !important;
      top: 50% !important;
      transform: translateY(-50%) !important;
      color: #5eead4 !important;
      font-size: 0.85rem !important;
      pointer-events: none !important;
      z-index: 5 !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item-group,
    ::ng-deep .p-multiselect-panel .p-multiselect-item-group {
      background: rgba(44, 170, 160, 0.08) !important;
      color: var(--violet-light, #5eead4) !important;
      font-weight: 800 !important;
      font-size: 0.8rem !important;
      padding: 8px 14px !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item,
    ::ng-deep .p-multiselect-panel .p-multiselect-item {
      padding: 8px 14px !important;
      color: var(--text, #ffffff) !important;
      border-radius: 8px !important;
      margin: 2px 6px !important;
      transition: all 0.15s ease !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item:hover,
    ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item.p-highlight,
    ::ng-deep .p-multiselect-panel .p-multiselect-item:hover,
    ::ng-deep .p-multiselect-panel .p-multiselect-item.p-highlight {
      background: rgba(44,170,160,0.2) !important;
      color: #ffffff !important;
    }
    ::ng-deep .prime-luxury-multiselect-panel .p-checkbox .p-checkbox-box,
    ::ng-deep .p-multiselect-panel .p-checkbox .p-checkbox-box {
      border-radius: 6px !important;
      border-color: rgba(44, 170, 160, 0.4) !important;
      background: rgba(255, 255, 255, 0.05) !important;
    }

    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel,
    :host-context(body.light-theme) ::ng-deep body > .prime-luxury-multiselect-panel,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel,
    :host-context(body.light-theme) ::ng-deep body > .prime-luxury-multiselect-panel,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      box-shadow: 0 16px 45px rgba(15, 23, 42, 0.18) !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-header,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-header,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-header,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-header {
      background: #f8fafc !important;
      border-bottom-color: #e2e8f0 !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter-input,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-inputtext,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-filter,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-inputtext,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-filter-input,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-inputtext,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-filter,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-inputtext {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      color: #0f172a !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item-group,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item-group,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item-group,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item-group {
      background: #f1f5f9 !important;
      color: #475569 !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item .p-item-name,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item .p-item-name {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item:hover,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item.p-highlight,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item:hover,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item.p-highlight,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item:hover,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-multiselect-item.p-highlight,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item:hover,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-multiselect-item.p-highlight {
      background: rgba(44, 170, 160, 0.12) !important;
      color: #1a756e !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect .p-multiselect-token {
      background: rgba(44, 170, 160, 0.12) !important;
      color: #1a756e !important;
      border-color: rgba(44, 170, 160, 0.25) !important;
    }
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-checkbox .p-checkbox-box,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-checkbox .p-checkbox-box,
    :host-context(body.light-theme) ::ng-deep .prime-luxury-multiselect-panel .p-checkbox .p-checkbox-box,
    :host-context(body.light-theme) ::ng-deep .p-multiselect-panel .p-checkbox .p-checkbox-box {
      background: #f8fafc !important;
      border-color: #cbd5e1 !important;
    }

    .fg input:focus, .fg select:focus, .fg textarea:focus {
      border-color: var(--violet); background: rgba(44,170,160,0.06);
      box-shadow: 0 0 0 3px rgba(44,170,160,0.12);
    }
    .fg select option { background: #12121e; color: var(--text); }
    .fg textarea { resize: vertical; }
    .req { color: var(--rose-light); }
    .margin-preview {
      display: flex; align-items: center; gap: 8px;
      background: var(--emerald-soft); border: 1px solid rgba(16,185,129,0.2);
      padding: 10px 14px; border-radius: 8px;
      font-size: 0.82rem; color: var(--emerald-light); font-weight: 600;
    }
    .margin-preview strong { font-size: 1rem; }
    .modal-ft {
      display: flex; justify-content: flex-end; gap: 10px;
      padding: 16px 24px; border-top: 1px solid rgba(255,255,255,0.07);
    }
    .btn-cancel {
      padding: 9px 18px; border-radius: 8px;
      border: 1px solid var(--border); background: rgba(255,255,255,0.04);
      color: var(--text-2); font-size: 0.84rem; font-weight: 600;
      cursor: pointer; transition: all 0.2s; font-family: inherit;
    }
    .btn-cancel:hover { background: rgba(255,255,255,0.08); color: #fff; }
    .btn-save {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 9px 20px; border-radius: 8px; border: none;
      background: linear-gradient(135deg, var(--violet), var(--violet-2));
      color: #fff; font-weight: 700; font-size: 0.84rem;
      cursor: pointer; transition: all 0.25s; font-family: inherit;
      box-shadow: 0 4px 16px var(--violet-glow);
    }
    .btn-save:hover:not(:disabled) { box-shadow: 0 8px 24px var(--violet-glow); }
    .btn-save:disabled { opacity: 0.4; cursor: not-allowed; }

    /* ── LIGHTBOX ────────────────────────────────────────────────── */
    .lightbox {
      position: fixed; inset: 0; z-index: 9999999;
      background: rgba(0,0,0,0.92);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
    }
    .lb-modal-wrapper {
      display: flex; flex-direction: column; align-items: center; gap: 14px;
      max-width: 94vw; max-height: 94vh;
    }
    .lb-modal-wrapper img {
      max-width: 90vw; max-height: 80vh;
      border-radius: 8px; object-fit: contain;
      box-shadow: 0 0 80px rgba(0,0,0,0.8);
    }
    .lb-toolbar-bottom {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center;
    }
    .btn-lb-action {
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #fff; text-decoration: none; padding: 8px 18px;
      border-radius: 8px; font-size: 0.85rem; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      transition: all 0.2s ease; font-family: inherit;
    }
    .btn-lb-action:hover {
      background: rgba(255, 255, 255, 0.22);
      transform: translateY(-1px);
    }
    .btn-lb-download {
      background: linear-gradient(135deg, #10b981, #059669);
      border-color: #10b981;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);
    }
    .btn-lb-download:hover {
      background: linear-gradient(135deg, #34d399, #10b981);
    }
    .lb-close {
      position: absolute; top: 20px; right: 20px;
      width: 40px; height: 40px; border-radius: 8px;
      background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15);
      color: #fff; font-size: 1rem; cursor: pointer;
      display: flex; align-items: center; justify-content: center; transition: background 0.2s;
    }
    .lb-close:hover { background: rgba(255,255,255,0.2); }

    /* ── RESPONSIVE ─────────────────────────────────────────────── */
    @media (max-width: 768px) {
      .tb-shell { padding: 16px; }
      .detail-drawer { width: 100%; }
      .form-grid { grid-template-columns: 1fr; }
      .fg.full { grid-column: span 1; }
    }

    :host-context(body.light-theme) .create-modal {
      background: #ffffff !important;
      border-color: #e2e8f0 !important;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.16) !important;
    }
    :host-context(body.light-theme) .modal-hd {
      background: #f8fafc !important;
      border-bottom-color: #e2e8f0 !important;
    }
    :host-context(body.light-theme) .modal-hd h3 {
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .modal-ft {
      background: #f8fafc !important;
      border-top-color: #e2e8f0 !important;
    }
    :host-context(body.light-theme) .fg input,
    :host-context(body.light-theme) .fg select,
    :host-context(body.light-theme) .fg textarea {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      color: #0f172a !important;
    }
    :host-context(body.light-theme) .btn-cancel,
    :host-context(body.light-theme) .btn-ghost {
      background: #f1f5f9 !important;
      border-color: #cbd5e1 !important;
      color: #334155 !important;
    }
    :host-context(body.light-theme) .btn-cancel:hover,
    :host-context(body.light-theme) .btn-ghost:hover {
      background: #e2e8f0 !important;
      color: #0f172a !important;
    }
  `]
})
export class TasksBoardComponent implements OnInit {
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private pendingTaskIdFromUrl: number | null = null;

  tasks: any[] = [];
  deals: any[] = [];
  departments: any[] = [];

  priorityList = [
    { id: 'low', label: 'منخفضة' },
    { id: 'medium', label: 'متوسطة' },
    { id: 'high', label: 'عالية' },
    { id: 'urgent', label: 'عاجلة جداً' }
  ];

  statusList = [
    { id: 'new', label: 'جديد' },
    { id: 'in_progress', label: 'قيد التنفيذ' },
    { id: 'content_creator', label: 'كتابة المحتوى' },
    { id: 'in_review', label: 'قيد المراجعة' },
    { id: 'client_feedback', label: 'ملاحظات العميل' },
    { id: 'done', label: 'مكتمل' }
  ];

  columns = [
    { key: 'new',             title: 'جديد',             color: '#5eead4' },
    { key: 'in_progress',     title: 'قيد التنفيذ',     color: '#fbbf24' },
    { key: 'content_creator', title: 'كتابة المحتوى', color: '#f472b6' },
    { key: 'in_review',       title: 'قيد المراجعة',     color: '#67e8f9' },
    { key: 'client_feedback', title: 'ملاحظات العميل', color: '#93c5fd' },
    { key: 'done',            title: 'مكتمل',            color: '#6ee7b7' },
  ];

  showCreateModal = false;
  selectedTask: any = null;
  expandedImageUrl: string | null = null;
  newNoteText = '';
  computedMarginVal = 0;
  boardLoading = true;
  loading = false;
  taskForm!: FormGroup;

  draggingTask: any = null;
  dragOverCol: string | null = null;

  currentUser: any = null;

  ngOnInit(): void {
    try {
      const uStr = localStorage.getItem('mediaglow_user') || sessionStorage.getItem('mediaglow_user');
      if (uStr) this.currentUser = JSON.parse(uStr);
    } catch {}

    this.route.queryParams.subscribe(params => {
      const tid = params['taskId'] ? Number(params['taskId']) : null;
      if (tid) {
        this.pendingTaskIdFromUrl = tid;
        this.checkAndOpenTaskFromUrl();
      }
    });

    this.initForm();
    this.loadData();
  }

  isEmployee(): boolean { return this.currentUser?.role === 'employee'; }
  isClient(): boolean { return this.currentUser?.role === 'client'; }
  isDepartmentManager(): boolean { return this.currentUser?.role === 'department_manager'; }
  isSuperAdmin(): boolean { return this.currentUser?.role === 'super_admin'; }
  isAdmin(): boolean { return ['super_admin', 'admin'].includes(this.currentUser?.role); }
  isAdminOrManager(): boolean {
    if (!this.currentUser) return false;
    const role = this.currentUser.role || '';
    return ['super_admin', 'admin', 'department_manager', 'manager'].includes(role);
  }

  canMoveTaskToStatus(targetColKey: string): { allowed: boolean, message?: string } {
    if (this.isSuperAdmin() || this.isAdmin()) {
      return { allowed: true };
    }
    const completedStatuses = ['done', 'completed', 'approved'];
    const clientReviewStatuses = ['client_review', 'client_feedback'];

    if (this.isEmployee()) {
      if (completedStatuses.includes(targetColKey) || clientReviewStatuses.includes(targetColKey)) {
        return {
          allowed: false,
          message: 'الموظف غير مصرح له بنقل المهمة إلى مكتمل أو ملاحظات العميل. يمكنك تحويلها إلى قيد المراجعة الفنية فقط.'
        };
      }
      return { allowed: true };
    }

    if (this.isDepartmentManager()) {
      if (completedStatuses.includes(targetColKey)) {
        return {
          allowed: false,
          message: 'مدير القسم غير مصرح له بإنهاء المهمة كمكتمل. الاعتماد النهائي حصري للعميل بعد مراجعته وموافقته.'
        };
      }
      return { allowed: true };
    }

    return { allowed: true };
  }

  canReopenCompletedTasks(): boolean {
    if (!this.currentUser) return false;
    const role = (this.currentUser.role || '').toLowerCase().trim();
    const allowed = [
      'super_admin', 'super admin',
      'admin',
      'manager', 'مدير', 'مدير النظام',
      'department_manager', 'department manager', 'مدير قسم', 'مدير القسم'
    ];
    if (allowed.includes(role)) return true;
    if (this.currentUser.roles && Array.isArray(this.currentUser.roles)) {
      if (this.currentUser.roles.some((r: any) => {
        const slug = (r.slug || r.name || '').toLowerCase().trim();
        return allowed.includes(slug);
      })) {
        return true;
      }
    }
    return false;
  }

  isRegularEmployee(): boolean {
    if (!this.currentUser) return false;
    const role = this.currentUser.role;
    const hasElevated = ['super_admin', 'admin', 'department_manager', 'account_manager'].includes(role) ||
      (this.currentUser.roles && this.currentUser.roles.some((r: any) => ['super_admin', 'admin', 'department_manager', 'account_manager'].includes(r.slug)));
    return !hasElevated && (role === 'employee' || this.isEmployee());
  }

  canApproveOnBehalfOfClient(task: any): boolean {
    if (!task) return false;
    const role = this.currentUser?.role;
    const isStaffApprover = ['super_admin', 'admin', 'account_manager'].includes(role) ||
      (this.currentUser?.roles && this.currentUser.roles.some((r: any) => ['super_admin', 'admin', 'account_manager'].includes(r.slug)));
    return isStaffApprover && task.status === 'client_review';
  }

  isCreateTaskPhotoDept(): boolean {
    const deptId = this.taskForm?.get('department_id')?.value;
    const dept = this.departments.find(d => d.id === deptId);
    if (!dept) return false;
    const n = (dept.name || '').toLowerCase();
    return n.includes('تصوير') || n.includes('مونتاج') || n.includes('photo') || n.includes('edit');
  }

  isCreateTaskSocialDept(): boolean {
    const deptId = this.taskForm?.get('department_id')?.value;
    const dept = this.departments.find(d => d.id === deptId);
    if (!dept) return false;
    const n = (dept.name || '').toLowerCase();
    return n.includes('سوشيال') || n.includes('social');
  }

  get assignableUsers(): any[] {
    const list = (this.allUsers || []).filter((u: any) => u.role !== 'client' && !u.is_hold);
    if (this.isDepartmentManager()) {
      const myDeptId = this.currentUser?.department_id || this.currentUser?.department?.id;
      if (myDeptId) {
        return list.filter((u: any) => Number(u.department_id || u.department?.id) === Number(myDeptId));
      }
    }
    return list;
  }

  get mentionableUsers(): any[] {
    return (this.allUsers || []).filter((u: any) => u.role !== 'client' && !u.is_hold);
  }

  get employeeUsers(): any[] {
    return this.assignableUsers;
  }

  createTaskFiles: File[] = [];

  onCreateTaskFilesSelected(event: any): void {
    const files = event.target?.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        this.createTaskFiles.push(files[i]);
      }
    }
  }

  removeCreateTaskFile(index: number): void {
    this.createTaskFiles.splice(index, 1);
  }

  initForm(): void {
    this.taskForm = this.fb.group({
      title:               ['', Validators.required],
      deal_id:             [null],
      is_standalone:       [false],
      assigned_to:         [null],
      department_id:       [null],
      client_price:        [0],
      employee_price:      [0],
      shooting_date:       [''],
      delivery_date:       [''],
      dates_not_specified: [false],
      start_date:          [''],
      end_date:            [''],
      due_date:            [''],
      status:              ['new', Validators.required],
      priority:            ['medium', Validators.required],
      scope:               [''],
      description:         ['']
    });
  }

  showHistoryModal = false;
  isWideDrawer = false;
  activeDrawerTab: 'details' | 'subtasks' | 'history' = 'details';
  newSubtaskTitle = '';
  showNewSubtaskForm = false;
  selectedSubtask: any = null;
  showSubtaskDetailModal = false;

  selectSubtaskInDrawer(st: any): void { this.openTaskDetail(st); }
  openSubtaskDetail(subtask: any): void { this.openTaskDetail(subtask); }

  findParentTask(parentId: number): any {
    return (this.tasks || []).find(t => t.id === parentId) || { id: parentId, title: 'المهمة الرئيسية' };
  }

  getTaskTitle(parentId: number): string {
    const p = (this.tasks || []).find(t => t.id === parentId);
    return p ? p.title : 'المهمة الرئيسية';
  }

  deleteSubtaskAttachment(subtask: any, att: any, event: Event): void {
    event.stopPropagation();
    this.confirmService.confirm({
      title: 'حذف مرفق المهمة الفرعية',
      message: 'هل أنت تأكد من رغبتك في حذف هذا المرفق للمهمة الفرعية؟',
      confirmText: 'نعم، حذف المرفق',
      cancelText: 'إلغاء وتراجع',
      type: 'danger',
      icon: 'fa-solid fa-paperclip',
      accept: () => {
        this.apiService.deleteTaskAttachment(subtask.id, att.id).subscribe({
          next: () => {
            subtask.attachments = (subtask.attachments || []).filter((a: any) => a.id !== att.id);
            this.toastService.success('تم حذف المرفق بنجاح');
          },
          error: (err) => {
            this.toastService.error(err?.error?.message || 'تعذر حذف المرفق');
          }
        });
      }
    });
  }

  onSubtaskDetailFileSelected(event: any): void {
    const file = event.target.files && event.target.files[0];
    if (file && this.selectedSubtask) {
      const fd = new FormData();
      fd.append('file', file);
      this.apiService.addTaskAttachment(this.selectedSubtask.id, fd).subscribe({
        next: (res) => {
          if (res && res.data) {
            if (!this.selectedSubtask.attachments) this.selectedSubtask.attachments = [];
            this.selectedSubtask.attachments.push(res.data);
            this.toastService.success('تم رفع المرفق بنجاح');
          }
        },
        error: (err) => {
          this.toastService.error(err?.error?.message || 'تعذر رفع المرفق');
        }
      });
    }
  }

  showSubtaskModal = false;
  subtaskForm = { title: '', description: '', priority: 'medium', user_ids: [] as number[], file: null as File | null };
  subtaskFilePreview: string | null = null;

  resetSubtaskForm(): void {
    this.subtaskForm = { title: '', description: '', priority: 'medium', user_ids: [], file: null };
    this.subtaskFilePreview = null;
    this.newSubtaskTitle = '';
  }

  closeSubtaskModal(): void {
    this.showSubtaskModal = false;
    this.resetSubtaskForm();
  }

  toggleNewSubtaskForm(): void {
    if (this.showNewSubtaskForm) {
      this.closeNewSubtaskForm();
    } else {
      this.resetSubtaskForm();
      this.showNewSubtaskForm = true;
    }
  }

  closeNewSubtaskForm(): void {
    this.showNewSubtaskForm = false;
    this.resetSubtaskForm();
  }

  openSubtaskModal(): void {
    this.resetSubtaskForm();
    this.showSubtaskModal = true;
  }
  onSubtaskUserSelect(eventOrId: any): void {
    if (!eventOrId) return;
    const uid = typeof eventOrId === 'object' && eventOrId.value !== undefined ? Number(eventOrId.value) : Number(eventOrId);
    if (uid && !this.subtaskForm.user_ids.includes(uid)) {
      this.subtaskForm.user_ids.push(uid);
    }
  }

  removeSubtaskUser(uid: number): void {
    this.subtaskForm.user_ids = this.subtaskForm.user_ids.filter(id => id !== uid);
  }

  getUserName(uid: number): string {
    const u = this.allUsers.find(x => x.id === uid);
    return u ? u.name : 'موظف';
  }

  onSubtaskFileSelected(event: any): void {
    const file = event.target.files && event.target.files[0];
    if (file) {
      this.subtaskForm.file = file;
      if (file.type.includes('image')) {
        const reader = new FileReader();
        reader.onload = (e: any) => this.subtaskFilePreview = e.target.result;
        reader.readAsDataURL(file);
      } else {
        this.subtaskFilePreview = null;
      }
    }
  }

  saveFullSubtask(): void {
    if (!this.subtaskForm.title.trim() || !this.selectedTask) return;
    const formData = new FormData();
    formData.append('title', this.subtaskForm.title.trim());
    if (this.subtaskForm.description.trim()) {
      formData.append('description', this.subtaskForm.description.trim());
    }
    formData.append('priority', this.subtaskForm.priority);
    if (this.subtaskForm.user_ids.length) {
      formData.append('user_ids', JSON.stringify(this.subtaskForm.user_ids));
    }
    if (this.subtaskForm.file) {
      formData.append('file', this.subtaskForm.file);
    }

    this.apiService.createSubtask(this.selectedTask.id, formData).subscribe(res => {
      if (res && res.data) {
        const newSt = res.data;
        newSt.parent = { id: this.selectedTask.id, title: this.selectedTask.title };
        if (!this.selectedTask.subtasks) this.selectedTask.subtasks = [];
        this.selectedTask.subtasks.push(newSt);
        if (!this.tasks.some(t => t.id === newSt.id)) {
          this.tasks.push(newSt);
        }
        this.closeSubtaskModal();
        this.closeNewSubtaskForm();
        this.loadTaskActivities(this.selectedTask.id);
      }
    });
  }

  allUsers: any[] = [];
  groupedUsers: any[] = [];
  taskActivities: any[] = [];

  addSubtask(): void {
    if (!this.newSubtaskTitle.trim() || !this.selectedTask) return;
    const title = this.newSubtaskTitle.trim();
    this.apiService.createSubtask(this.selectedTask.id, title).subscribe(res => {
      if (res && res.data) {
        const newSt = res.data;
        newSt.parent = { id: this.selectedTask.id, title: this.selectedTask.title };
        if (!this.selectedTask.subtasks) this.selectedTask.subtasks = [];
        this.selectedTask.subtasks.push(newSt);
        if (!this.tasks.some(t => t.id === newSt.id)) {
          this.tasks.push(newSt);
        }
        this.newSubtaskTitle = '';
        this.loadTaskActivities(this.selectedTask.id);
      }
    });
  }

  isSubtaskCompleted(s: any): boolean {
    if (!s) return false;
    return ['done', 'completed', 'approved'].includes(s.status) || !!s.is_completed;
  }

  getSubtaskStatusLabel(status: string): string {
    switch (status) {
      case 'done':
      case 'completed':
      case 'approved':
        return 'مكتمل';
      case 'in_review':
      case 'client_review':
      case 'review':
      case 'awaiting_approval':
        return 'قيد المراجعة';
      case 'content_creator':
        return 'كتابة المحتوى';
      case 'client_feedback':
      case 'needs_revision':
      case 'revision_requested':
        return 'ملاحظات العميل';
      case 'new':
      case 'todo':
      case 'pending':
        return 'جديد';
      case 'in_progress':
      case 'progress':
      case 'active':
      default:
        return 'قيد التنفيذ';
    }
  }

  getSubtaskStatusColor(status: string): string {
    switch (status) {
      case 'done':
      case 'completed':
      case 'approved':
        return '#34d399';
      case 'in_review':
      case 'client_review':
      case 'review':
      case 'awaiting_approval':
        return '#67e8f9';
      case 'content_creator':
        return '#f472b6';
      case 'client_feedback':
      case 'needs_revision':
      case 'revision_requested':
        return '#93c5fd';
      case 'new':
      case 'todo':
      case 'pending':
        return '#5eead4';
      case 'in_progress':
      case 'progress':
      case 'active':
      default:
        return '#fbbf24';
    }
  }

  getSubtaskStatusBg(status: string): string {
    switch (status) {
      case 'done':
      case 'completed':
      case 'approved':
        return 'rgba(16, 185, 129, 0.15)';
      case 'in_review':
      case 'client_review':
      case 'review':
      case 'awaiting_approval':
        return 'rgba(6, 182, 212, 0.15)';
      case 'content_creator':
        return 'rgba(244, 114, 182, 0.15)';
      case 'client_feedback':
      case 'needs_revision':
      case 'revision_requested':
        return 'rgba(56, 189, 248, 0.15)';
      case 'new':
      case 'todo':
      case 'pending':
        return 'rgba(94, 234, 212, 0.15)';
      case 'in_progress':
      case 'progress':
      case 'active':
      default:
        return 'rgba(245, 158, 11, 0.15)';
    }
  }

  getSubtaskStatusIcon(status: string): string {
    switch (status) {
      case 'done':
      case 'completed':
      case 'approved':
        return 'fa-circle-check';
      case 'in_review':
      case 'client_review':
      case 'review':
      case 'awaiting_approval':
        return 'fa-glasses';
      case 'content_creator':
        return 'fa-pen-nib';
      case 'client_feedback':
      case 'needs_revision':
      case 'revision_requested':
        return 'fa-comment-dots';
      case 'new':
      case 'todo':
      case 'pending':
        return 'fa-circle-plus';
      case 'in_progress':
      case 'progress':
      case 'active':
      default:
        return 'fa-spinner';
    }
  }

  toggleSubtaskStatus(task: any, subtask: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    const isCompleted = this.isSubtaskCompleted(subtask);
    const newStatus = isCompleted ? 'in_progress' : 'done';
    
    subtask.status = newStatus;
    subtask.is_completed = !isCompleted;

    // 1. Sync on board tasks array so the card moves to the correct column immediately
    const boardTask = this.tasks.find(t => t.id === subtask.id);
    if (boardTask) {
      boardTask.status = newStatus;
      boardTask.is_completed = subtask.is_completed;
    }

    // 2. Sync selectedSubtask if currently open
    if (this.selectedSubtask && this.selectedSubtask.id === subtask.id) {
      this.selectedSubtask.status = newStatus;
      this.selectedSubtask.is_completed = subtask.is_completed;
    }

    // 3. Persist to API
    this.apiService.toggleSubtask(subtask.id).subscribe({
      next: (res) => {
        if (res && res.data) {
          subtask.status = res.data.status;
          subtask.is_completed = this.isSubtaskCompleted(res.data);
          if (boardTask) {
            boardTask.status = res.data.status;
            boardTask.is_completed = subtask.is_completed;
          }
          if (this.selectedSubtask && this.selectedSubtask.id === subtask.id) {
            this.selectedSubtask.status = res.data.status;
            this.selectedSubtask.is_completed = subtask.is_completed;
          }
        }
        if (task && task.id) {
          this.loadTaskActivities(task.id);
        }
      },
      error: () => {
        subtask.status = isCompleted ? 'done' : 'in_progress';
        subtask.is_completed = isCompleted;
        if (boardTask) {
          boardTask.status = subtask.status;
          boardTask.is_completed = isCompleted;
        }
        if (this.selectedSubtask && this.selectedSubtask.id === subtask.id) {
          this.selectedSubtask.status = subtask.status;
          this.selectedSubtask.is_completed = isCompleted;
        }
      }
    });
  }

  updateSubtaskStage(task: any, subtask: any, newStatus: string, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (!subtask || subtask.status === newStatus) return;

    const check = this.canMoveTaskToStatus(newStatus);
    if (!check.allowed) {
      this.toastService.error(check.message || 'ليس لديك صلاحية لتغيير المهمة الفرعية لهذه الحالة');
      return;
    }

    const oldStatus = subtask.status;
    subtask.status = newStatus;
    subtask.is_completed = this.isSubtaskCompleted(subtask);

    // 1. Sync on board tasks array so the card moves to the correct column immediately
    const boardTask = this.tasks.find(t => t.id === subtask.id);
    if (boardTask) {
      boardTask.status = newStatus;
      boardTask.is_completed = subtask.is_completed;
    }

    // 2. Sync selectedSubtask if currently open
    if (this.selectedSubtask && this.selectedSubtask.id === subtask.id) {
      this.selectedSubtask.status = newStatus;
      this.selectedSubtask.is_completed = subtask.is_completed;
    }

    // 3. Persist to API
    this.apiService.toggleSubtask(subtask.id, newStatus).subscribe({
      next: (res) => {
        if (res && res.data) {
          subtask.status = res.data.status;
          subtask.is_completed = this.isSubtaskCompleted(res.data);
          if (boardTask) {
            boardTask.status = res.data.status;
            boardTask.is_completed = subtask.is_completed;
          }
          if (this.selectedSubtask && this.selectedSubtask.id === subtask.id) {
            this.selectedSubtask.status = res.data.status;
            this.selectedSubtask.is_completed = subtask.is_completed;
          }
        }
        if (task && task.id) {
          this.loadTaskActivities(task.id);
        }
      },
      error: () => {
        subtask.status = oldStatus;
        subtask.is_completed = this.isSubtaskCompleted(subtask);
        if (boardTask) {
          boardTask.status = oldStatus;
          boardTask.is_completed = subtask.is_completed;
        }
        if (this.selectedSubtask && this.selectedSubtask.id === subtask.id) {
          this.selectedSubtask.status = oldStatus;
          this.selectedSubtask.is_completed = subtask.is_completed;
        }
      }
    });
  }

  deleteSubtask(task: any, subtask: any): void {
    if (!this.isSuperAdmin()) {
      this.toastService.error('غير مصرح لك بحذف المهام الفرعية. الحذف مقتصر حصرياً على السوبر أدمن');
      return;
    }

    this.apiService.deleteSubtask(subtask.id).subscribe(() => {
      if (task.subtasks) {
        task.subtasks = task.subtasks.filter((s: any) => s.id !== subtask.id);
      }
      this.tasks = (this.tasks || []).filter(t => t.id !== subtask.id);
      this.loadTaskActivities(task.id);
    });
  }

  getCompletedSubtasksCount(task: any): number {
    if (!task || !task.subtasks) return 0;
    return task.subtasks.filter((s: any) => this.isSubtaskCompleted(s)).length;
  }

  getSubtasksProgressPercent(task: any): number {
    if (!task || !task.subtasks || !task.subtasks.length) return 0;
    const doneCount = this.getCompletedSubtasksCount(task);
    return Math.round((doneCount / task.subtasks.length) * 100);
  }

  loadData(): void {
    if (!this.tasks.length) {
      this.boardLoading = true;
    }
    this.apiService.getTasks().subscribe({
      next: res => {
        this.tasks = Array.isArray(res) ? res : (res?.data || []);
        this.boardLoading = false;
        this.checkAndOpenTaskFromUrl();
      },
      error: () => {
        this.boardLoading = false;
      }
    });
    this.apiService.getDeals().subscribe(res => {
      this.deals = Array.isArray(res) ? res : (res?.data || []);
    });
    this.apiService.getDepartments().subscribe(res => {
      this.departments = Array.isArray(res) ? res : (res?.data || []);
    });
    this.apiService.getUsers().subscribe(res => {
      const arr = Array.isArray(res) ? res : (res?.data || []);
      this.allUsers = arr.filter((u: any) => u.role !== 'client' && u.role !== 'Client' && !u.is_hold);
      this.buildGroupedUsers();
    });
  }

  buildGroupedUsers(): void {
    if (!this.allUsers || !this.allUsers.length) {
      this.groupedUsers = [];
      return;
    }

    const deptMap: { [key: string]: any[] } = {};

    this.allUsers.forEach(u => {
      const deptName = u.department?.name || u.department_name || 'عام / بدون قسم';
      if (!deptMap[deptName]) {
        deptMap[deptName] = [];
      }
      deptMap[deptName].push({
        label: u.name,
        value: u.id,
        email: u.email || '',
        user: u
      });
    });

    this.groupedUsers = Object.keys(deptMap).map(deptName => ({
      label: deptName,
      value: deptName,
      items: deptMap[deptName]
    }));
  }

  getTasksForColumn(colKey: string) {
    let list = (this.tasks || []).filter(t => {
      // Respect ticket type filter (main tasks vs subtasks/partials vs all)
      if (this.taskTypeFilter === 'main') {
        if (t.parent_id || t.parent) return false;
      } else if (this.taskTypeFilter === 'partials') {
        if (!t.parent_id && !t.parent) return false;
      }
      // If 'all', include both main tasks and subtasks

      if (colKey === 'done') {
        return t.status === 'done' || t.status === 'approved' || t.status === 'completed';
      }
      if (colKey === 'in_review') {
        return t.status === 'in_review' || t.status === 'client_review' || t.status === 'review' || t.status === 'awaiting_approval';
      }
      if (colKey === 'client_feedback') {
        return t.status === 'client_feedback' || t.status === 'needs_revision' || t.status === 'revision_requested';
      }
      if (colKey === 'in_progress') {
        return t.status === 'in_progress' || t.status === 'progress' || t.status === 'active';
      }
      if (colKey === 'content_creator') {
        return t.status === 'content_creator';
      }
      if (colKey === 'new') {
        return t.status === 'new' || t.status === 'todo' || t.status === 'pending' || !t.status;
      }
      return t.status === colKey;
    });

    if (!this.currentUser) return list;

    const u = this.currentUser;

    // Super Admin & Admin see ALL tasks across all departments
    if (['super_admin', 'admin'].includes(u.role)) {
      // Do not return early; allow toolbar filters and search to apply below
    } else if (u.role === 'employee') {
      // Employee sees ONLY tasks assigned to him
      list = list.filter(t =>
        t.assigned_to === u.id ||
        t.assigned_to_user_id === u.id ||
        t.user_id === u.id ||
        t.assigned_to_name === u.name ||
        (t.users || []).some((x: any) => x.id === u.id || x.email === u.email || x.name === u.name)
      );
    } else if (u.role === 'client') {
      // Client sees ONLY tasks belonging to his deals/projects
      list = list.filter(t =>
        t.client_id === u.id ||
        t.client_name === u.name ||
        t.deal?.client_id === u.id ||
        t.deal?.client_name === u.name ||
        (typeof t.deal?.client === 'string' && t.deal.client.toLowerCase().includes('client')) ||
        (t.status === 'client_review' || t.status === 'in_review' || t.status === 'client_feedback')
      );
    } else if (['department_manager', 'Department Manager'].includes(u.role)) {
      // Department manager sees ALL tasks in his department regardless of assigned employee
      const managerDeptId = u.department_id || u.department?.id;
      list = list.filter(t => {
        const taskDeptId = t.department_id || t.department?.id;
        const subCatDeptId = t.subCategory?.department_id;
        const isAssigned = (t.users || []).some((x: any) => x.id === u.id) || t.assigned_to === u.id;

        if (managerDeptId) {
          return Number(taskDeptId) === Number(managerDeptId) ||
                 Number(subCatDeptId) === Number(managerDeptId) ||
                 isAssigned;
        }
        return isAssigned;
      });
    }

    // Apply Universal PrimeNG Toolbar Filters (Deal, Department, User, Priority, Search) FOR ALL ROLES!
    if (this.selectedDealFilter && this.selectedDealFilter !== 'all') {
      const dealId = Number(this.selectedDealFilter);
      list = list.filter((t: any) => Number(t.deal_id) === dealId || Number(t.deal?.id) === dealId);
    }

    if (this.selectedDepartmentFilter && this.selectedDepartmentFilter !== 'all') {
      const deptId = Number(this.selectedDepartmentFilter);
      list = list.filter((t: any) =>
        Number(t.department_id) === deptId ||
        Number(t.department?.id) === deptId ||
        Number(t.subCategory?.department_id) === deptId
      );
    }

    if (this.selectedUserFilter && this.selectedUserFilter !== 'all') {
      const userId = Number(this.selectedUserFilter);
      list = list.filter((t: any) =>
        Number(t.assigned_to) === userId ||
        Number(t.assigned_to_user_id) === userId ||
        Number(t.user_id) === userId ||
        (t.users || []).some((x: any) => Number(x.id) === userId)
      );
    }

    if (this.selectedPriorityFilter && this.selectedPriorityFilter !== 'all') {
      list = list.filter((t: any) => t.priority === this.selectedPriorityFilter);
    }

    // Filter by ticket type: main (parent tasks), partials (subtasks), or all
    if (this.taskTypeFilter === 'main') {
      list = list.filter((t: any) => !t.parent_id && !t.parent);
    } else if (this.taskTypeFilter === 'partials') {
      list = list.filter((t: any) => !!t.parent_id || !!t.parent);
    }

    const q = (this.searchQuery || this.clientSearchQuery || '').trim().toLowerCase();
    if (q) {
      list = list.filter((t: any) => {
        const titleMatch = t.title && t.title.toLowerCase().includes(q);
        const scopeMatch = t.scope && t.scope.toLowerCase().includes(q);
        const descMatch = t.description && t.description.toLowerCase().includes(q);
        const dealMatch = t.deal && t.deal.title && t.deal.title.toLowerCase().includes(q);
        const assigneeMatch = (t.assignee_name && t.assignee_name.toLowerCase().includes(q)) ||
                              (t.assigned_to_name && t.assigned_to_name.toLowerCase().includes(q));
        const userMatch = (t.users || []).some((u: any) =>
          (u.name && u.name.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q))
        );

        return titleMatch || scopeMatch || descMatch || dealMatch || assigneeMatch || userMatch;
      });
    }

    return list;
  }

  searchQuery = '';
  clientSearchQuery = '';
  clientStatusFilter: 'all' | 'pending' | 'in_progress' | 'done' = 'all';
  selectedDealFilter: string = 'all';
  selectedDepartmentFilter: string = 'all';
  selectedUserFilter: string = 'all';
  selectedPriorityFilter: string = 'all';
  taskTypeFilter: 'all' | 'main' | 'partials' = 'main';

  taskTypeOptions = [
    { label: 'جميع التذاكر (الأساسية والفرعية)', value: 'all' },
    { label: 'الأساسية فقط (Main Tasks)', value: 'main' },
    { label: 'الفرعية فقط (Partials / Subtasks)', value: 'partials' }
  ];

  setTaskTypeFilter(type: 'all' | 'main' | 'partials') {
    this.taskTypeFilter = type;
  }

  getTotalTasksRawCount(): number {
    return (this.tasks || []).length;
  }

  getMainTasksCount(): number {
    return (this.tasks || []).filter((t: any) => !t.parent_id && !t.parent).length;
  }

  getPartialTasksCount(): number {
    return (this.tasks || []).filter((t: any) => !!t.parent_id || !!t.parent).length;
  }

  get dealOptions() {
    const list = [{ label: 'كل الصفقات والمشاريع', value: 'all' }];
    const dealsMap = new Map<number, string>();
    (this.tasks || []).forEach((t: any) => {
      const id = t.deal_id || t.deal?.id;
      const title = t.deal?.title || t.deal_title;
      if (id && title) dealsMap.set(Number(id), title);
    });
    dealsMap.forEach((title, id) => list.push({ label: title, value: String(id) }));
    return list;
  }

  get departmentOptions() {
    const list = [{ label: 'كل الأقسام والمراكز', value: 'all' }];
    const deptMap = new Map<number, string>();
    (this.tasks || []).forEach((t: any) => {
      const id = t.department_id || t.department?.id;
      const name = t.department?.name || t.department_name;
      if (id && name) deptMap.set(Number(id), name);
    });
    deptMap.forEach((name, id) => list.push({ label: name, value: String(id) }));
    return list;
  }

  get userOptions() {
    const list = [{ label: 'جميع أعضاء الفريق والمسؤولين', value: 'all' }];
    (this.allUsers || []).forEach((u: any) => {
      if (u.role !== 'client') {
        list.push({ label: u.name || u.email, value: String(u.id) });
      }
    });
    return list;
  }

  priorityOptions = [
    { label: 'جميع الأولويات', value: 'all' },
    { label: 'أولوية عالية 🔥', value: 'high' },
    { label: 'أولوية متوسطة ⚡', value: 'medium' },
    { label: 'أولوية منخفضة 🟢', value: 'low' }
  ];

  showFilterDrawer = false;

  getActiveFiltersCount(): number {
    let count = 0;
    if (this.selectedDealFilter && this.selectedDealFilter !== 'all') count++;
    if (this.selectedDepartmentFilter && this.selectedDepartmentFilter !== 'all') count++;
    if (this.selectedUserFilter && this.selectedUserFilter !== 'all') count++;
    if (this.selectedPriorityFilter && this.selectedPriorityFilter !== 'all') count++;
    if (this.taskTypeFilter && this.taskTypeFilter !== 'all') count++;
    if (this.searchQuery && this.searchQuery.trim()) count++;
    return count;
  }

  getTotalFilteredCount(): number {
    if (this.isClient()) {
      return this.getFilteredClientTasks().length;
    }
    return (
      this.getTasksForColumn('new').length +
      this.getTasksForColumn('content_creator').length +
      this.getTasksForColumn('in_progress').length +
      this.getTasksForColumn('in_review').length +
      this.getTasksForColumn('client_feedback').length +
      this.getTasksForColumn('done').length
    );
  }

  resetBoardFilters() {
    this.selectedDealFilter = 'all';
    this.selectedDepartmentFilter = 'all';
    this.selectedUserFilter = 'all';
    this.selectedPriorityFilter = 'all';
    this.taskTypeFilter = 'all';
    this.searchQuery = '';
    this.clientSearchQuery = '';
  }

  getClientDeals(): { id: number; title: string }[] {
    if (!this.tasks) return [];
    const map = new Map<number, string>();
    for (const t of this.tasks) {
      if (t.deal_id && (t.deal?.title || t.deal_title)) {
        map.set(Number(t.deal_id), t.deal?.title || t.deal_title);
      }
    }
    const list: { id: number; title: string }[] = [];
    map.forEach((title, id) => list.push({ id, title }));
    return list;
  }

  getClientDepartments(): { id: number; name: string }[] {
    if (!this.tasks) return [];
    const map = new Map<number, string>();
    for (const t of this.tasks) {
      if (t.department_id && (t.department?.name || t.department_name)) {
        map.set(Number(t.department_id), t.department?.name || t.department_name);
      }
    }
    const list: { id: number; name: string }[] = [];
    map.forEach((name, id) => list.push({ id, name }));
    return list;
  }

  getFilteredClientTasks(): any[] {
    if (!this.tasks) return [];
    let list = [...this.tasks];

    if (this.selectedDealFilter !== 'all') {
      const dealId = Number(this.selectedDealFilter);
      list = list.filter((t: any) => Number(t.deal_id) === dealId);
    }

    if (this.selectedDepartmentFilter !== 'all') {
      const deptId = Number(this.selectedDepartmentFilter);
      list = list.filter((t: any) => Number(t.department_id) === deptId || Number(t.department?.id) === deptId);
    }

    // Filter by ticket type: main / partials / all
    if (this.taskTypeFilter === 'main') {
      list = list.filter((t: any) => !t.parent_id && !t.parent);
    } else if (this.taskTypeFilter === 'partials') {
      list = list.filter((t: any) => !!t.parent_id || !!t.parent);
    }

    if (this.clientStatusFilter === 'pending') {
      list = list.filter((t: any) => t.status === 'client_review' || t.status === 'in_review' || t.status === 'review' || t.status === 'awaiting_approval');
    } else if (this.clientStatusFilter === 'in_progress') {
      list = list.filter((t: any) => t.status !== 'done' && t.status !== 'approved' && t.status !== 'completed' && t.status !== 'client_review' && t.status !== 'in_review' && t.status !== 'review');
    } else if (this.clientStatusFilter === 'done') {
      list = list.filter((t: any) => t.status === 'done' || t.status === 'approved' || t.status === 'completed');
    }

    const q = (this.searchQuery || this.clientSearchQuery || '').trim().toLowerCase();
    if (q) {
      list = list.filter((t: any) =>
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.scope && t.scope.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.deal && t.deal.title && t.deal.title.toLowerCase().includes(q)) ||
        (t.assignee_name && t.assignee_name.toLowerCase().includes(q)) ||
        (t.users || []).some((u: any) => (u.name && u.name.toLowerCase().includes(q)) || (u.email && u.email.toLowerCase().includes(q)))
      );
    }
    return list;
  }

  getClientPendingCount(): number {
    return (this.tasks || []).filter((t: any) => t.status === 'client_review' || t.status === 'in_review' || t.status === 'review' || t.status === 'awaiting_approval').length;
  }

  getClientApprovedCount(): number {
    return (this.tasks || []).filter((t: any) => t.status === 'done' || t.status === 'approved' || t.status === 'completed').length;
  }

  getClientInProgressCount(): number {
    return (this.tasks || []).filter((t: any) => t.status !== 'done' && t.status !== 'approved' && t.status !== 'completed' && t.status !== 'client_review' && t.status !== 'in_review' && t.status !== 'review').length;
  }

  openFileUrl(url: string, event: Event): void {
    event.stopPropagation();
    if (url) window.open(url, '_blank');
  }

  openLightbox(url: string, event: Event): void {
    event.stopPropagation();
    if (url) this.expandedImageUrl = url;
  }

  showRevisionModal = false;
  revisionNotes = '';

  approveTaskByClient(task?: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    const target = task || this.selectedTask;
    if (!target) return;
    const oldStatus = target.status;
    target.status = 'approved';
    this.apiService.approveClientTask(target.id).subscribe({
      next: () => {
        this.apiService.addTaskNote(target.id, 'تمت موافقة واعتماد المهمة بنجاح من قِبل العميل VIP').subscribe(() => {
          this.loadTaskActivities(target.id);
        });
      },
      error: () => {
        this.persistStatusUpdate(target, 'approved', () => target.status = oldStatus);
      }
    });
  }

  openRevisionModal(task?: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (task) {
      this.selectedTask = task;
    }
    this.revisionNotes = '';
    this.showRevisionModal = true;
  }

  closeRevisionModal(): void {
    this.showRevisionModal = false;
    this.revisionNotes = '';
  }

  submitRevisionByClient(): void {
    if (!this.revisionNotes.trim() || !this.selectedTask) return;
    const task = this.selectedTask;
    const oldStatus = task.status;
    task.status = 'in_review';
    const noteText = this.revisionNotes.trim();

    this.apiService.addTaskNote(task.id, 'طلب تعديل وملاحظات من العميل: ' + noteText).subscribe({
      next: () => {
        this.persistStatusUpdate(task, 'in_review', () => {});
        this.closeRevisionModal();
        this.loadTaskActivities(task.id);
      },
      error: () => {
        this.persistStatusUpdate(task, 'in_review', () => task.status = oldStatus);
        this.closeRevisionModal();
      }
    });
  }

  computeMargin(): void {
    const cp = Number(this.taskForm.value.client_price || 0);
    const ep = Number(this.taskForm.value.employee_price || 0);
    this.computedMarginVal = Math.max(0, cp - ep);
  }

  isEditingTask = false;
  editingTaskId: number | null = null;

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.isEditingTask = false;
    this.editingTaskId = null;
    this.createTaskFiles = [];
    this.computedMarginVal = 0;
    this.taskForm.reset({
      status: 'new',
      priority: 'medium',
      client_price: 0,
      employee_price: 0,
      is_standalone: false,
      dates_not_specified: false,
      title: '',
      scope: '',
      description: '',
      department_id: null,
      deal_id: null,
      assigned_to: null,
      shooting_date: '',
      delivery_date: '',
      start_date: '',
      end_date: '',
      due_date: ''
    });
  }

  openCreateModal(): void {
    this.closeCreateModal();
    this.showCreateModal = true;
  }

  openEditTaskModal(task: any): void {
    if (!task) return;
    this.isEditingTask = true;
    this.editingTaskId = task.id;
    this.createTaskFiles = [];

    const cp = Number(task.client_price || 0);
    const ep = Number(task.employee_price || 0);
    this.computedMarginVal = Math.max(0, cp - ep);

    this.taskForm.patchValue({
      title: task.title,
      deal_id: task.deal_id || task.deal?.id || null,
      is_standalone: Boolean(task.is_standalone || !task.deal_id),
      assigned_to: task.users?.[0]?.id || null,
      department_id: task.department_id || task.department?.id || null,
      client_price: cp,
      employee_price: ep,
      shooting_date: task.shooting_date || '',
      delivery_date: task.delivery_date || '',
      dates_not_specified: Boolean(task.dates_not_specified),
      due_date: task.due_date || '',
      status: task.status || 'new',
      priority: task.priority || 'medium',
      scope: task.scope || task.description || '',
      description: task.description || task.scope || ''
    });

    this.showCreateModal = true;
  }

  saveTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      this.toastService.warning('يرجى كتابة عنوان المهمة والحقول المطلوبة بشكل صحيح قبل الحفظ');
      return;
    }
    this.loading = true;
    const taskVal = { ...this.taskForm.value };
    if (taskVal.scope && !taskVal.description) {
      taskVal.description = taskVal.scope;
    } else if (taskVal.description && !taskVal.scope) {
      taskVal.scope = taskVal.description;
    }

    // Rule 4: If task is created for a department without specifying an employee, auto-assign to Department Head!
    if (!taskVal.is_standalone && taskVal.department_id && !taskVal.assigned_to && (!taskVal.user_ids || !taskVal.user_ids.length)) {
      const deptHead = this.allUsers.find((u: any) =>
        u.role === 'department_manager' &&
        (u.department_id === taskVal.department_id || u.department?.id === taskVal.department_id)
      );
      if (deptHead) {
        taskVal.assigned_to = deptHead.id;
        taskVal.user_ids = [deptHead.id];
      }
    }

    if (taskVal.is_standalone && taskVal.assigned_to) {
      taskVal.user_ids = [taskVal.assigned_to];
    }

    let payload: any;
    if (this.createTaskFiles.length > 0) {
      const formData = new FormData();
      Object.keys(taskVal).forEach(k => {
        if (taskVal[k] !== null && taskVal[k] !== undefined && taskVal[k] !== '') {
          if (typeof taskVal[k] === 'boolean') {
            formData.append(k, taskVal[k] ? '1' : '0');
          } else if (Array.isArray(taskVal[k])) {
            formData.append(k, JSON.stringify(taskVal[k]));
          } else {
            formData.append(k, taskVal[k]);
          }
        }
      });
      this.createTaskFiles.forEach(f => {
        formData.append('attachments[]', f);
      });
      payload = formData;
    } else {
      payload = taskVal;
    }

    if (this.isEditingTask && this.editingTaskId) {
      this.apiService.updateTask(this.editingTaskId, payload).subscribe({
        next: (res) => {
          this.loading = false;
          this.toastService.success('تم تعديل بيانات وأسعار المهمة وتحديث كافة الصفقات والحسابات المرتبطة بنجاح', 'تم الحفظ والتحديث');
          if (res && res.data && this.selectedTask && this.selectedTask.id === res.data.id) {
            this.selectedTask = { ...this.selectedTask, ...res.data };
          }
          this.closeCreateModal();
          this.loadData();
        },
        error: (err) => {
          this.loading = false;
          this.toastService.error(err.error?.message || 'تعذر حفظ تعديلات المهمة');
        }
      });
      return;
    }

    this.apiService.createTask(payload).subscribe({
      next: () => {
        this.loading = false;
        this.toastService.success('تم إنشاء المهمة الجديدة وتحديث سجل الصفقة بنجاح', 'تمت العملية');
        this.closeCreateModal();
        this.loadData();
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'تعذر حفظ المهمة الجديدة');
      }
    });
  }

  checkAndOpenTaskFromUrl(): void {
    if (!this.pendingTaskIdFromUrl || !this.tasks || !this.tasks.length) return;
    const targetTask = this.tasks.find(t => t.id === Number(this.pendingTaskIdFromUrl));
    if (targetTask) {
      this.selectedTask = targetTask;
      this.activeDrawerTab = 'details';
      this.loadTaskActivities(targetTask.id);
    }
  }

  selectedTaskUserIds: number[] = [];

  openTaskDetail(task: any): void {
    if (this.draggingTask || !task) return;
    this.selectedTask = task;
    this.selectedTaskUserIds = (task.users || []).map((u: any) => u.id);
    this.activeDrawerTab = 'details';
    this.selectedSubtask = null;
    this.loadTaskActivities(task.id);

    if (task.id) {
      this.pendingTaskIdFromUrl = task.id;
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { taskId: task.id },
        queryParamsHandling: 'merge'
      });
    }
  }

  closeTaskDrawer(): void {
    this.selectedTask = null;
    this.pendingTaskIdFromUrl = null;
    this.closeNewSubtaskForm();
    this.closeSubtaskModal();
    this.closeRevisionModal();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { taskId: null },
      queryParamsHandling: 'merge'
    });
  }

  closeDetail(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('drawer-backdrop')) {
      this.closeTaskDrawer();
    }
  }

  confirmDeleteMainTask(task: any): void {
    if (!task) return;
    if (!this.isSuperAdmin()) {
      this.toastService.error('غير مصرح لك بحذف المهام. الحذف مقتصر حصرياً على السوبر أدمن');
      return;
    }

    this.confirmService.confirm({
      title: 'تأكيد حذف المهمة',
      message: `هل أنت متأكد من رغبتك في حذف المهمة "${task.title}" ومرفقاتها وبياناتها نهائياً؟`,
      confirmText: 'نعم، حذف المهمة',
      cancelText: 'إلغاء وتراجع',
      type: 'danger',
      icon: 'fa-solid fa-trash-can',
      accept: () => {
        this.apiService.deleteTask(task.id).subscribe({
          next: () => {
            this.toastService.success(`تم حذف المهمة "${task.title}" بنجاح`, 'تم الحذف');
            this.closeTaskDrawer();
            this.loadData();
          },
          error: (err) => {
            this.toastService.error(err.error?.message || 'تعذر حذف المهمة', 'خطأ بالحذف');
          }
        });
      }
    });
  }

  loadTaskActivities(taskId: number): void {
    this.apiService.getTaskActivity(taskId).subscribe(res => {
      if (res && res.data) {
        this.taskActivities = res.data;
      }
    });
  }

  onUserPickerSelect(eventOrId: any): void {
    if (!eventOrId) return;
    const uid = typeof eventOrId === 'object' && eventOrId.value !== undefined ? Number(eventOrId.value) : Number(eventOrId);
    if (uid) {
      this.assignUserById(uid);
    }
  }

  unassignedUsers(): any[] {
    if (!this.selectedTask) return this.assignableUsers;
    const assignedIds = (this.selectedTask.users || []).map((u: any) => u.id);
    return this.assignableUsers.filter(u => !assignedIds.includes(u.id));
  }

  assignUserById(userId: number): void {
    if (!this.selectedTask) return;
    if (!this.selectedTask.users) this.selectedTask.users = [];
    const exists = this.selectedTask.users.some((u: any) => u.id === userId);
    if (!exists) {
      const userObj = this.allUsers.find((u: any) => u.id === userId);
      const userIds = [...this.selectedTask.users.map((u: any) => u.id), userId];
      this.apiService.assignTaskMembers(this.selectedTask.id, userIds).subscribe({
        next: () => {
          if (userObj) {
            this.selectedTask.users.push(userObj);
          }
          this.toastService.success(`تم إسناد المهمة للموظف "${userObj?.name || ''}" بنجاح`, 'تم الإسناد');
          this.loadTaskActivities(this.selectedTask.id);
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'تعذر إسناد المهمة');
        }
      });
    }
  }

  assignUserFromSelect(selectElem: HTMLSelectElement): void {
    if (!this.selectedTask || !selectElem.value) return;
    const userId = Number(selectElem.value);
    if (!userId) return;

    if (!this.selectedTask.users) this.selectedTask.users = [];
    const exists = this.selectedTask.users.some((u: any) => u.id === userId);
    if (!exists) {
      const userObj = this.allUsers.find((u: any) => u.id === userId);
      const userIds = [...this.selectedTask.users.map((u: any) => u.id), userId];
      this.apiService.assignTaskMembers(this.selectedTask.id, userIds).subscribe(res => {
        if (userObj) {
          this.selectedTask.users.push(userObj);
        }
        this.loadTaskActivities(this.selectedTask.id);
      });
    }
    selectElem.value = '';
  }

  removeUserFromTask(userId: number): void {
    if (!this.selectedTask || !this.selectedTask.users) return;
    const userIds = this.selectedTask.users.filter((u: any) => u.id !== userId).map((u: any) => u.id);
    this.apiService.assignTaskMembers(this.selectedTask.id, userIds).subscribe(() => {
      this.selectedTask.users = this.selectedTask.users.filter((u: any) => u.id !== userId);
      this.loadTaskActivities(this.selectedTask.id);
    });
  }

  deleteAttachment(task: any, att: any, event: Event): void {
    event.stopPropagation();
    this.confirmService.confirm({
      title: 'حذف مرفق المهمة',
      message: 'هل أنت تأكد من رغبتك في حذف هذا المرفق؟',
      confirmText: 'نعم، حذف المرفق',
      cancelText: 'إلغاء وتراجع',
      type: 'danger',
      icon: 'fa-solid fa-file-circle-xmark',
      accept: () => {
        this.apiService.deleteTaskAttachment(task.id, att.id).subscribe(() => {
          if (task.attachments) {
            task.attachments = task.attachments.filter((a: any) => a.id !== att.id);
          }
          this.toastService.success('تم حذف المرفق بنجاح');
          this.loadTaskActivities(task.id);
        });
      }
    });
  }



  persistStatusUpdate(task: any, newStatus: string, rollbackCallback?: () => void): void {
    const payload = {
      title: task.title,
      priority: task.priority || 'medium',
      status: newStatus,
      client_price: task.client_price || 0,
      employee_price: task.employee_price || 0,
      scope: task.scope || task.description || '',
      description: task.description || task.scope || '',
      deal_id: task.deal_id || task.deal?.id || null,
      department_id: task.department_id || task.department?.id || null
    };

    this.apiService.updateTask(task.id, payload).subscribe({
      next: () => {},
      error: (err: any) => {
        if (err?.status === 403) {
          this.toastService.error(err?.error?.message || 'المهمة مكتملة، ولا يمكن إرجاعها لحالة سابقة، يقتصر ذلك على المدير، الأدمن، السوبر أدمن، أو مدير القسم.');
          if (rollbackCallback) rollbackCallback();
          return;
        }
        this.apiService.updateTaskStatus(task.id, newStatus).subscribe({
          next: () => {},
          error: (err2: any) => {
            this.toastService.error(err2?.error?.message || err?.error?.message || 'تعذر تغيير حالة المهمة');
            if (rollbackCallback) rollbackCallback();
          }
        });
      }
    });
  }

  syncSubtaskWithParent(task: any, newStatus: string): void {
    if (!task || !task.parent_id) return;
    const parent = (this.tasks || []).find(t => t.id === task.parent_id);
    if (parent && parent.subtasks) {
      const st = parent.subtasks.find((s: any) => s.id === task.id);
      if (st) {
        st.status = newStatus;
        st.is_completed = this.isSubtaskCompleted(st);
      }
    }
    if (this.selectedTask && this.selectedTask.id === task.parent_id && this.selectedTask.subtasks) {
      const st = this.selectedTask.subtasks.find((s: any) => s.id === task.id);
      if (st) {
        st.status = newStatus;
        st.is_completed = this.isSubtaskCompleted(st);
      }
    }
  }

  updateTaskStatus(task: any, newStatus: string): void {
    const oldStatus = task.status;
    const check = this.canMoveTaskToStatus(newStatus);
    if (!check.allowed) {
      this.toastService.error(check.message || 'ليس لديك صلاحية لتغيير المهمة لهذه الحالة');
      return;
    }

    const completedStatuses = ['done', 'completed', 'approved'];
    if (!this.canReopenCompletedTasks() && completedStatuses.includes(oldStatus) && !completedStatuses.includes(newStatus)) {
      this.toastService.error('المهمة مكتملة، ولا يمكن إرجاعها لحالة سابقة، يقتصر ذلك على المدير، الأدمن، السوبر أدمن، أو مدير القسم.');
      return;
    }
    task.status = newStatus;
    this.syncSubtaskWithParent(task, newStatus);
    this.persistStatusUpdate(task, newStatus, () => {
      task.status = oldStatus;
      this.syncSubtaskWithParent(task, oldStatus);
    });
  }

  onTaskPriorityChange(eventOrValue: any): void {
    if (!this.selectedTask || !eventOrValue) return;
    const newPriority = typeof eventOrValue === 'object' && eventOrValue.value !== undefined ? eventOrValue.value : eventOrValue;
    if (newPriority && newPriority !== this.selectedTask.priority) {
      this.updateTaskPriority(this.selectedTask, newPriority);
    }
  }

  updateTaskPriority(task: any, newPriority: string): void {
    if (!task || task.priority === newPriority) return;
    if (this.isRegularEmployee()) {
      this.toastService.error('تعديل أولوية المهمة مقتصر على مدير القسم أو الإدارة العليا فقط.');
      return;
    }
    const oldPriority = task.priority;
    task.priority = newPriority;

    const boardTask = this.tasks.find(t => t.id === task.id);
    if (boardTask) {
      boardTask.priority = newPriority;
    }

    this.apiService.updateTaskPriority(task.id, newPriority).subscribe({
      next: () => {
        this.toastService.success(`تم تعديل أولوية المهمة إلى "${this.getPriorityLabel(newPriority)}" بنجاح`, 'تم تحديث الأولوية');
        this.loadTaskActivities(task.id);
      },
      error: (err) => {
        task.priority = oldPriority;
        if (boardTask) {
          boardTask.priority = oldPriority;
        }
        this.toastService.error(err.error?.message || 'تعذر تعديل أولوية المهمة');
      }
    });
  }

  getPriorityIcon(priority: string): string {
    switch (priority) {
      case 'urgent': return 'fa-fire';
      case 'high': return 'fa-angles-up';
      case 'low': return 'fa-angles-down';
      default: return 'fa-bolt';
    }
  }

  getPriorityLabel(priority: string): string {
    const p = (this.priorityList || []).find((x: any) => x.id === priority);
    return p ? p.label : (priority || 'متوسطة');
  }

  isImage(att: any): boolean {
    if (!att) return false;
    if (att.is_image === true || att.is_image === 1 || att.is_image === '1') return true;
    const path = (att.file_url || att.file_path || att.url || att.path || att.file_name || '').toLowerCase();
    if (path.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp)($|\?)/i)) return true;
    if ((att.file_type && att.file_type.includes('image')) || (att.mime_type && att.mime_type.includes('image'))) return true;
    return false;
  }

  isPdf(att: any): boolean {
    if (!att) return false;
    const type = (att.file_type || att.mime_type || '').toLowerCase();
    const name = (att.file_name || att.name || att.file_path || att.url || '').toLowerCase();
    return type.includes('pdf') || name.endsWith('.pdf') || name.includes('.pdf?');
  }

  getFileExtension(att: any): string {
    const raw = (att?.file_name || att?.name || att?.file_path || '').split('?')[0];
    const parts = raw.split('.');
    if (parts.length > 1) {
      const ext = parts.pop().toUpperCase();
      if (ext.length <= 5) return ext;
    }
    return this.isPdf(att) ? 'PDF' : 'DOC';
  }

  getFileIconClass(att: any): string {
    if (this.isPdf(att)) return 'fa-solid fa-file-pdf';
    const type = (att?.file_type || att?.mime_type || '').toLowerCase();
    const name = (att?.file_name || att?.name || '').toLowerCase();
    if (type.includes('word') || name.endsWith('.doc') || name.endsWith('.docx')) return 'fa-solid fa-file-word';
    if (type.includes('excel') || type.includes('sheet') || name.endsWith('.xls') || name.endsWith('.xlsx') || name.endsWith('.csv')) return 'fa-solid fa-file-excel';
    if (type.includes('presentation') || type.includes('powerpoint') || name.endsWith('.ppt') || name.endsWith('.pptx')) return 'fa-solid fa-file-powerpoint';
    if (type.includes('video') || name.endsWith('.mp4') || name.endsWith('.mov') || name.endsWith('.avi')) return 'fa-solid fa-file-video';
    if (type.includes('audio') || name.endsWith('.mp3') || name.endsWith('.wav')) return 'fa-solid fa-file-audio';
    if (name.endsWith('.zip') || name.endsWith('.rar') || name.endsWith('.7z')) return 'fa-solid fa-file-zipper';
    return 'fa-solid fa-file-lines';
  }

  isWord(att: any): boolean {
    if (!att) return false;
    const type = (att.file_type || att.mime_type || '').toLowerCase();
    const name = (att.file_name || att.name || att.file_path || att.url || '').toLowerCase();
    return type.includes('word') || name.endsWith('.doc') || name.endsWith('.docx') || name.includes('.docx?');
  }

  isExcel(att: any): boolean {
    if (!att) return false;
    const type = (att.file_type || att.mime_type || '').toLowerCase();
    const name = (att.file_name || att.name || att.file_path || att.url || '').toLowerCase();
    return type.includes('excel') || type.includes('sheet') || name.endsWith('.xls') || name.endsWith('.xlsx') || name.endsWith('.csv');
  }

  getFileMetaLabel(att: any): string {
    if (this.isPdf(att)) return 'مستند PDF';
    if (this.isWord(att)) return 'مستند Word (DOCX)';
    if (this.isExcel(att)) return 'جدول بيانات Excel';
    const ext = this.getFileExtension(att);
    return `ملف ${ext}`;
  }

  getUserImages(task: any): any[] {
    return this.getTaskAttachmentsForUser(task).filter((a: any) => this.isImage(a));
  }

  getUserDocuments(task: any): any[] {
    return this.getTaskAttachmentsForUser(task).filter((a: any) => !this.isImage(a));
  }

  getSubtaskImages(subtask: any): any[] {
    if (!subtask || !subtask.attachments) return [];
    return subtask.attachments.filter((a: any) => this.isImage(a));
  }

  getSubtaskDocuments(subtask: any): any[] {
    if (!subtask || !subtask.attachments) return [];
    return subtask.attachments.filter((a: any) => !this.isImage(a));
  }

  getFileUrl(att: any): string {
    if (!att) return '';
    const raw = typeof att === 'string' ? att : (att.file_url || att.url || att.file_path || att.path || '');
    return this.apiService.getStorageUrl(raw);
  }

  getDownloadUrl(urlOrAtt: any): string {
    const url = typeof urlOrAtt === 'string' ? urlOrAtt : this.getFileUrl(urlOrAtt);
    if (!url) return '';
    return url.includes('?') ? `${url}&download=1` : `${url}?download=1`;
  }

  handleImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.onerror = null;
      target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76" viewBox="0 0 76 76" fill="none"><rect width="76" height="76" rx="14" fill="%23f1f5f9"/><rect x="1" y="1" width="74" height="74" rx="13" stroke="%23cbd5e1" stroke-width="2"/><path d="M23 48L33 36L43 44L53 30L63 48H23Z" fill="%236366f1" opacity="0.6"/><circle cx="30" cy="28" r="5" fill="%236366f1" opacity="0.7"/></svg>';
    }
  }

  getImageAttachments(task: any) {
    if (!task || !task.attachments) return [];
    return task.attachments.filter((a: any) => this.isImage(a));
  }

  hasDealAttachments(deal: any): boolean {
    if (!deal) return false;
    return Boolean(deal.attachments && deal.attachments.length > 0);
  }

  getDealAttachmentsList(deal: any): any[] {
    if (!deal || !deal.attachments) return [];
    return deal.attachments;
  }

  getDealFileIconClass(att: any): string {
    const type = (att?.file_type || '').toLowerCase();
    const name = (att?.file_name || att?.name || '').toLowerCase();
    if (type.includes('pdf') || name.endsWith('.pdf')) return 'fa-file-pdf text-rose';
    if (type.includes('word') || name.endsWith('.doc') || name.endsWith('.docx')) return 'fa-file-word text-blue';
    if (type.includes('excel') || type.includes('sheet') || name.endsWith('.xls') || name.endsWith('.xlsx') || name.endsWith('.csv')) return 'fa-file-excel text-emerald';
    return 'fa-file-lines text-violet';
  }

  getDealCategoryLabel(cat: string): string {
    switch (cat) {
      case 'plan': return 'خطة الشهر المعتمدة (PDF)';
      case 'brief': return 'بريف ومواصفات العمل';
      case 'contract': return 'العقد الرسمي';
      default: return 'مستند إضافي';
    }
  }

  getDealCategoryBg(cat: string): string {
    switch (cat) {
      case 'plan': return '#ef4444';
      case 'brief': return '#3b82f6';
      case 'contract': return '#10b981';
      default: return '#2caaa0';
    }
  }

  formatDealFileSize(bytes: any): string {
    if (!bytes || isNaN(bytes)) return '';
    const b = Number(bytes);
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }

  expandImage(attOrUrl: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    const raw = typeof attOrUrl === 'string' ? attOrUrl : this.getFileUrl(attOrUrl);
    this.expandedImageUrl = (raw.startsWith('http') || raw.startsWith('data:')) ? raw : this.getFileUrl(raw);
  }

  newFileVisibleToClient = true;
  newNoteVisibleToClient = true;

  getTaskAttachmentsForUser(task: any): any[] {
    if (!task || !task.attachments) return [];
    if (this.isClient()) {
      return task.attachments.filter((a: any) => a.visible_to_client !== false);
    }
    return task.attachments;
  }

  toggleAttachmentVisibility(task: any, att: any, event: Event): void {
    event.stopPropagation();
    att.visible_to_client = !(att.visible_to_client !== false);
  }

  getTaskNotesForUser(task: any): any[] {
    if (!task || !task.notes) return [];
    if (this.isClient()) {
      return task.notes.filter((n: any) => n.visible_to_client !== false);
    }
    return task.notes;
  }

  toggleNoteVisibility(task: any, note: any): void {
    const previous = note.visible_to_client !== false;
    const nextVis = !previous;
    note.visible_to_client = nextVis;
    if (task?.id && note?.id) {
      this.apiService.updateTaskNoteVisibility(task.id, note.id, nextVis).subscribe({
        error: (err) => {
          note.visible_to_client = previous;
          this.toastService.error(err?.error?.message || 'تعذر تحديث خصوصية الملاحظة');
        }
      });
    }
  }

  getNoteAuthorName(note: any): string {
    if (!note || !note.user) return this.isClient() ? 'مسؤول' : 'مستخدم';
    if (this.isClient()) {
      return note.user.role === 'client' ? 'العميل' : 'مسؤول';
    }
    return note.user.role === 'client' ? 'العميل' : (note.user.name || 'موظف');
  }

  getNoteAuthorAvatar(note: any): string {
    if (!note || !note.user) return this.isClient() ? 'م' : 'U';
    if (this.isClient()) {
      return note.user.role === 'client' ? 'ع' : 'م';
    }
    return note.user.role === 'client' ? 'ع' : (note.user.name?.charAt(0) || 'U');
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file && this.selectedTask) {
      const isVis = this.newFileVisibleToClient;
      const fd = new FormData();
      fd.append('file', file);
      fd.append('visible_to_client', isVis ? '1' : '0');
      this.apiService.addTaskAttachment(this.selectedTask.id, fd).subscribe(res => {
        const attData = res?.data || { id: Date.now(), file_name: file.name, file_url: URL.createObjectURL(file), is_image: file.type.includes('image') };
        attData.visible_to_client = isVis;
        if (!this.selectedTask.attachments) this.selectedTask.attachments = [];
        this.selectedTask.attachments.push(attData);
        this.loadTaskActivities(this.selectedTask.id);
      });
    }
  }

  showMentionDropdown = false;
  mentionSearchQuery = '';
  mentionCursorPos = 0;

  get filteredMentionUsers(): any[] {
    const q = (this.mentionSearchQuery || '').toLowerCase().trim();
    if (!q) return this.mentionableUsers;
    return this.mentionableUsers.filter(u =>
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.department?.name && u.department.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  }

  onNoteInput(event: any): void {
    const text = this.newNoteText || '';
    const cursor = event?.target?.selectionStart ?? text.length;
    this.mentionCursorPos = cursor;

    const textBeforeCursor = text.slice(0, cursor);
    const lastAtMatch = textBeforeCursor.match(/@([^\s@]*)$/);

    if (lastAtMatch) {
      this.showMentionDropdown = true;
      this.mentionSearchQuery = lastAtMatch[1];
    } else {
      this.showMentionDropdown = false;
      this.mentionSearchQuery = '';
    }
  }

  selectMentionUser(user: any): void {
    if (!user) return;
    const text = this.newNoteText || '';
    const cursor = this.mentionCursorPos || text.length;
    const textBeforeCursor = text.slice(0, cursor);
    const textAfterCursor = text.slice(cursor);

    const newBefore = textBeforeCursor.replace(/@([^\s@]*)$/, `@${user.name} `);
    this.newNoteText = newBefore + textAfterCursor;
    this.showMentionDropdown = false;
    this.mentionSearchQuery = '';
  }

  openMentionPicker(): void {
    this.showMentionDropdown = !this.showMentionDropdown;
    this.mentionSearchQuery = '';
    if (this.showMentionDropdown && !this.newNoteText.endsWith('@')) {
      this.newNoteText = (this.newNoteText ? this.newNoteText + ' ' : '') + '@';
      this.mentionCursorPos = this.newNoteText.length;
    }
  }

  formatNoteText(rawText: string): string {
    if (!rawText) return '';
    const escaped = rawText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped.replace(/@([\p{L}\p{N}_\-]+(?:\s+[\p{L}\p{N}_\-]+)?)/gu, '<span class="mention-pill">@$1</span>');
  }

  submitNote(): void {
    if (!this.newNoteText.trim() || !this.selectedTask) return;
    this.showMentionDropdown = false;
    const isVis = this.newNoteVisibleToClient;
    const noteText = this.newNoteText.trim();
    this.apiService.addTaskNote(this.selectedTask.id, noteText, isVis).subscribe({
      next: (res) => {
        const noteData = res?.data || { id: Date.now(), note: noteText, user: this.currentUser, created_at: new Date().toISOString(), visible_to_client: isVis };
        noteData.visible_to_client = res?.data?.visible_to_client ?? isVis;
        if (!this.selectedTask.notes) this.selectedTask.notes = [];
        this.selectedTask.notes.push(noteData);
        this.newNoteText = '';
        this.newNoteVisibleToClient = true;
        this.loadTaskActivities(this.selectedTask.id);
      },
      error: (err) => {
        this.toastService.error(err?.error?.message || 'تعذر إضافة التعليق');
      }
    });
  }

  /* ── DRAG & DROP ──────────────────────────────────────────── */
  onDragStart(event: DragEvent, task: any): void {
    const completedStatuses = ['done', 'completed', 'approved'];
    if (!this.canReopenCompletedTasks() && completedStatuses.includes(task.status)) {
      event.preventDefault();
      this.toastService.error('المهمة مكتملة ولا يمكن تحريكها أو إرجاعها لحالة سابقة، يقتصر ذلك على المدير، الأدمن، السوبر أدمن، أو مدير القسم.');
      return;
    }
    this.draggingTask = task;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', task.id.toString());
    }
    setTimeout(() => {}, 0);
  }

  onDragEnd(): void {
    this.draggingTask = null;
    this.dragOverCol = null;
  }

  onDragOver(event: DragEvent, colKey: string): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dragOverCol = colKey;
  }

  onDragLeave(event: DragEvent): void {
    const relatedTarget = event.relatedTarget as HTMLElement;
    if (!relatedTarget || !(event.currentTarget as HTMLElement).contains(relatedTarget)) {
      this.dragOverCol = null;
    }
  }

  onDrop(event: DragEvent, targetColKey: string): void {
    event.preventDefault();
    this.dragOverCol = null;

    if (!this.draggingTask) return;
    const task = this.draggingTask;
    this.draggingTask = null;

    if (task.status === targetColKey) return;

    const check = this.canMoveTaskToStatus(targetColKey);
    if (!check.allowed) {
      this.toastService.error(check.message || 'ليس لديك صلاحية لنقل المهمة لهذه الحالة');
      return;
    }

    const oldStatus = task.status;
    const completedStatuses = ['done', 'completed', 'approved'];
    if (!this.canReopenCompletedTasks() && completedStatuses.includes(oldStatus) && !completedStatuses.includes(targetColKey)) {
      this.toastService.error('المهمة مكتملة، ولا يمكن إرجاعها لحالة سابقة، يقتصر ذلك على المدير، الأدمن، السوبر أدمن، أو مدير القسم.');
      return;
    }

    task.status = targetColKey;
    this.syncSubtaskWithParent(task, targetColKey);
    this.persistStatusUpdate(task, targetColKey, () => {
      task.status = oldStatus;
      this.syncSubtaskWithParent(task, oldStatus);
    });
  }

  onBoardWheel(event: WheelEvent, board: HTMLElement): void {
    const target = event.target as HTMLElement;
    if (target && target.closest('.col-body')) {
      const colBody = target.closest('.col-body') as HTMLElement;
      const canScrollVertically = (event.deltaY > 0 && colBody.scrollTop + colBody.clientHeight < colBody.scrollHeight) ||
                                  (event.deltaY < 0 && colBody.scrollTop > 0);
      if (canScrollVertically) {
        return;
      }
    }
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      board.scrollLeft += event.deltaY;
    }
  }
}
