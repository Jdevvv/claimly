import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ClaimFormPage } from './claim-form-page';

describe('ClaimFormPage', () => {
  let fixture: ComponentFixture<ClaimFormPage>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(ClaimFormPage);
    fixture.componentRef.setInput('contractId', 'c1');
    http = TestBed.inject(HttpTestingController);
    page = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();
    http.expectOne('/api/contracts').flush([
      {
        id: 'c1',
        number: 'HOME-0001',
        type: 'HOME',
        startDate: '2024-01-01',
        endDate: null,
        active: true,
      },
    ]);
    await fixture.whenStable();
  });

  function fill(id: string, value: string): void {
    const field = page.querySelector<HTMLInputElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input'));
  }

  function fillValidForm(): void {
    fill('type', 'FIRE');
    fill('incidentDate', '2024-06-15');
    fill('description', 'Fire in the garage');
    fill('estimatedAmount', '1200.5');
  }

  async function submit(): Promise<void> {
    page.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('shows field errors and sends nothing when the form is invalid', async () => {
    fillValidForm();
    fill('incidentDate', '2999-01-01');
    await submit();

    expect(page.querySelector('#incidentDate-error')?.textContent).toContain('futur');
    http.expectNone('/api/claims');
  });

  it('sends the claim for the contract in the URL, then opens the list', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fillValidForm();
    await submit();

    const request = http.expectOne('/api/claims');
    expect(request.request.body).toEqual({
      contractId: 'c1',
      type: 'FIRE',
      incidentDate: '2024-06-15',
      description: 'Fire in the garage',
      estimatedAmount: 1200.5,
    });

    request.flush({});
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/claims'));
  });

  it('shows the business error returned by the API', async () => {
    fillValidForm();
    await submit();
    http
      .expectOne('/api/claims')
      .flush({ code: 'CONTRACT_NOT_ACTIVE' }, { status: 422, statusText: 'Unprocessable Entity' });

    await vi.waitFor(() =>
      expect(page.querySelector('[role=alert]')?.textContent).toContain("n'était pas actif"),
    );
  });
});
