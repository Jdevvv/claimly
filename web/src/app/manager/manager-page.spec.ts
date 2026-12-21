import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { Claim } from '../claims/claim.model';
import { ManagerPage } from './manager-page';

const claim = (overrides: Partial<Claim>): Claim => ({
  id: 's1',
  contractId: 'c1',
  contractNumber: 'HOME-0001',
  customerId: 'u1',
  customerName: 'Alice Martin',
  type: 'FIRE',
  incidentDate: '2024-06-15',
  description: 'Fire in the garage',
  estimatedAmount: 8000,
  status: 'IN_REVIEW',
  allowedTransitions: ['ACCEPTED', 'REJECTED'],
  history: [],
  createdAt: '2024-06-16T10:00:00Z',
  ...overrides,
});

describe('ManagerPage', () => {
  let fixture: ComponentFixture<ManagerPage>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ManagerPage);
    http = TestBed.inject(HttpTestingController);
    page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const nextListRequest = (): Promise<TestRequest> =>
    vi.waitFor(() => {
      TestBed.tick();
      return http.expectOne(({ method, url }) => method === 'GET' && url === '/api/claims');
    });

  async function answerList(items: Claim[], total = items.length): Promise<TestRequest> {
    const request = await nextListRequest();
    request.flush({ items, total, page: 1, limit: 10 });
    await fixture.whenStable();
    return request;
  }

  const actions = () => [...page.querySelectorAll<HTMLButtonElement>('.actions button')];

  it('only shows the transitions allowed by the API', async () => {
    await answerList([claim({}), claim({ id: 's2', status: 'CLOSED', allowedTransitions: [] })]);

    expect(actions().map((button) => button.textContent?.trim())).toEqual(['Accepter', 'Refuser']);
  });

  it('says whose claim it is', async () => {
    await answerList([claim({})]);

    expect(page.textContent).toContain('Alice Martin');
    expect(page.textContent).toContain('HOME-0001');
  });

  it('goes back to page 1 when the filter changes', async () => {
    await answerList([claim({})], 25);
    page.querySelector<HTMLButtonElement>('.pagination button:last-child')!.click();
    const secondPage = await answerList([claim({})], 25);
    expect(secondPage.request.params.get('page')).toBe('2');

    const select = page.querySelector('select')!;
    select.value = 'DECLARED';
    select.dispatchEvent(new Event('change'));
    const filtered = await answerList([]);

    expect(filtered.request.params.get('page')).toBe('1');
    expect(filtered.request.params.get('status')).toBe('DECLARED');
  });

  it('explains a conflict and reloads the list', async () => {
    await answerList([claim({})]);
    actions()[0]!.click();
    http
      .expectOne('/api/claims/s1/status')
      .flush({ code: 'CLAIM_STATUS_CONFLICT' }, { status: 409, statusText: 'Conflict' });
    await answerList([claim({ status: 'REJECTED', allowedTransitions: ['CLOSED'] })]);

    expect(page.querySelector('[role=alert]')?.textContent).toContain('autre gestionnaire');
    expect(actions().map((button) => button.textContent?.trim())).toEqual(['Clôturer']);
  });
});
