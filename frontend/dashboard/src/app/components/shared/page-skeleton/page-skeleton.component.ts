import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SkeletonType =
  | 'dashboard'
  | 'table'
  | 'cards'
  | 'kanban'
  | 'detail'
  | 'finance'
  | 'portal'
  | 'form'
  | 'overview'
  | 'list';

@Component({
  selector: 'app-page-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="sk-page sk-fade-in" [attr.aria-busy]="true" aria-label="جاري تحميل المحتوى">
      <!-- Optional Page Header Skeleton -->
      <div class="sk-header" *ngIf="showHeader">
        <div class="sk-header-info">
          <div class="sk-box sk-header-icon"></div>
          <div class="sk-header-text">
            <div class="sk-line" style="width: 210px; height: 22px;"></div>
            <div class="sk-line" style="width: 320px; max-width: 70vw; height: 12px; margin-top: 8px;"></div>
          </div>
        </div>
        <div class="sk-header-actions">
          <div class="sk-box" style="width: 110px; height: 38px;"></div>
          <div class="sk-box" style="width: 140px; height: 38px;"></div>
        </div>
      </div>

      <!-- ═══ 1. DASHBOARD / OVERVIEW ═══ -->
      <ng-container *ngIf="type === 'dashboard' || type === 'overview'">
        <div class="sk-kpi-grid" [class.sk-kpi-6]="type === 'overview'">
          <div class="sk-surface-card sk-kpi-card" *ngFor="let i of range(type === 'overview' ? 6 : 4)">
            <div class="sk-kpi-top">
              <div class="sk-box sk-kpi-icon"></div>
              <div class="sk-pill" style="width: 58px; height: 22px;"></div>
            </div>
            <div class="sk-line" style="width: 55%; height: 28px; margin-top: 16px;"></div>
            <div class="sk-line" style="width: 75%; height: 12px; margin-top: 10px;"></div>
          </div>
        </div>

        <div class="sk-two-col">
          <div class="sk-surface-card sk-panel">
            <div class="sk-panel-head">
              <div class="sk-line" style="width: 160px; height: 16px;"></div>
              <div class="sk-pill" style="width: 80px; height: 26px;"></div>
            </div>
            <div class="sk-chart-bars">
              <div class="sk-box sk-bar" *ngFor="let h of [52, 78, 64, 92, 70, 84, 58, 88]" [style.height.%]="h"></div>
            </div>
          </div>

          <div class="sk-surface-card sk-panel">
            <div class="sk-panel-head">
              <div class="sk-line" style="width: 150px; height: 16px;"></div>
              <div class="sk-pill" style="width: 65px; height: 24px;"></div>
            </div>
            <div class="sk-activity-list">
              <div class="sk-activity-item" *ngFor="let i of range(5)">
                <div class="sk-circle" style="width: 36px; height: 36px;"></div>
                <div class="sk-activity-text">
                  <div class="sk-line" style="width: 78%; height: 13px;"></div>
                  <div class="sk-line" style="width: 48%; height: 10px; margin-top: 7px;"></div>
                </div>
                <div class="sk-pill" style="width: 64px; height: 22px;"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="sk-surface-card sk-table-card" *ngIf="type === 'dashboard'">
          <div class="sk-panel-head" style="margin-bottom: 16px;">
            <div class="sk-line" style="width: 180px; height: 16px;"></div>
            <div class="sk-box" style="width: 120px; height: 32px;"></div>
          </div>
          <div class="sk-trow" *ngFor="let i of range(4)">
            <div class="sk-circle" style="width: 34px; height: 34px;"></div>
            <div class="sk-line" style="flex: 2; height: 13px;"></div>
            <div class="sk-line" style="flex: 1.5; height: 12px;"></div>
            <div class="sk-pill" style="width: 82px; height: 24px;"></div>
            <div class="sk-line" style="width: 90px; height: 12px;"></div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 2. TABLE PAGE ═══ -->
      <ng-container *ngIf="type === 'table'">
        <div class="sk-kpi-grid" *ngIf="showStats">
          <div class="sk-surface-card sk-kpi-card" *ngFor="let i of range(4)">
            <div class="sk-kpi-top">
              <div class="sk-box sk-kpi-icon"></div>
              <div class="sk-pill" style="width: 50px; height: 20px;"></div>
            </div>
            <div class="sk-line" style="width: 48%; height: 26px; margin-top: 14px;"></div>
            <div class="sk-line" style="width: 70%; height: 11px; margin-top: 8px;"></div>
          </div>
        </div>

        <div class="sk-surface-card sk-filters" *ngIf="showFilters">
          <div class="sk-box" style="flex: 1; min-width: 220px; height: 38px;"></div>
          <div class="sk-box" style="width: 160px; height: 38px;"></div>
          <div class="sk-box" style="width: 140px; height: 38px;"></div>
        </div>

        <div class="sk-surface-card sk-table-card">
          <div class="sk-thead">
            <div class="sk-line" style="width: 18%; height: 12px;"></div>
            <div class="sk-line" style="width: 16%; height: 12px;"></div>
            <div class="sk-line" style="width: 14%; height: 12px;"></div>
            <div class="sk-line" style="width: 12%; height: 12px;"></div>
            <div class="sk-line" style="width: 10%; height: 12px;"></div>
          </div>
          <div class="sk-trow" *ngFor="let i of range(count)">
            <div class="sk-trow-user">
              <div class="sk-circle" style="width: 36px; height: 36px;"></div>
              <div style="flex: 1;">
                <div class="sk-line" style="width: 75%; height: 13px;"></div>
                <div class="sk-line" style="width: 50%; height: 10px; margin-top: 6px;"></div>
              </div>
            </div>
            <div class="sk-line" style="flex: 1.2; height: 12px;"></div>
            <div class="sk-pill" style="width: 84px; height: 24px;"></div>
            <div class="sk-line" style="width: 90px; height: 12px;"></div>
            <div class="sk-actions-group">
              <div class="sk-box" style="width: 32px; height: 32px;"></div>
              <div class="sk-box" style="width: 32px; height: 32px;"></div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 3. CARDS GRID ═══ -->
      <ng-container *ngIf="type === 'cards'">
        <div class="sk-kpi-grid" *ngIf="showStats">
          <div class="sk-surface-card sk-kpi-card" *ngFor="let i of range(4)">
            <div class="sk-kpi-top">
              <div class="sk-box sk-kpi-icon"></div>
              <div class="sk-pill" style="width: 50px; height: 20px;"></div>
            </div>
            <div class="sk-line" style="width: 45%; height: 24px; margin-top: 14px;"></div>
            <div class="sk-line" style="width: 68%; height: 11px; margin-top: 8px;"></div>
          </div>
        </div>

        <div class="sk-surface-card sk-filters" *ngIf="showFilters">
          <div class="sk-box" style="flex: 1; min-width: 220px; height: 38px;"></div>
          <div class="sk-box" style="width: 150px; height: 38px;"></div>
        </div>

        <div class="sk-cards-grid" [style.--sk-cols]="columns">
          <div class="sk-surface-card sk-media-card" *ngFor="let i of range(count)">
            <div class="sk-box sk-card-thumb" *ngIf="showMedia"></div>
            <div class="sk-card-body">
              <div class="sk-card-top-row">
                <div class="sk-pill" style="width: 78px; height: 22px;"></div>
                <div class="sk-line" style="width: 60px; height: 11px;"></div>
              </div>
              <div class="sk-line" style="width: 82%; height: 16px; margin-top: 12px;"></div>
              <div class="sk-line" style="width: 96%; height: 11px; margin-top: 10px;"></div>
              <div class="sk-line" style="width: 68%; height: 11px; margin-top: 7px;"></div>
              <div class="sk-card-footer">
                <div class="sk-box" style="width: 72px; height: 30px;"></div>
                <div class="sk-actions-group">
                  <div class="sk-box" style="width: 30px; height: 30px;"></div>
                  <div class="sk-box" style="width: 30px; height: 30px;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 4. KANBAN BOARD ═══ -->
      <ng-container *ngIf="type === 'kanban'">
        <div class="sk-kpi-grid" *ngIf="showStats">
          <div class="sk-surface-card sk-kpi-card" *ngFor="let i of range(4)">
            <div class="sk-kpi-top">
              <div class="sk-box sk-kpi-icon"></div>
              <div class="sk-pill" style="width: 48px; height: 20px;"></div>
            </div>
            <div class="sk-line" style="width: 45%; height: 24px; margin-top: 12px;"></div>
            <div class="sk-line" style="width: 65%; height: 11px; margin-top: 8px;"></div>
          </div>
        </div>

        <div class="sk-surface-card sk-filters" *ngIf="showFilters">
          <div class="sk-box" style="flex: 1; min-width: 200px; height: 38px;"></div>
          <div class="sk-box" style="width: 145px; height: 38px;"></div>
          <div class="sk-box" style="width: 145px; height: 38px;"></div>
          <div class="sk-box" style="width: 120px; height: 38px;"></div>
        </div>

        <div class="sk-kanban-board">
          <div class="sk-surface-card sk-kanban-col" *ngFor="let col of [3, 4, 2, 3]">
            <div class="sk-kanban-head">
              <div class="sk-circle" style="width: 10px; height: 10px;"></div>
              <div class="sk-line" style="width: 110px; height: 14px;"></div>
              <div class="sk-pill" style="width: 30px; height: 22px; margin-inline-start: auto;"></div>
            </div>
            <div class="sk-kanban-cards">
              <div class="sk-kanban-card" *ngFor="let c of range(col)">
                <div class="sk-card-top-row">
                  <div class="sk-pill" style="width: 66px; height: 20px;"></div>
                  <div class="sk-pill" style="width: 54px; height: 20px;"></div>
                </div>
                <div class="sk-line" style="width: 88%; height: 14px; margin-top: 10px;"></div>
                <div class="sk-line" style="width: 62%; height: 11px; margin-top: 7px;"></div>
                <div class="sk-kanban-card-foot">
                  <div class="sk-circle" style="width: 26px; height: 26px;"></div>
                  <div class="sk-line" style="width: 72px; height: 10px;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 5. DETAIL PAGE ═══ -->
      <ng-container *ngIf="type === 'detail'">
        <div class="sk-surface-card sk-detail-hero">
          <div class="sk-detail-hero-main">
            <div class="sk-circle" style="width: 68px; height: 68px;"></div>
            <div style="flex: 1;">
              <div class="sk-line" style="width: 240px; height: 22px;"></div>
              <div class="sk-line" style="width: 340px; max-width: 70%; height: 12px; margin-top: 10px;"></div>
              <div class="sk-pills-row" style="margin-top: 12px;">
                <div class="sk-pill" style="width: 86px; height: 24px;"></div>
                <div class="sk-pill" style="width: 96px; height: 24px;"></div>
                <div class="sk-pill" style="width: 74px; height: 24px;"></div>
              </div>
            </div>
          </div>
          <div class="sk-header-actions">
            <div class="sk-box" style="width: 110px; height: 38px;"></div>
            <div class="sk-box" style="width: 130px; height: 38px;"></div>
          </div>
        </div>

        <div class="sk-kpi-grid">
          <div class="sk-surface-card sk-kpi-card" *ngFor="let i of range(4)">
            <div class="sk-line" style="width: 60%; height: 12px;"></div>
            <div class="sk-line" style="width: 50%; height: 26px; margin-top: 12px;"></div>
          </div>
        </div>

        <div class="sk-tabs-bar">
          <div class="sk-box" *ngFor="let i of range(4)" style="width: 115px; height: 38px;"></div>
        </div>

        <div class="sk-two-col">
          <div class="sk-surface-card sk-panel">
            <div class="sk-line" style="width: 170px; height: 16px; margin-bottom: 18px;"></div>
            <div class="sk-line" style="width: 100%; height: 12px; margin-bottom: 12px;"></div>
            <div class="sk-line" style="width: 92%; height: 12px; margin-bottom: 12px;"></div>
            <div class="sk-line" style="width: 85%; height: 12px; margin-bottom: 18px;"></div>
            <div class="sk-box" style="width: 100%; height: 160px;"></div>
          </div>
          <div class="sk-surface-card sk-panel">
            <div class="sk-line" style="width: 140px; height: 16px; margin-bottom: 18px;"></div>
            <div class="sk-activity-list">
              <div class="sk-activity-item" *ngFor="let i of range(4)">
                <div class="sk-box" style="width: 34px; height: 34px;"></div>
                <div class="sk-activity-text">
                  <div class="sk-line" style="width: 68%; height: 12px;"></div>
                  <div class="sk-line" style="width: 45%; height: 10px; margin-top: 6px;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 6. FINANCE DASHBOARD ═══ -->
      <ng-container *ngIf="type === 'finance'">
        <div class="sk-kpi-grid">
          <div class="sk-surface-card sk-kpi-card" *ngFor="let i of range(4)">
            <div class="sk-kpi-top">
              <div class="sk-box sk-kpi-icon"></div>
              <div class="sk-pill" style="width: 64px; height: 22px;"></div>
            </div>
            <div class="sk-line" style="width: 62%; height: 28px; margin-top: 14px;"></div>
            <div class="sk-line" style="width: 80%; height: 11px; margin-top: 8px;"></div>
          </div>
        </div>

        <div class="sk-tabs-bar">
          <div class="sk-box" *ngFor="let i of range(5)" style="width: 120px; height: 38px;"></div>
        </div>

        <div class="sk-surface-card sk-table-card">
          <div class="sk-thead">
            <div class="sk-line" style="width: 16%; height: 12px;"></div>
            <div class="sk-line" style="width: 18%; height: 12px;"></div>
            <div class="sk-line" style="width: 14%; height: 12px;"></div>
            <div class="sk-line" style="width: 14%; height: 12px;"></div>
            <div class="sk-line" style="width: 12%; height: 12px;"></div>
          </div>
          <div class="sk-trow" *ngFor="let i of range(6)">
            <div class="sk-line" style="flex: 1.5; height: 13px;"></div>
            <div class="sk-line" style="flex: 1.8; height: 12px;"></div>
            <div class="sk-pill" style="width: 88px; height: 24px;"></div>
            <div class="sk-line" style="width: 96px; height: 14px;"></div>
            <div class="sk-actions-group">
              <div class="sk-box" style="width: 30px; height: 30px;"></div>
              <div class="sk-box" style="width: 30px; height: 30px;"></div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 7. CLIENT PORTAL ═══ -->
      <ng-container *ngIf="type === 'portal'">
        <div class="sk-surface-card sk-detail-hero">
          <div class="sk-detail-hero-main">
            <div class="sk-box" style="width: 56px; height: 56px;"></div>
            <div style="flex: 1;">
              <div class="sk-line" style="width: 260px; height: 24px;"></div>
              <div class="sk-line" style="width: 380px; max-width: 75%; height: 12px; margin-top: 10px;"></div>
            </div>
          </div>
          <div class="sk-pill" style="width: 120px; height: 32px;"></div>
        </div>

        <div class="sk-kpi-grid">
          <div class="sk-surface-card sk-kpi-card" *ngFor="let i of range(4)">
            <div class="sk-kpi-top">
              <div class="sk-box sk-kpi-icon"></div>
              <div class="sk-pill" style="width: 52px; height: 20px;"></div>
            </div>
            <div class="sk-line" style="width: 52%; height: 26px; margin-top: 14px;"></div>
            <div class="sk-line" style="width: 74%; height: 11px; margin-top: 8px;"></div>
          </div>
        </div>

        <div class="sk-two-col">
          <div class="sk-surface-card sk-panel" *ngFor="let p of range(2)">
            <div class="sk-line" style="width: 180px; height: 16px; margin-bottom: 18px;"></div>
            <div class="sk-activity-list">
              <div class="sk-activity-item" *ngFor="let i of range(4)">
                <div class="sk-box" style="width: 38px; height: 38px;"></div>
                <div class="sk-activity-text">
                  <div class="sk-line" style="width: 74%; height: 13px;"></div>
                  <div class="sk-line" style="width: 52%; height: 10px; margin-top: 6px;"></div>
                </div>
                <div class="sk-pill" style="width: 70px; height: 22px;"></div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 8. FORM / EDITOR PAGE ═══ -->
      <ng-container *ngIf="type === 'form'">
        <div class="sk-surface-card sk-panel" *ngFor="let s of range(2)" style="margin-bottom: 18px;">
          <div class="sk-line" style="width: 190px; height: 18px; margin-bottom: 20px;"></div>
          <div class="sk-form-grid">
            <div class="sk-form-field" *ngFor="let f of range(4)">
              <div class="sk-line" style="width: 110px; height: 12px; margin-bottom: 8px;"></div>
              <div class="sk-box" style="width: 100%; height: 42px;"></div>
            </div>
          </div>
          <div class="sk-form-field" style="margin-top: 16px;">
            <div class="sk-line" style="width: 130px; height: 12px; margin-bottom: 8px;"></div>
            <div class="sk-box" style="width: 100%; height: 96px;"></div>
          </div>
        </div>
      </ng-container>

      <!-- ═══ 9. LIST / ACCORDION / MESSAGES ═══ -->
      <ng-container *ngIf="type === 'list'">
        <div class="sk-surface-card sk-filters" *ngIf="showFilters">
          <div class="sk-box" style="flex: 1; min-width: 220px; height: 38px;"></div>
          <div class="sk-box" style="width: 150px; height: 38px;"></div>
        </div>

        <div class="sk-list-stack">
          <div class="sk-surface-card sk-list-item" *ngFor="let i of range(count)">
            <div class="sk-circle" style="width: 42px; height: 42px;"></div>
            <div style="flex: 1;">
              <div class="sk-card-top-row">
                <div class="sk-line" style="width: 38%; height: 15px;"></div>
                <div class="sk-pill" style="width: 76px; height: 22px;"></div>
              </div>
              <div class="sk-line" style="width: 84%; height: 12px; margin-top: 10px;"></div>
              <div class="sk-line" style="width: 56%; height: 11px; margin-top: 7px;"></div>
            </div>
            <div class="sk-actions-group">
              <div class="sk-box" style="width: 34px; height: 34px;"></div>
              <div class="sk-box" style="width: 34px; height: 34px;"></div>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .sk-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
      width: 100%;
      padding: 4px 0;
    }

    .sk-surface-card {
      background: var(--sk-surface, rgba(12, 20, 23, 0.72));
      border: 1px solid var(--sk-border, rgba(255, 255, 255, 0.075));
      border-radius: 10px;
      padding: 20px;
    }

    /* Header */
    .sk-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .sk-header-info {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .sk-header-icon {
      width: 46px;
      height: 46px;
      flex-shrink: 0;
    }

    .sk-header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    /* KPI Grid */
    .sk-kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }

    .sk-kpi-grid.sk-kpi-6 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .sk-kpi-card {
      padding: 18px 20px;
    }

    .sk-kpi-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .sk-kpi-icon {
      width: 40px;
      height: 40px;
    }

    /* Two Column */
    .sk-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .sk-panel {
      display: flex;
      flex-direction: column;
    }

    .sk-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .sk-chart-bars {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      height: 190px;
      padding-top: 12px;
    }

    .sk-bar {
      flex: 1;
      border-radius: 6px 6px 2px 2px;
    }

    .sk-activity-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .sk-activity-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .sk-activity-text {
      flex: 1;
    }

    /* Filters */
    .sk-filters {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      padding: 14px 18px;
    }

    /* Table */
    .sk-table-card {
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .sk-thead {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--sk-border, rgba(255, 255, 255, 0.075));
    }

    .sk-trow {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 10px 0;
      border-bottom: 1px solid var(--sk-border, rgba(255, 255, 255, 0.05));
    }

    .sk-trow:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .sk-trow-user {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 2;
      min-width: 180px;
    }

    .sk-actions-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    /* Cards Grid */
    .sk-cards-grid {
      display: grid;
      grid-template-columns: repeat(var(--sk-cols, 3), minmax(0, 1fr));
      gap: 18px;
    }

    .sk-media-card {
      padding: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .sk-card-thumb {
      width: 100%;
      height: 160px;
      border-radius: 0;
    }

    .sk-card-body {
      padding: 18px;
    }

    .sk-card-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .sk-card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid var(--sk-border, rgba(255, 255, 255, 0.06));
    }

    /* Kanban */
    .sk-kanban-board {
      display: grid;
      grid-template-columns: repeat(4, minmax(240px, 1fr));
      gap: 16px;
      overflow-x: auto;
    }

    .sk-kanban-col {
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .sk-kanban-head {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--sk-border, rgba(255, 255, 255, 0.07));
    }

    .sk-kanban-cards {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .sk-kanban-card {
      padding: 14px;
      border-radius: 8px;
      border: 1px solid var(--sk-border, rgba(255, 255, 255, 0.06));
      background: rgba(255, 255, 255, 0.02);
    }

    .sk-kanban-card-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 14px;
    }

    /* Detail Hero */
    .sk-detail-hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
    }

    .sk-detail-hero-main {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 1;
      min-width: 260px;
    }

    .sk-pills-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .sk-tabs-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    /* Form */
    .sk-form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .sk-form-field {
      display: flex;
      flex-direction: column;
    }

    /* List */
    .sk-list-stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .sk-list-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
    }

    /* Responsive */
    @media (max-width: 1100px) {
      .sk-kpi-grid,
      .sk-kpi-grid.sk-kpi-6 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .sk-cards-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .sk-two-col {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 680px) {
      .sk-kpi-grid,
      .sk-kpi-grid.sk-kpi-6,
      .sk-cards-grid,
      .sk-form-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PageSkeletonComponent {
  @Input() type: SkeletonType = 'table';
  @Input() showHeader = false;
  @Input() showStats = true;
  @Input() showFilters = true;
  @Input() showMedia = true;
  @Input() count = 6;
  @Input() columns = 3;

  range(n: number): number[] {
    return Array.from({ length: Math.max(0, n) }, (_, i) => i);
  }
}
