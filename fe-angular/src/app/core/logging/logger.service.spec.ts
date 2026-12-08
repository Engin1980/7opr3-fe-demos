import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { LogSink, LoggerService } from './logger.service';

describe('LoggerService', () => {
  it('propouští jen zprávy od nastavené úrovně výše', () => {
    const logger = TestBed.inject(LoggerService);
    const sink = vi.fn<LogSink>();
    logger.setSink(sink);
    logger.setLevel('warn');

    logger.debug('d');
    logger.info('i');
    logger.warn('w');
    logger.error('e', { detail: 1 });

    expect(sink).toHaveBeenCalledTimes(2);
    expect(sink).toHaveBeenNthCalledWith(1, 'warn', '[WARN] w', undefined);
    expect(sink).toHaveBeenNthCalledWith(2, 'error', '[ERROR] e', { detail: 1 });
  });
});
