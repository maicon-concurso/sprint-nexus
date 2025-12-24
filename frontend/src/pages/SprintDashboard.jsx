import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Target, Calendar, ListChecks, Edit, Trash, Loader2 } from 'lucide-react';
import useMeetingStore from '../store/meetingStore';
import Button from '../components/UI/Button';

// Componentes reutilizáveis para campos de formulário no modal
const InputField = ({ label, type = 'text', value, onChange, required = false, name }) => (
  <div>
    <label className="text-xs font-bold text-brand-secondary uppercase tracking-wider ml-1 mb-1 block">{label}</label>
    <input name={name} type={type} value={value} onChange={onChange} required={required} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-sm"/>
  </div>
);
const InputTextarea = ({ label, value, onChange, name }) => (
  <div>
    <label className="text-xs font-bold text-brand-secondary uppercase tracking-wider ml-1 mb-1 block">{label}</label>
    <textarea name={name} value={value} onChange={onChange} rows="3" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-sm resize-none" />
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

// Componente para exibir a descrição do status da sprint
const StatusDescription = ({ status }) => {
  const descriptions = {
    PLANNING: 'A sprint está em fase de planejamento. A equipe está definindo o escopo e o backlog da sprint.',
    IN_PROGRESS: 'A sprint está em andamento. A equipe está trabalhando ativamente nas tarefas do backlog da sprint.',
    COMPLETED: 'A sprint foi concluída. Todas as tarefas foram finalizadas e a equipe se prepara para a revisão da sprint.',
    CANCELLED: 'A sprint foi cancelada. O trabalho foi interrompido antes da data de término planejada.'
  };

  return (
    <p className="text-xs text-brand-secondary mt-2 ml-1">{descriptions[status]}</p>
  );
};

// Componente principal do dashboard de sprints
const SprintDashboard = () => {
  // Hooks para navegação e gerenciamento de estado
  const navigate = useNavigate();
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token, userRole } = useMeetingStore();
  
  // Estado para o modal de edição
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentSprint, setCurrentSprint] = useState(null);
  const [editData, setEditData] = useState({ title: '', goal: '', duration: 7, startDate: '', status: '' });

  // Função para buscar as sprints no backend
  const fetchSprints = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3002/api/sprints', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Erro ao buscar sprints');
      const data = await response.json();
      setSprints(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // useEffect para buscar as sprints quando o componente é montado ou o token muda
  useEffect(() => {
    if (token) fetchSprints();
    else {
      setLoading(false);
      setError("Você não está logado.");
    }
  }, [token]);

  // Função para lidar com o clique no botão de editar sprint
  const handleEditClick = (sprint) => {
    setCurrentSprint(sprint);
    setEditData({
      title: sprint.TITLE,
      goal: sprint.GOAL,
      duration: sprint.DURATION,
      startDate: new Date(sprint.START_DATE).toISOString().split('T')[0],
      status: sprint.STATUS
    });
    setShowEditModal(true);
  };

  // Função para atualizar uma sprint
  const handleUpdateSprint = async (e) => {
    e.preventDefault();
    if (!currentSprint) return;

    try {
      await fetch(`http://localhost:3002/api/sprints/${currentSprint.ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          title: editData.title,
          goal: editData.goal,
          duration: editData.duration,
          startDate: editData.startDate,
          status: editData.status
        }),
      });
      setShowEditModal(false);
      fetchSprints(); // Atualiza a lista de sprints
    } catch (err) {
      setError(err.message);
    }
  };

  // Função para deletar uma sprint
  const handleDeleteSprint = async (sprintId) => {
    if (!window.confirm('Tem certeza que deseja deletar esta sprint? As cerimônias e salas associadas também podem ser afetadas.')) return;
    try {
      await fetch(`http://localhost:3002/api/sprints/${sprintId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      fetchSprints(); // Atualiza a lista de sprints
    } catch (err) {
      setError(err.message);
    }
  };
  
  // Função para lidar com a mudança nos campos de input do modal de edição
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  }

  // Exibe um loader enquanto os dados estão sendo buscados
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-dark text-brand-secondary">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  // Exibe uma mensagem de erro se ocorrer um problema
  if (error) {
    return <div className="text-center p-8 bg-brand-dark text-red-400 min-h-screen">Erro: {error}</div>;
  }

  // Renderização do componente
  return (
    <div className="min-h-screen bg-brand-dark text-brand-light p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8 animate-slide-in-up">
          <h1 className="text-3xl font-bold tracking-tight">Gerenciador de Sprints</h1>
          <Button onClick={() => navigate('/lobby')} variant="secondary">Criar Nova Sprint</Button>
        </div>

        <div className="grid gap-6">
          {/* Lista de sprints ou mensagem de "nenhuma sprint encontrada" */}
          {sprints.length === 0 ? (
            <div className="text-center py-20 px-4 border-2 border-dashed border-white/10 rounded-2xl animate-fade-in text-brand-secondary">
              <h3 className="text-xl font-semibold text-brand-light">Nenhuma sprint encontrada.</h3>
              <p>Crie uma nova sprint no Lobby para começar.</p>
            </div>
          ) : (
            sprints.map((sprint, index) => (
              <div key={sprint.ID} className="bg-brand-dark-highlight p-6 rounded-2xl border border-white/5 shadow-lg animate-slide-in-up" style={{ animationDelay: `${index * 50}ms`}}>
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-grow">
                    <Link to={`/sprint/${sprint.ID}/ceremonies`} className="hover:underline">
                      <h2 className="text-xl font-bold text-brand-light hover:text-brand-primary transition-colors">{sprint.TITLE}</h2>
                    </Link>
                    <div className="text-brand-secondary flex items-start gap-2 mt-2 text-sm">
                      <Target size={15} className="mt-0.5 flex-shrink-0" />
                      <p>{sprint.GOAL}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      sprint.STATUS === 'PLANNING' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30' :
                      sprint.STATUS === 'IN_PROGRESS' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' :
                      'bg-green-500/10 text-green-400 border border-green-500/30'
                    }`}>
                      {sprint.STATUS}
                    </span>
                    {/* Botões de editar e deletar, visíveis apenas para administradores */}
                    {userRole === 'admin' && (
                      <div className="flex items-center gap-1 mt-2">
                        <Button onClick={() => handleEditClick(sprint)} variant="ghost" size="icon" className="text-brand-secondary hover:text-brand-primary"><Edit size={16} /></Button>
                        <Button onClick={() => handleDeleteSprint(sprint.ID)} variant="ghost" size="icon" className="text-brand-secondary hover:text-red-500"><Trash size={16} /></Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-white/5 mt-4 pt-4 flex items-center gap-6 text-sm text-brand-secondary">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} />
                    <span>Início: {new Date(sprint.START_DATE).toLocaleDateString('pt-BR')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ListChecks size={14} />
                    <span>Fim: {new Date(sprint.END_DATE).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal para editar uma sprint */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-brand-dark-highlight p-8 rounded-2xl shadow-xl w-full max-w-lg border border-white/10">
            <h2 className="text-2xl font-bold mb-6 text-brand-light">Editar Sprint</h2>
            <form onSubmit={handleUpdateSprint} className="space-y-4">
              <InputField label="Título" name="title" value={editData.title} onChange={handleInputChange} required />
              <InputTextarea label="Meta" name="goal" value={editData.goal} onChange={handleInputChange} />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Duração (Dias)" name="duration" type="number" value={editData.duration} onChange={handleInputChange} required />
                <InputField label="Data de Início" name="startDate" type="date" value={editData.startDate} onChange={handleInputChange} required />
              </div>
              <InputSelect label="Status" name="status" value={editData.status} onChange={handleInputChange}>
                  <option value="PLANNING">PLANNING</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
              </InputSelect>
              <StatusDescription status={editData.status} />
              <div className="flex justify-end gap-4 pt-6">
                <Button type="button" variant="secondary" onClick={() => setShowEditModal(false)}>Cancelar</Button>
                <Button type="submit" variant="primary">Salvar Alterações</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SprintDashboard;
