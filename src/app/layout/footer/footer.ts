import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  imports: [],
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class Footer {
  /** Current year for the copyright notice. */
  year = new Date().getFullYear();
}
