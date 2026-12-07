import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AppConfig } from './app-config.model';

const DEFAULT_API_URL = 'http://localhost:8080';

@Injectable({
  providedIn: 'root',
})
export class AppConfigService {
  private readonly http = inject(HttpClient);
  private configData: AppConfig = { apiUrl: DEFAULT_API_URL };

  async loadConfig(): Promise<void> {
    try {
      const config = await firstValueFrom(this.http.get<AppConfig>('config.json'));
      const rawUrl = config?.apiUrl?.trim();
      if (rawUrl) {
        this.configData = {
          apiUrl: rawUrl.replace(/\/+$/, ''),
        };
      }
    } catch (error) {
      console.warn('Could not load config.json, falling back to default API URL.', error);
      this.configData = { apiUrl: DEFAULT_API_URL };
    }
  }

  get config(): AppConfig {
    return this.configData;
  }

  get apiUrl(): string {
    return this.configData.apiUrl;
  }

  buildUrl(endpoint: string): string {
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${this.apiUrl}${normalizedEndpoint}`;
  }
}
