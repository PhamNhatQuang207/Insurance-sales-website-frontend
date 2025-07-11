import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from './app-config';
import { firstValueFrom } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class AppConfigService {

  private _config: AppConfig | undefined;

  constructor(private http: HttpClient) { }

  loadConfig(): Promise<void> {
    const configPath = 'config.json';
    return firstValueFrom(this.http.get<AppConfig>(configPath))
      .then((config: AppConfig) => {
        this._config = config;
        console.log('AppConfig loaded:', this._config);
      })
      .catch((error) => {
        console.error('Error loading AppConfig:', error);
        return Promise.reject('Could not load app configuration. Please check the config file path and format.');
      });
  }

  get config(): AppConfig {
    if (!this._config) {
      throw new Error('AppConfig is not loaded. Please call loadConfig() before accessing config.');
    }
    return this._config;
  }
}
