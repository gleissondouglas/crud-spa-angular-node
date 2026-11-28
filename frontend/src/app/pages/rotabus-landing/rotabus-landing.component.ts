import { Component, inject } from '@angular/core';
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
  imports: [FormsModule],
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

  // Demo Video
  demoVideoPlaying = true;

  // Abas do Showcase Interativo
  tabs: ShowcaseTab[] = [
    {
      id: 'voz',
      label: 'Busca por Voz',
      eyebrow: 'COMANDO NATURAL',
      title: 'Fale seu destino como conversa no dia a dia.',
      description: 'Diga apenas "Quero ir para a Uniube", o nome de um hospital ou uma praça conhecida. O RotaBus identifica o local mesmo sem você saber o endereço formal ou CEP.',
      image: '/images/rotabus/busca-voz-uniube.jpg',
      highlights: [
        { title: 'Comando de voz direto', desc: 'Toque no microfone e fale o nome do bairro, ponto ou faculdade.' },
        { title: 'Entendimento inteligente', desc: 'Reconhece expressões populares e pontos de referência de Uberaba.' },
        { title: 'Opção de texto', desc: 'Prefere digitar? Alterne entre voz e digitação com apenas um toque.' }
      ]
    },
    {
      id: 'rotas',
      label: 'Linhas & Destinos',
      eyebrow: 'INFORMAÇÃO CLARA',
      title: 'Opções avaliadas com tempo e trajeto exato.',
      description: 'Veja na hora quais linhas atendem o seu destino, o tempo previsto de viagem e as referências de desembarque antes de sair de casa.',
      image: '/images/rotabus/destinos-lista.jpg',
      highlights: [
        { title: 'Linhas integradas', desc: 'Informações de linhas como 105, 120 e integrações centrais.' },
        { title: 'Tempo de deslocamento', desc: 'Estimativas calculadas para você não perder tempo no ponto.' },
        { title: 'Ponto confirmado', desc: 'Indicação visual da parada para conferir o número e a calçada correta.' }
      ]
    },
    {
      id: 'acessibilidade',
      label: 'Áudio & Acessibilidade',
      eyebrow: 'PARA TODOS',
      title: 'Navegação por áudio pensada para quem tem pressa ou baixa visão.',
      description: 'Com o recurso "Ouvir", o aplicativo lê em voz alta o que está na tela. Mais autonomia para idosos, pessoas com deficiência visual ou quem está andando na rua.',
      image: '/images/rotabus/onboarding-acessivel.jpg',
      highlights: [
        { title: 'Botão Ouvir nativo', desc: 'Narração de cada etapa do trajeto com um toque.' },
        { title: 'Design de alto contraste', desc: 'Fontes nítidas e botões amplos, fáceis de tocar mesmo em movimento.' },
        { title: 'Sem poluição visual', desc: 'Interface limpa, sem propagandas invasivas ou telas confusas.' }
      ]
    },
    {
      id: 'conta',
      label: 'Acesso Rápido',
      eyebrow: 'PRATICIDADE',
      title: 'Login simplificado com Apple ou Google.',
      description: 'Entre com sua conta preferida para salvar suas linhas frequentes e pontos favoritos. Seus trajetos salvos ficam sincronizados e acessíveis em qualquer aparelho.',
      image: '/images/rotabus/login-seguro.jpg',
      highlights: [
        { title: 'Acesso em 1 toque', desc: 'Login rápido com Apple ID ou Conta Google sem formulários longos.' },
        { title: 'Trajetos favoritos', desc: 'Acesse instantaneamente a linha do trabalho, de casa ou da universidade.' },
        { title: 'Recursos com áudio', desc: 'Opção de ouvir instruções até mesmo na tela de entrada.' }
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

  toggleDemoVideo(video: HTMLVideoElement): void {
    if (video.paused) {
      video.play();
      this.demoVideoPlaying = true;
    } else {
      video.pause();
      this.demoVideoPlaying = false;
    }
  }

  onCardTilt(event: MouseEvent): void {
    const card = event.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();

    // Posição do mouse relativa ao centro do card (−1 a +1)
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    const rotateX = -y * 10;   // inclinação vertical (máx 10°)
    const rotateY =  x * 10;   // inclinação horizontal (máx 10°)

    // Brilho sutil acompanha o cursor (efeito "reflexo de luz")
    const glowX = (x + 0.5) * 100;
    const glowY = (y + 0.5) * 100;

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.setProperty('--glow-x', `${glowX}%`);
    card.style.setProperty('--glow-y', `${glowY}%`);
    card.style.setProperty('--glow-opacity', '1');
  }

  onCardReset(event: MouseEvent): void {
    const card = event.currentTarget as HTMLElement;
    card.style.transform = '';
    card.style.setProperty('--glow-opacity', '0');
  }
}
