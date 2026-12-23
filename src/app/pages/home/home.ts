import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Auth } from '../../services/auth';
import { User } from '../../services/user';
import { CurrentUser } from '../../models/current-user';

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private userService = inject(User);
  private auth = inject(Auth);
  private router = inject(Router);

  user = signal<CurrentUser | null>(null);
  loading = signal(true);
  errorMessage = signal('');

  ngOnInit() {
    this.userService.getCurrentUser().subscribe({
      next: (data) => {
        this.user.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load your profile.');
      },
    });
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
