import { HttpErrorResponse } from '@angular/common/http';

export function extractErrorMessage(error: unknown, fallbackMessage: string): string {
  if (!error) {
    return fallbackMessage;
  }

  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng.';
    }

    const body = error.error;
    if (typeof body === 'string' && body.trim().length > 0) {
      return body.trim();
    }

    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>;

      if (record['errors'] && typeof record['errors'] === 'object') {
        const validationErrors = Object.values(record['errors'] as Record<string, unknown>)
          .flatMap((entry) => (Array.isArray(entry) ? entry : [entry]))
          .filter((msg): msg is string => typeof msg === 'string' && msg.trim().length > 0);
        if (validationErrors.length > 0) {
          return validationErrors.join(' • ');
        }
      }

      if (typeof record['detail'] === 'string' && record['detail'].trim().length > 0) {
        return record['detail'].trim();
      }

      if (typeof record['message'] === 'string' && record['message'].trim().length > 0) {
        return record['message'].trim();
      }

      if (typeof record['title'] === 'string' && record['title'].trim().length > 0) {
        return record['title'].trim();
      }
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message.trim();
  }

  return fallbackMessage;
}
