import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Chore } from '../models/chore.model';

@Injectable({
  providedIn: 'root'
})
export class ChoreService {
  private apiUrl = 'http://localhost:8080/chores';

  constructor(private http: HttpClient) {}

  getChores(): Observable<Chore[]> {
    return this.http.get<Chore[]>(this.apiUrl);
  }
}
