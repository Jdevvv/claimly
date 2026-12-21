import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { userIdInterceptor } from './user-id.interceptor';
import { SIMULATED_USERS, UserSession } from './user-session';

describe('userIdInterceptor', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([userIdInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  function sentUserId(url: string): string | null {
    TestBed.inject(HttpClient).get(url).subscribe();
    return TestBed.inject(HttpTestingController).expectOne(url).request.headers.get('x-user-id');
  }

  it('sends the current user id to our API', () => {
    expect(sentUserId('/api/contracts')).toBe(SIMULATED_USERS[0].id);
  });

  it('follows the user when it changes', () => {
    const manager = SIMULATED_USERS.find((user) => user.role === 'manager')!;
    TestBed.inject(UserSession).switchTo(manager.id);

    expect(sentUserId('/api/claims')).toBe(manager.id);
  });

  it('sends nothing to other hosts', () => {
    expect(sentUserId('https://example.com/data')).toBeNull();
  });
});
