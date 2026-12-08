import { ErrorHandler, Injectable, inject } from '@angular/core';
import { NotificationService } from '../services/notification.service';
import { LoggerService } from './logging/logger.service';

/**
 * Poslední záchrana pro chyby, které nezachytil žádný jiný kód (včetně window.onerror a
 * nezachycených promise – ty do ErrorHandleru přesměrovává provideBrowserGlobalErrorListeners).
 * Chyba se zaloguje a uživatel vidí srozumitelnou hlášku, ne tichý pád.
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly logger = inject(LoggerService);
  private readonly notifications = inject(NotificationService);

  handleError(error: unknown): void {
    this.logger.error('Neošetřená chyba', error);
    try {
      this.notifications.notify('error', 'Došlo k neočekávané chybě aplikace.');
    } catch {
      // notifikace sama selhala – chyba je alespoň zalogovaná
    }
  }
}
