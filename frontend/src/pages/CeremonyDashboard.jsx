import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Button from '../components/UI/Button';
import { PlayCircle, Loader2, CalendarPlus, Check } from 'lucide-react';

import { scrumCeremonies } from '../data/scrumCeremonies';

// Componente reutilizável para campos de input do formulário no modal
const InputField = ({ label, type = 'text', value, onChange, placeholder = '', required = false, name }) => (
  <div>
    <label className="text-xs font-bold text-brand-secondary uppercase tracking-wider ml-1 mb-1 block">{label}</label>
    <input name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-sm"/>
  </div>
);

// Componente reutilizável para campos de área de texto do formulário no modal
const TextareaField = ({ label, value, onChange, placeholder = '', rows = 4, name }) => (
  <div>
    <label className="text-xs font-bold text-brand-secondary uppercase tracking-wider ml-1 mb-1 block">{label}</label>
    <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} rows={rows} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-sm"/>
  </div>
);

// Componente reutilizável para o campo de seleção de cerimônia
const CeremonySelect = ({ label, value, onChange, required = false }) => (
  <div>
    <label className="text-xs font-bold text-brand-secondary uppercase tracking-wider ml-1 mb-1 block">{label}</label>
    <select value={value} onChange={onChange} required={required} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-sm appearance-none">
      <option value="">Selecione uma cerimônia</option>
      {/* Mapeia as cerimônias padrão para as opções do dropdown */}
      {scrumCeremonies.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
      <option value="Other">Outra</option>
    </select>
  </div>
);

// Componente principal do dashboard de cerimônias
const CeremonyDashboard = () => {
    // Hooks do React Router para obter parâmetros da URL e para navegação
    const { sprintId } = useParams();
    const navigate = useNavigate();
    
    // Estados para gerenciar a lista de cerimônias, dados da sprint, e estados da UI (carregamento, etc.)
    const [ceremonies, setCeremonies] = useState([]);
    const [sprint, setSprint] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    
    // Estado para os dados da nova cerimônia a ser criada
    const [newCeremony, setNewCeremony] = useState({ name: '', description: '', date: '', status: '' });
    // Estado para o nome de uma cerimônia customizada
    const [customCeremonyName, setCustomCeremonyName] = useState('');

    // Função para buscar as cerimônias da sprint no backend
    const fetchCeremonies = async () => {
        try {
            const response = await fetch(`http://localhost:3002/api/sprints/${sprintId}/ceremonies`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();
            setCeremonies(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching ceremonies:', error);
            setCeremonies([]);
        }
    };

    // useEffect para buscar os dados da sprint e das cerimônias quando o componente é montado
    useEffect(() => {
        const fetchSprintAndCeremonies = async () => {
            setIsFetching(true);
            try {
                // Realiza as duas buscas em paralelo para otimizar o tempo de carregamento
                const sprintPromise = fetch(`http://localhost:3002/api/sprints/${sprintId}`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const ceremoniesPromise = fetch(`http://localhost:3002/api/sprints/${sprintId}/ceremonies`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });

                const [sprintRes, ceremoniesRes] = await Promise.all([sprintPromise, ceremoniesPromise]);
                
                const sprintData = await sprintRes.json();
                if (sprintData.status === 'success') setSprint(sprintData.data);

                const ceremoniesData = await ceremoniesRes.json();
                setCeremonies(Array.isArray(ceremoniesData) ? ceremoniesData : []);

            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setIsFetching(false);
            }
        };
        fetchSprintAndCeremonies();
    }, [sprintId]);

    // Função para lidar com a criação de uma nova cerimônia
    const handleCreateCeremony = async (e) => {
        e.preventDefault(); // Previne o comportamento padrão do formulário
        setIsLoading(true);
        try {
            await fetch(`http://localhost:3002/api/sprints/${sprintId}/ceremonies`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}`},
                body: JSON.stringify({
                    nm_cerimonia: newCeremony.name === 'Other' ? customCeremonyName : newCeremony.name,
                    ds_cerimonia: newCeremony.description,
                    dt_inicio: newCeremony.date,
                    st_status: newCeremony.status || null
                })
            });
            setShowCreateModal(false); // Fecha o modal
            setNewCeremony({ name: '', description: '', date: '', status: '' }); // Limpa o formulário
            setCustomCeremonyName(''); // Limpa o nome customizado
            fetchCeremonies(); // Atualiza a lista de cerimônias
        } catch (error) {
            console.error('Error creating ceremony:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Função para iniciar uma reunião (criar uma sala)
    const handleStartMeeting = async (ceremonyId) => {
        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:3002/api/rooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
                body: JSON.stringify({ ceremonyId })
            });
            if (!response.ok) throw new Error('Failed to create room.');
            const roomData = await response.json();
            navigate(`/room/${roomData.roomId}`); // Navega para a sala criada
        } catch (error) {
            console.error('Error starting meeting:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Função para visualizar detalhes de uma cerimônia concluída
    const handleViewDetails = async (ceremonyId) => {
        setIsLoading(true);
        try {
            const response = await fetch(`http://localhost:3002/api/ceremonies/${ceremonyId}/room`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (!response.ok) throw new Error('Failed to fetch room for ceremony.');
            const data = await response.json();
            navigate(`/room/${data.roomId}?viewOnly=true`); // Navega para a sala em modo somente leitura
        } catch (error) {
            console.error('Error viewing ceremony details:', error);
        } finally {
            setIsLoading(false);
        }
    };
    
    // Função para lidar com a mudança nos campos de input
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewCeremony(prev => ({...prev, [name]: value}));
    };

    // Função para lidar com a mudança na seleção da cerimônia
    const handleCeremonyChange = (e) => {
        const { value } = e.target;
        const selectedCeremony = scrumCeremonies.find(c => c.name === value);
        if (selectedCeremony) {
            // Se uma cerimônia padrão for selecionada, preenche o nome e a descrição
            setNewCeremony(prev => ({ ...prev, name: selectedCeremony.name, description: selectedCeremony.description }));
            setCustomCeremonyName('');
        } else if (value === 'Other') {
            // Se "Outra" for selecionada, limpa a descrição para o usuário preencher
            setNewCeremony(prev => ({ ...prev, name: 'Other', description: '' }));
        } else {
            setNewCeremony(prev => ({ ...prev, name: value, description: '' }));
            setCustomCeremonyName('');
        }
    };

    // Exibe um loader enquanto os dados estão sendo buscados
    if (isFetching) {
        return (
          <div className="flex items-center justify-center min-h-screen bg-brand-dark text-brand-secondary">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        );
    }

    // Renderização do componente
    return (
        <div className="min-h-screen bg-brand-dark text-brand-light p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-4xl mx-auto">
                <header className="animate-slide-in-up">
                    <Link to="/lobby" className="text-brand-primary hover:text-brand-primary-light font-medium text-sm flex items-center gap-2 mb-4">
                        &larr; Voltar ao Lobby
                    </Link>
                    {sprint && (
                        <>
                            <h1 className="text-3xl font-bold tracking-tight mb-2">Cerimônias da Sprint:</h1>
                            <p className="text-xl text-brand-primary font-medium">{sprint.TITLE}</p>
                        </>
                    )}
                </header>
                
                <main className="mt-8 animate-slide-in-up" style={{animationDelay: '100ms'}}>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold">Cerimônias Agendadas</h2>
                        <Button onClick={() => setShowCreateModal(true)} variant="secondary">
                            <CalendarPlus size={16} /> Criar Cerimônia
                        </Button>
                    </div>
                    
                    {/* Lista de cerimônias ou mensagem de "nenhuma cerimônia" */}
                    {ceremonies.length > 0 ? (
                        <ul className="space-y-4">
                            {ceremonies.map((ceremony, index) => (
                                <li key={ceremony.ID_CERIMONIA} className="bg-brand-dark-highlight p-4 rounded-xl border border-white/5 shadow-lg flex justify-between items-center animate-slide-in-up" style={{animationDelay: `${150 + index * 50}ms`}}>
                                    <div>
                                        <p className="font-bold text-lg text-brand-light">{ceremony.NM_CERIMONIA}</p>
                                        <p className="text-sm text-brand-secondary">{new Date(ceremony.DT_INICIO).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                                            ceremony.ST_STATUS === 'Scheduled' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30' :
                                            ceremony.ST_STATUS === 'COMPLETED' ? 'bg-green-500/10 text-green-400 border border-green-500/30' :
                                            'bg-white/10 text-brand-secondary border border-white/20'
                                        }`}>
                                            {ceremony.ST_STATUS || 'SEM STATUS'}
                                        </span>
                                        {ceremony.ST_STATUS === 'COMPLETED' ? (
                                            <Button onClick={() => handleViewDetails(ceremony.ID_CERIMONIA)} variant="secondary" size="sm" disabled={isLoading}>
                                                <Check size={16} /> Ver Detalhes
                                            </Button>
                                        ) : (
                                            <Button onClick={() => handleStartMeeting(ceremony.ID_CERIMONIA)} variant="primary" size="sm" disabled={isLoading}>
                                                <PlayCircle size={16} /> Iniciar Reunião
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-16 px-4 border-2 border-dashed border-white/10 rounded-2xl animate-fade-in">
                            <h3 className="text-xl font-semibold text-brand-light">Nenhuma cerimônia agendada.</h3>
                            <p className="text-brand-secondary mt-2 mb-6">As cerimônias padrão são criadas junto com a sprint. Você também pode criar uma manualmente.</p>
                            <Button onClick={() => setShowCreateModal(true)} variant="primary">
                                Criar a primeira cerimônia
                            </Button>
                        </div>
                    )}
                </main>
            </div>

            {/* Modal para criar uma nova cerimônia */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="bg-brand-dark-highlight p-8 rounded-2xl shadow-xl w-full max-w-lg border border-white/10">
                        <h2 className="text-2xl font-bold mb-6 text-brand-light">Criar Nova Cerimônia</h2>
                        <form onSubmit={handleCreateCeremony} className="space-y-4">
                            <CeremonySelect label="Tipo de Cerimônia" value={newCeremony.name} onChange={handleCeremonyChange} required />
                            {/* Campo de input para nome customizado, exibido somente se "Outra" for selecionado */}
                            {newCeremony.name === 'Other' && (
                              <InputField label="Nome da Cerimônia" name="customName" value={customCeremonyName} onChange={(e) => setCustomCeremonyName(e.target.value)} placeholder="Ex: Grooming" required />
                            )}
                             <TextareaField label="Descrição" name="description" value={newCeremony.description} onChange={handleInputChange} placeholder="Descrição da cerimônia..." />
                            <div className="grid grid-cols-2 gap-4">
                                <InputField label="Data" name="date" type="date" value={newCeremony.date} onChange={handleInputChange} required />
                                <InputField label="Status (Opcional)" name="status" value={newCeremony.status} onChange={handleInputChange} placeholder="Ex: Scheduled" />
                            </div>
                            <div className="flex justify-end gap-4 pt-6">
                                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>Cancelar</Button>
                                <Button type="submit" variant="primary" disabled={isLoading}>
                                    {isLoading ? <Loader2 className="animate-spin" /> : 'Salvar Cerimônia'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};


export default CeremonyDashboard;

