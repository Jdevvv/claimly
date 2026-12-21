import { Injectable, signal } from '@angular/core';

export type UserRole = 'customer' | 'manager';

export interface SimulatedUser {
  id: string;
  name: string;
  role: UserRole;
}

// same ids as api/src/database/seed.ts
export const SIMULATED_USERS: readonly [SimulatedUser, ...SimulatedUser[]] = [
  { id: '650000000000000000000001', name: 'Alice Martin', role: 'customer' },
  { id: '650000000000000000000002', name: 'Bruno Petit', role: 'customer' },
  { id: '650000000000000000000003', name: 'Chloé Bernard', role: 'manager' },
];

const STORAGE_KEY = 'claimly.userId';

@Injectable({ providedIn: 'root' })
export class UserSession {
  private readonly currentUser = signal(findUser(localStorage.getItem(STORAGE_KEY)));

  readonly user = this.currentUser.asReadonly();

  switchTo(userId: string): void {
    const user = findUser(userId);
    localStorage.setItem(STORAGE_KEY, user.id);
    this.currentUser.set(user);
  }
}

function findUser(id: string | null): SimulatedUser {
  return SIMULATED_USERS.find((user) => user.id === id) ?? SIMULATED_USERS[0];
}
