import { Component, signal } from '@angular/core';
import { DemoComponent } from '../../demo/demo.component';
import { WaitlistComponent } from '../../waitlist/waitlist.component';

@Component({
  selector: 'app-rotabus-landing',
  standalone: true,
  imports: [DemoComponent, WaitlistComponent],
  templateUrl: './rotabus-landing.component.html',
  styleUrl: './rotabus-landing.component.css'
})
export class RotaBusLandingComponent {
  readonly menuOpen = signal(false);
}
