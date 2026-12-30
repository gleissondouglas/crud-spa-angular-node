import { Component, OnDestroy, signal } from '@angular/core';

@Component({
  selector: 'app-demo',
  standalone: true,
  templateUrl: './demo.component.html',
  styleUrl: './demo.component.css',
})
export class DemoComponent implements OnDestroy {
  readonly destinations = [
    { name: 'Uniube', phrase: 'Quero ir para a Uniube.', place: 'a Uniube' },
    { name: 'Hospital São Marcos', phrase: 'Preciso chegar ao Hospital São Marcos.', place: 'o Hospital São Marcos' },
    { name: 'Terminal Beija-Flor', phrase: 'Vou para o Terminal Beija-Flor.', place: 'o Terminal Beija-Flor' },
  ];
  readonly steps = ['Destino', 'Embarque', 'Chegada'];
  destination = this.destinations[0];
  step = 0;
  readonly speaking = signal(false);
  readonly audioError = signal(false);
  private utterance?: SpeechSynthesisUtterance;

  get instruction(): string {
    switch (this.step) {
      case 0: return this.destination.phrase;
      case 1: return 'Confira o ponto de embarque e o sentido do ônibus para chegar até ' + this.destination.place + '.';
      default: return 'Desça na parada indicada e siga a pé até ' + this.destination.place + '.';
    }
  }

  move(step: number, destination = this.destination): void {
    this.stop();
    this.audioError.set(false);
    this.destination = destination;
    this.step = step;
  }

  listen(): void {
    if (this.utterance) {
      this.stop();
      return;
    }
    this.audioError.set(false);
    try {
      const speech = new SpeechSynthesisUtterance(this.instruction);
      speech.lang = 'pt-BR';
      speech.onend = () => this.finish(speech);
      speech.onerror = () => this.finish(speech, true);
      this.utterance = speech;
      this.speaking.set(true);
      window.speechSynthesis.speak(speech);
    } catch {
      this.utterance = undefined;
      this.speaking.set(false);
      this.audioError.set(true);
    }
  }

  private finish(speech: SpeechSynthesisUtterance, failed = false): void {
    if (speech !== this.utterance) return;
    this.utterance = undefined;
    this.speaking.set(false);
    this.audioError.set(failed);
  }

  private stop(): void {
    if (!this.utterance) return;
    this.utterance = undefined;
    this.speaking.set(false);
    window.speechSynthesis.cancel();
  }

  ngOnDestroy(): void {
    this.stop();
  }
}
