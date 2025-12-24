import {
    Repeat,
    Target,
    Zap,
    MonitorUp,
    Heart,
  } from 'lucide-react';
  
  export const MOCK_USERS = [
    { id: 1, name: "Ana Silva", role: "Product Owner", avatar: "https://i.pravatar.cc/150?u=1", initial: "A", color: "bg-pink-500" },
    { id: 2, name: "Carlos Dev", role: "Frontend", avatar: "https://i.pravatar.cc/150?u=2", initial: "C", color: "bg-blue-500" },
    { id: 3, name: "Beatriz UX", role: "Designer", avatar: "https://i.pravatar.cc/150?u=3", initial: "B", color: "bg-purple-500" },
    { id: 4, name: "João Tech", role: "Backend", avatar: "https://i.pravatar.cc/150?u=4", initial: "J", color: "bg-orange-500" },
  ];
  
  export const MOCK_GITLAB_ISSUES = [
    { id: 1042, title: "Implementar OAuth 2.0", labels: ["feature", "backend"], assignee: MOCK_USERS[3], description: "Adicionar login social com Google e GitHub." },
    { id: 1045, title: "Corrigir crash no iOS 16", labels: ["bug", "critical", "mobile"], assignee: MOCK_USERS[1], description: "App fecha ao tentar abrir a câmera no iPhone 14." },
    { id: 1050, title: "Redesign da Home", labels: ["design", "frontend"], assignee: MOCK_USERS[2], description: "Aplicar novo guia de estilos e modo escuro." },
  ];
  
  export const MOCK_RECORDINGS = [
    { id: 101, title: "Sprint Review - Q3", date: "18/11/2025", duration: "45:20", size: "350 MB" },
    { id: 102, title: "Refinamento Backlog", date: "15/11/2025", duration: "01:10:00", size: "520 MB" },
    { id: 103, title: "Daily Scrum", date: "14/11/2025", duration: "12:30", size: "95 MB" },
  ];
  
  export const ICE_BREAKERS = ["Qual foi o primeiro show que você foi?", "Qual tecnologia antiga você sente falta?"];
  export const KUDOS_TYPES = [
    { id: 'great_job', label: 'Mandou Bem!', icon: '🚀', color: 'bg-blue-600' },
    { id: 'thank_you', label: 'Obrigado!', icon: '🙏', color: 'bg-green-600' },
    { id: 'team_player', label: 'Parceiro(a)', icon: '🤝', color: 'bg-purple-600' },
    { id: 'saver', label: 'Salvou o Dia', icon: '🦸', color: 'bg-red-600' },
  ];
  export const POKER_CARDS = ["0", "1", "2", "3", "5", "8", "13", "21", "?", "☕"];
  export const REACTIONS = [{ label: "Fogo", emoji: "🔥" }, { label: "Joinha", emoji: "👍" }, { label: "Coração", emoji: "❤️" }, { label: "Palmas", emoji: "👏" }];
  
  export const SCRUM_GUIDE = [
    {
      id: 'sprint',
      title: 'A Sprint',
      duration: '1-4 semanas',
      icon: Repeat,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/30',
      objective: 'O coração do Scrum. Um container para todos os outros eventos.',
      details: {
        participants: 'Time Scrum Completo',
        inputs: 'Product Backlog',
        outputs: 'Incremento Pronto',
        tips: 'Ciclo fixo. Não altere a duração.'
      }
    },
    {
      id: 'planning',
      title: 'Sprint Planning',
      duration: 'Dia 1',
      icon: Target,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      objective: 'Definir O QUE será entregue e COMO será feito.',
      details: {
        participants: 'Time Scrum',
        inputs: 'Backlog Priorizado',
        outputs: 'Sprint Backlog',
        tips: 'Use o Poker para estimar esforço.'
      }
    },
    {
      id: 'daily',
      title: 'Daily Scrum',
      duration: '15 min',
      icon: Zap,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
      objective: 'Sincronizar o progresso rumo à Meta da Sprint.',
      details: {
        participants: 'Developers',
        inputs: 'Status atual',
        outputs: 'Plano para 24h',
        tips: 'Seja breve. Foque em impedimentos.'
      }
    },
    {
      id: 'review',
      title: 'Sprint Review',
      duration: 'Último Dia',
      icon: MonitorUp,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      objective: 'Inspecionar o incremento e adaptar o Backlog.',
      details: {
        participants: 'Time + Stakeholders',
        inputs: 'Incremento',
        outputs: 'Backlog atualizado',
        tips: 'Demonstre software funcionando.'
      }
    },
    {
      id: 'retro',
      title: 'Sprint Retro',
      duration: 'Último Dia',
      icon: Heart,
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/10',
      borderColor: 'border-pink-500/30',
      objective: 'Planejar melhorias de qualidade e eficácia.',
      details: {
        participants: 'Time Scrum',
        inputs: 'Dados da Sprint',
        outputs: 'Plano de melhoria',
        tips: 'Foco no processo, não em culpa.'
      }
    }
  ];