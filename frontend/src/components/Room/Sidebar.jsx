import React from 'react';
import { X, UserCheck, Lightbulb, RefreshCcw, Check } from 'lucide-react';
import useMeetingStore from '../../store/meetingStore';
import Button from '../UI/Button';
import DinoGame from '../Game/DinoGame';
import { POKER_CARDS } from '../../data/constants';

const Sidebar = ({ viewOnly }) => {
  const {
    showSidebar,
    setShowSidebar,
    sidebarTab,
    setSidebarTab,
    mode,
    isTimerRunning,
    dailyTimer,
    startTimer,
    users,
    activeSpeaker,
    completedSpeakers,
    selectedCard,
    handleVote,
    revealed,
    votes,
    revealVotes,
    resetVotes,
  } = useMeetingStore();

  return (
    <aside className={`absolute md:relative top-0 right-0 h-full bg-[#1a1d21] border-l border-white/5 shadow-2xl z-30 transition-all duration-300 ease-out transform ${showSidebar ? 'translate-x-0 w-full md:w-96' : 'translate-x-full w-0 hidden'} md:order-2`}>
      <div className="h-14 flex items-center justify-between px-4 border-b border-white/5 bg-[#1a1d21]">
        <div className="flex gap-1 bg-gray-800/50 p-1 rounded-lg overflow-x-auto no-scrollbar w-full mr-2">
          {!viewOnly && (
            <>
              <button onClick={() => setSidebarTab('tools')} className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase ${sidebarTab === 'tools' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}>Tools</button>
              <button onClick={() => setSidebarTab('extras')} className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase ${sidebarTab === 'extras' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}>Extras</button>
            </>
          )}
          {viewOnly && (
            <span className="px-3 py-1.5 rounded-md text-xs font-bold uppercase text-gray-400">Detalhes da Cerimônia (Leitura)</span>
          )}
        </div>
        <button onClick={() => setShowSidebar(false)} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 flex-shrink-0"><X size={18} /></button>
      </div>
      <div className="p-4 h-[calc(100%-3.5rem)] overflow-y-auto pb-24">
        {sidebarTab === 'extras' && <DinoGame />}
        {sidebarTab === 'tools' && !viewOnly && mode === 'meet' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-bold">Timer da Reunião</h3>
            <div className="text-center text-6xl font-bold my-8">
              {Math.floor(dailyTimer / 60).toString().padStart(2, '0')}:{(dailyTimer % 60).toString().padStart(2, '0')}
            </div>
            {!isTimerRunning && (
              <Button onClick={() => startTimer(dailyTimer)} className="w-full">
                Iniciar Timer
              </Button>
            )}
          </div>
        )}

        {sidebarTab === 'tools' && !viewOnly && mode === 'daily' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-bold">Daily Scrum</h3>
            {isTimerRunning ? (
              <div className="text-center text-6xl font-bold my-8">
                {Math.floor(dailyTimer / 60).toString().padStart(2, '0')}:{(dailyTimer % 60).toString().padStart(2, '0')}
              </div>
            ) : (
              <Button onClick={() => startTimer(120)} className="w-full">
                Iniciar Daily (2 min)
              </Button>
            )}
            <div className="flex flex-col gap-2">
              <h4 className="text-lg font-semibold">Participantes</h4>
              {users.map(user => (
                <div key={user.ID} className={`flex items-center gap-2 ${activeSpeaker === user.ID ? 'text-green-400 font-bold' : ''}`}>
                  <UserCheck size={18} /> {user.NAME}
                  {completedSpeakers.includes(user.ID) && <Check size={18} className="text-green-500" />}
                </div>
              ))}
            </div>
          </div>
        )}

        {sidebarTab === 'tools' && !viewOnly && mode === 'planning' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-bold">Poker Planning</h3>
            <div className="grid grid-cols-3 gap-2">
              {POKER_CARDS.map((card) => (
                <Button
                  key={card}
                  variant={selectedCard === card ? 'controlActive' : 'control'}
                  onClick={() => handleVote(card)}
                  className="!p-4 text-lg font-bold"
                  disabled={revealed}
                >
                  {card}
                </Button>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={revealVotes} className="w-full" disabled={revealed}>
                <Lightbulb size={18} /> Revelar Votos
              </Button>
              <Button onClick={resetVotes} className="w-full" variant="secondary">
                <RefreshCcw size={18} /> Reiniciar
              </Button>
            </div>
            {revealed && (
              <div className="mt-4">
                <h4 className="text-lg font-semibold">Resultados:</h4>
                {Object.entries(votes).map(([userId, card]) => (
                  <p key={userId}>{users.find(u => u.ID.toString() === userId)?.NAME || userId}: {card}</p>
                ))}
              </div>
            )}
            {!revealed && Object.keys(votes).length > 0 && (
              <div className="mt-4">
                <h4 className="text-lg font-semibold">Votos Registrados:</h4>
                {Object.keys(votes).map((userId) => (
                  <p key={userId}>{users.find(u => u.ID.toString() === userId)?.NAME || userId}: {votes[userId] ? 'Votou' : 'Aguardando...'}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Display historical info in viewOnly mode */}
        {viewOnly && sidebarTab === 'tools' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-bold">Detalhes da Cerimônia</h3>
            <p>Esta é uma visualização histórica de uma cerimônia concluída.</p>
            {/* Potentially display more historical data from the store */}
            <h4 className="text-lg font-semibold mt-4">Participantes:</h4>
            {users.length > 0 ? users.map(user => (
                <div key={user.ID} className="flex items-center gap-2">
                  <UserCheck size={18} /> {user.NAME}
                </div>
              )) : <p>Nenhum participante registrado historicamente.</p>}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
