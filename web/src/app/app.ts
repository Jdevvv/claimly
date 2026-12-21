import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SIMULATED_USERS, UserSession } from './core/user-session';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly session = inject(UserSession);
  private readonly router = inject(Router);

  protected readonly users = SIMULATED_USERS;
  protected readonly user = this.session.user;

  protected async switchUser(userId: string): Promise<void> {
    this.session.switchTo(userId);
    // the current page may not be allowed for the new role, "/" sends them to the right one
    await this.router.navigateByUrl('/');
  }
}
