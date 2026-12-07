import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.open(message, 'bic-toast-success', 3500);
  }

  error(message: string): void {
    this.open(message, 'bic-toast-error', 5000);
  }

  warning(message: string): void {
    this.open(message, 'bic-toast-warning', 4000);
  }

  info(message: string): void {
    this.open(message, 'bic-toast-info', 3500);
  }

  private open(message: string, variantClass: string, duration: number): void {
    this.snackBar.open(message, 'Đóng', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['bic-toast', variantClass],
    });
  }
}
