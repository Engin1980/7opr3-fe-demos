import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationSeverity } from '../model/notification';

/** Jednotné zobrazování zpráv uživateli (úspěch, chyba, ...) přes Material snackbar. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  notify(severity: NotificationSeverity, message: string): void {
    this.snackBar.open(message, 'Zavřít', {
      duration: severity === 'error' ? 8000 : 5000,
      panelClass: `notification-${severity}`,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
    });
  }
}
