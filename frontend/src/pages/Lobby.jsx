import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Video, VideoOff, PlayCircle, Save, Check, Zap, Loader2, Target, Users, BookOpen } from 'lucide-react';
import Button from '../components/UI/Button';
import useMeetingStore from '../store/meetingStore.jsx';
import { useAudioLevel } from '../hooks/useAudioLevel';

// Componente principal do lobby
export default function Lobby() {
  // Hooks para gerenciamento de estado global e navegação
  const { micOn, setMicOn, camOn, setCamOn, token, user } = useMeetingStore();
  const navigate = useNavigate();
  
  // Estado para controlar a aba ativa no lobby
  const [lobbyTab, setLobbyTab] = useState('list');
  
  // Estados para o formulário de criação de nova sprint
  const [newSprintTitle, setNewSprintTitle] = useState('Daily SQUAD Alpha');
  const [newSprintDuration, setNewSprintDuration] = useState(7);
  const [newSprintStartDate, setNewSprintStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [newSprintGoal, setNewSprintGoal] = useState('');
  const [sprintGoalError, setSprintGoalError] = useState('');

  // Estado para o título de uma reunião instantânea
  const [instantMeetingTitle, setInstantMeetingTitle] = useState('Reunião Rápida');

  // Estados gerais da UI
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [sprints, setSprints] = useState([]);
  const [loadingSprints, setLoadingSprints] = useState(true);
  
  // Hook customizado para medir o nível do áudio do microfone
  const audioLevel = useAudioLevel(micOn);

  // Função para buscar as sprints no backend
  const fetchSprints = async () => {
    setLoadingSprints(true);
    try {
      const response = await fetch('http://localhost:3002/api/sprints', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Falha ao buscar sprints');
      const data = await response.json();
      setSprints(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingSprints(false);
    }
  };

  // useEffect para buscar as sprints quando o componente é montado ou o token muda
  useEffect(() => {
    if (token) {
      fetchSprints();
    }
  }, [token]);

  // Função para navegar para a página de cerimônias de uma sprint
  const handleViewCeremonies = (sprintId) => {
    navigate(`/sprint/${sprintId}/ceremonies`);
  };

  // Função para salvar uma nova sprint
  const handleSaveSprint = async (e) => {
    e.preventDefault();
    if (!newSprintGoal.trim()) {
      setSprintGoalError('A meta da Sprint é obrigatória.');
      return;
    }
    setSprintGoalError('');
    setIsSaving(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:3002/api/sprints', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newSprintTitle,
          duration: newSprintDuration,
          startDate: newSprintStartDate,
          goal: newSprintGoal
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro desconhecido ao salvar sprint');
      }
      
      // Sucesso! Atualiza a lista de sprints e muda para a aba de lista
      await fetchSprints();
      setLobbyTab('list');

    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Função para iniciar uma reunião instantânea
  const handleStartInstantMeeting = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3002/api/rooms', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ceremonyId: null }), // Reuniões instantâneas não têm cerimônia associada
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro desconhecido ao criar sala');
      }
      const roomData = await response.json();
      navigate(`/room/${roomData.roomId}`); // Navega para a sala criada

    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };
  
  // Componente para os botões das abas
  const TabButton = ({ active, onClick, children, activeClassName }) => {
    const baseClasses = "flex-1 py-3 text-sm font-bold rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-dark";
    const inactiveClasses = "text-brand-secondary hover:text-brand-light hover:bg-white/5";
    
    return (
      <button onClick={onClick} className={`${baseClasses} ${active ? activeClassName : inactiveClasses}`}>
        {children}
      </button>
    );
  };

  // Renderização do componente
  return (
    <div className="min-h-screen bg-brand-dark text-brand-light flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-6xl w-full grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
        
        {/* Coluna da esquerda: Preview do vídeo */}
        <div className="space-y-4 w-full animate-slide-in-up" style={{ animationDelay: '100ms' }}>
          <div className="relative aspect-video rounded-2xl bg-brand-dark-highlight border border-white/10 overflow-hidden shadow-2xl">
            {camOn ? (
              <div className="relative w-full h-full">
                <img src={user?.AVATAR || `https://i.pravatar.cc/300?u=${user?.ID}`} className="w-full h-full object-cover transform scale-x-[-1]" alt="Sua Câmera"/>
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur px-3 py-1 rounded-md text-sm font-medium">{user?.NAME || 'Você'}</div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-brand-secondary gap-4">
                <div className="w-28 h-28 rounded-full bg-white/5 flex items-center justify-center border-2 border-dashed border-white/10">
                   <img src={user?.AVATAR || `https://i.pravatar.cc/300?u=${user?.ID}`} className="w-full h-full object-cover rounded-full opacity-50" alt="Avatar"/>
                </div>
                <span className="font-medium">Câmera desligada</span>
              </div>
            )}
            <div className="absolute bottom-3 right-3 flex items-center gap-2 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg border border-white/10">
              {micOn ? <Mic size={14} className="text-green-400" /> : <MicOff size={14} className="text-red-400" />}
              <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: `${audioLevel}%` }}></div>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-4">
            <Button onClick={() => setMicOn(!micOn)} variant={micOn ? 'secondary' : 'danger'} size="icon" className="w-14 h-14 rounded-full">{micOn ? <Mic size={24} /> : <MicOff size={24} />}</Button>
            <Button onClick={() => setCamOn(!camOn)} variant={camOn ? 'secondary' : 'danger'} size="icon" className="w-14 h-14 rounded-full">{camOn ? <Video size={24} /> : <VideoOff size={24} />}</Button>
          </div>
        </div>

        {/* Coluna da direita: Abas e conteúdo */}
        <div className="space-y-6 w-full animate-slide-in-up" style={{ animationDelay: '200ms' }}>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Zap size={32} className="text-brand-primary" />
              <h1 className="text-3xl font-bold tracking-tight">SprintNexus</h1>
            </div>
            <p className="text-brand-secondary">Selecione uma sprint, crie uma nova ou inicie uma reunião rápida.</p>
          </div>
          <div className="bg-brand-dark-highlight p-1.5 rounded-xl border border-white/5 flex gap-1.5 relative z-10">
            <TabButton active={lobbyTab === 'list'} onClick={() => setLobbyTab('list')} activeClassName="bg-brand-primary text-white shadow-lg">Sprints Atuais</TabButton>
            <TabButton active={lobbyTab === 'sprint'} onClick={() => setLobbyTab('sprint')} activeClassName="bg-yellow-500 text-white shadow-lg">Nova Sprint</TabButton>
            <TabButton active={lobbyTab === 'instant'} onClick={() => setLobbyTab('instant')} activeClassName="bg-brand-accent text-white shadow-lg">Reunião Rápida</TabButton>
          </div>
          <div className="bg-brand-dark-highlight p-4 sm:p-6 rounded-2xl border border-white/5 min-h-[300px]">
            {/* Painel de Sprints Atuais */}
            {lobbyTab === 'list' && (
              <div className="animate-fade-in space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                <h2 className="text-lg font-bold text-brand-light mb-2">Selecione uma Sprint</h2>
                {loadingSprints ? (
                  <div className="flex items-center justify-center p-8 text-brand-secondary"><Loader2 size={24} className="animate-spin mr-2"/> Carregando...</div>
                ) : sprints.length === 0 ? (
                  <div className="text-center p-8 text-brand-secondary">Nenhuma sprint encontrada.</div>
                ) : (
                  sprints.map(sprint => (
                    <div key={sprint.ID} className="bg-white/5 p-4 rounded-xl border border-transparent hover:border-brand-primary/50 transition-all duration-300 flex justify-between items-center gap-4">
                      <div>
                        <p className="font-bold text-brand-light">{sprint.TITLE}</p>
                        <p className="text-sm text-brand-secondary line-clamp-1">{sprint.GOAL}</p>
                      </div>
                      <Button onClick={() => handleViewCeremonies(sprint.ID)} variant="secondary" size="sm" className="flex-shrink-0">
                        <BookOpen size={16}/> Ver Cerimônias
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Painel de Nova Sprint */}
            {lobbyTab === 'sprint' && (
              <form onSubmit={handleSaveSprint} className="animate-fade-in space-y-4">
                <InputField label="Título da Sprint" value={newSprintTitle} onChange={(e) => setNewSprintTitle(e.target.value)} />
                <p className="text-xs text-brand-secondary mt-2 ml-1">Uma Sprint é um período curto e com tempo definido, durante o qual uma equipe trabalha para concluir uma quantidade definida de trabalho.</p>
                <div className="grid grid-cols-2 gap-4">
                  <InputSelect label="Duração" value={newSprintDuration} onChange={(e) => setNewSprintDuration(parseInt(e.target.value))}>
                    <option value="7">7 dias</option>
                    <option value="10">10 dias</option>
                    <option value="14">14 dias</option>
                  </InputSelect>
                  <InputField label="Início" type="date" value={newSprintStartDate} onChange={(e) => setNewSprintStartDate(e.target.value)} />
                </div>
                <InputTextarea label="Meta da Sprint" icon={<Target size={14}/>} value={newSprintGoal} onChange={(e) => { setNewSprintGoal(e.target.value); if (sprintGoalError) setSprintGoalError(''); }} placeholder="Ex: Entregar o MVP do módulo financeiro..." error={sprintGoalError} />
                <p className="text-xs text-brand-secondary -mt-2 ml-1">A Meta da Sprint é um resumo curto e de alto nível do que a equipe planeja alcançar durante a sprint.</p>
                <Button type="submit" disabled={isSaving} variant="primary" className="w-full !mt-6 py-3">
                  {isSaving ? <><Loader2 size={16} className="animate-spin"/> Salvando Sprint...</> : <><Save size={16}/> Salvar e Planejar Cerimônias</>}
                </Button>
              </form>
            )}
            
            {/* Painel de Reunião Instantânea */}
            {lobbyTab === 'instant' && (
              <div className="animate-fade-in space-y-4">
                <InputField label="Título da Reunião" value={instantMeetingTitle} onChange={(e) => setInstantMeetingTitle(e.target.value)} placeholder="Ex: Alinhamento rápido"/>
                <p className="text-sm text-brand-secondary text-center pt-2">Crie uma sala de reunião instantânea que não ficará salva nas Sprints.</p>
                <Button onClick={handleStartInstantMeeting} disabled={isSaving} variant="success" className="w-full !mt-6 py-3">
                  {isSaving ? <><Loader2 size={20} className="animate-spin"/> Criando Sala...</> : <><PlayCircle size={20} /> Entrar Agora</>}
                </Button>
              </div>
            )}
            {error && <p className="text-red-400 text-xs mt-2 text-center">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

// Componentes auxiliares para campos de formulário
const InputField = ({ label, type = 'text', value, onChange, placeholder = '' }) => (
  <div>
    <label className="text-xs font-bold text-brand-secondary uppercase tracking-wider ml-1 mb-1 block">{label}</label>
    <input type={type} value={value} onChange={onChange} placeholder={placeholder} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-sm"/>
  </div>
);

const InputSelect = ({ label, value, onChange, children }) => (
  <div>
    <label className="text-xs font-bold text-brand-secondary uppercase tracking-wider ml-1 mb-1 block">{label}</label>
    <select value={value} onChange={onChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-sm">
      {children}
    </select>
  </div>
);

const InputTextarea = ({ label, icon, value, onChange, placeholder, error }) => (
  <div>
    <label className="text-xs font-bold text-brand-primary uppercase tracking-wider ml-1 mb-1 flex items-center gap-1.5">{icon}{label}</label>
    <textarea value={value} onChange={onChange} placeholder={placeholder} className={`w-full bg-white/5 border rounded-lg px-4 py-2.5 text-brand-light focus:outline-none text-sm h-24 resize-none ${error ? 'border-red-500/50' : 'border-white/10 focus:ring-2 focus:ring-brand-primary/50'}`} />
    {error && <p className="text-red-400 text-xs mt-1 ml-1">{error}</p>}
  </div>
);