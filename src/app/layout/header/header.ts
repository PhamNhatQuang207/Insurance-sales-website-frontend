import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CategoryHeader } from '../../core/models/category.model';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { NotificationService } from '../../core/services/notification.service';
import { AuthModalComponent } from '../../shared/components/auth-modal/auth-modal';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, AuthModalComponent],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  readonly authService = inject(AuthService);

  readonly personalCategories = signal<CategoryHeader[]>([]);
  readonly businessCategories = signal<CategoryHeader[]>([]);

  ngOnInit(): void {
    forkJoin({
      personal: this.categoryService.getPersonalCategories(),
      business: this.categoryService.getBusinessCategories(),
    }).subscribe(({ personal, business }) => {
      this.personalCategories.set(personal);
      this.businessCategories.set(business);
    });
  }

  showLogin(): void {
    this.authService.openAuthModal();
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
    this.notifications.info('Đã đăng xuất thành công!');
  }
}
