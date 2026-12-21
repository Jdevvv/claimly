import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    @if (pageCount() > 1) {
      <nav class="pagination" aria-label="Pagination">
        <button type="button" [disabled]="page() <= 1" (click)="page.set(page() - 1)">
          Précédent
        </button>
        <span>Page {{ page() }} sur {{ pageCount() }}</span>
        <button type="button" [disabled]="page() >= pageCount()" (click)="page.set(page() + 1)">
          Suivant
        </button>
      </nav>
    }
  `,
})
export class Pagination {
  readonly page = model.required<number>();
  readonly pageCount = input.required<number>();
}
