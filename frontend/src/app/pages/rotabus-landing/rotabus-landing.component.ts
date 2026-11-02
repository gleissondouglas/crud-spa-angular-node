import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WaitlistService } from '../../services/waitlist.service';

interface ShowcaseTab {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  highlights: { title: string; desc: string }[];
}

@Component({
  selector: 'app-rotabus-landing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rotabus-landing.component.html',
  styleUrl: './rotabus-landing.component.css'
})
export class RotaBusLandingComponent {
  private readonly waitlistService = inject(WaitlistService);

  // Formulário Rápido Hero
  heroEmail = '';

  // Formulário Principal
  formName = '';
  formEmail = '';
  formPlatform: 'ios' | 'android' = 'ios';
  formCity = 'Uberaba - MG';
  formLine = '';

  isSubmitting = false;
  submitSuccess = false;
  errorMessage = '';

  // Abas do Showcase Interativo (Estilo Keynote / Apple Showcase)
  tabs: ShowcaseTab[] = [
    {
      id: 'rotas',
      label: 'Comparar Rotas',
      eyebrow: 'ESCOLHA INTELIGENTE',
      title: 'Três opções de trajeto. A decisão é sua.',
      description: 'O RotaBus analisa as linhas da cidade em tempo real e entrega três alternativas claras: a Recomendada, a Mais Rápida e a de Menor Caminhada. Sem suposições.',
      image: '/images/rotabus/route-options.png',
      highlights: [
        { title: 'Classificação clara', desc: 'Identifique em segundos qual opção chega antes e qual exige menos trocas.' },
        { title: 'Linhas integradas', desc: 'Conexões automáticas entre Linhas 26, 31, 100, 53 e BRT Vetor.' },
        { title: 'Tempo real', desc: 'Estimativas calculadas com base nas viagens ativas da frota.' }
      ]
    },
    {
      id: 'itinerario',
      label: 'Horários & Itinerário',
      eyebrow: 'PRECISÃO DE MINUTOS',
      title: 'Saiba o momento certo de sair de casa.',
      description: 'Chega de correr à toa para o ponto. Veja exatamente o tempo de caminhada a pé, a hora programada do primeiro ônibus e a previsão de chegada no seu destino.',
      image: '/images/rotabus/route-timeline.png',
      highlights: [
        { title: 'Tempo até a parada', desc: 'Exemplo: 4 min de caminhada até o ponto da Linha 31.' },
        { title: 'Saídas pontuais', desc: 'Horários reais de partida dos terminais e das estações.' },
        { title: 'Passo a passo', desc: 'Cada etapa da viagem detalhada para você não se perder.' }
      ]
    },
    {
      id: 'mapa',
      label: 'Ônibus no Mapa',
      eyebrow: 'LOCALIZAÇÃO AO VIVO',
      title: 'Acompanhe a aproximação em tempo real.',
      description: 'Veja no mapa interativo onde o ônibus está circulando e quantos minutos faltam para encostar na sua parada. Tranquilidade na palma da mão.',
      image: '/images/rotabus/live-map.jpg',
      highlights: [
        { title: 'Tempo de chegada', desc: 'Avisos visuais diretos como "Linha 27 em 9 min".' },
        { title: 'Pontos próximos', desc: 'Descubra as paradas mais convenientes ao seu redor.' },
        { title: 'Referenciais urbanos', desc: 'Mapeamento com comércio, hospitais e praças da cidade.' }
      ]
    },
    {
      id: 'busca',
      label: 'Busca Direta',
      eyebrow: 'USABILIDADE LIMPA',
      title: 'Para onde você quer ir hoje?',
      description: 'Uma barra de busca feita para o uso real na correria do dia a dia. Digite um bairro, um ponto de referência ou o número da linha para ver o trajeto imediatamente.',
      image: '/images/rotabus/hero-home.png',
      highlights: [
        { title: 'Busca inteligente', desc: 'Reconhece paradas, endereços e nomes populares de locais.' },
        { title: 'Recentes e favoritos', desc: 'Acesso em um toque aos trajetos que você faz com frequência.' },
        { title: 'Design focado', desc: 'Sem anúncios invasivos, sem poluição visual. Direto ao ponto.' }
      ]
    }
  ];

  activeTab: ShowcaseTab = this.tabs[0];

  selectTab(tab: ShowcaseTab): void {
    this.activeTab = tab;
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  submitHeroFast(): void {
    if (this.heroEmail && this.heroEmail.includes('@')) {
      this.formEmail = this.heroEmail;
    }
    this.scrollTo('waitlist');
  }

  submitWaitlist(): void {
    if (!this.formEmail || !this.formEmail.includes('@')) {
      this.errorMessage = 'Por favor, informe um endereço de e-mail válido.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.waitlistService.create({
      name: this.formName.trim() || 'Usuário RotaBus',
      email: this.formEmail.trim().toLowerCase(),
      platform: this.formPlatform,
      city: this.formCity.trim(),
      notes: this.formLine.trim() ? `Linha de interesse: ${this.formLine.trim()}` : undefined
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.submitSuccess = true;
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 409) {
          this.errorMessage = 'Este e-mail já está inscrito no acesso antecipado!';
        } else {
          this.errorMessage = 'Não foi possível registrar no momento. Tente novamente em instantes.';
        }
      }
    });
  }

  resetWaitlist(): void {
    this.submitSuccess = false;
    this.formName = '';
    this.formEmail = '';
    this.formLine = '';
  }
}
