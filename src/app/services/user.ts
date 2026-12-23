import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CurrentUser } from '../models/current-user';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class User {
  private httpClient = inject(HttpClient);

  getCurrentUser() {
    return this.httpClient.get<CurrentUser>(`${environment.apiUrl}/current-user`);
  }
}
