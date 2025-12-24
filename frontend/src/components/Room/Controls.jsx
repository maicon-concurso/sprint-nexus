import React, { useState } from 'react';
import { Mic, MicOff, Video, VideoOff, Power, LogOut, MonitorUp, Disc, RefreshCcw, Users, Vote, Hand } from 'lucide-react';
import Button from '../../components/UI/Button';
import ConfirmationModal from '../../components/UI/ConfirmationModal';
import useMeetingStore from '../../store/meetingStore';
import toast from 'react-hot-toast';

const Controls = ({ viewOnly }) => {
  const {
    meetingTitle,
    micOn,
    setMicOn,
    camOn,
    setCamOn,
    isScreenSharing,
    toggleScreenSharing,
    isRecording,
    toggleRecording,
    toggleCameraFacing,
    disconnect,
    mode,
    setMode,
    userRole,
    socket,
  } = useMeetingStore();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEndMeeting = () => {
    toast('Enviando solicitação para encerrar a reunião...');
    socket?.emit('end_meeting');
    setIsModalOpen(false);
  };

  if (viewOnly) {
    return (
      <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none z-40">
        <div className="bg-[#1a1b1e]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl flex items-center gap-2 pointer-events-auto">
          <span className="text-white text-sm">Modo Somente Leitura</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none z-40">
        <div className="bg-[#1a1b1e]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl flex items-center gap-2 pointer-events-auto">
          
          {/* Mode Switcher */}
          <div className="flex gap-1 bg-gray-800/50 p-1 rounded-lg">
             <Button variant={mode === 'meet' ? 'controlActive' : 'control'} onClick={() => setMode('meet')} title="Modo Reunião">
              <Hand size={18} />
            </Button>
            <Button variant={mode === 'daily' ? 'controlActive' : 'control'} onClick={() => setMode('daily')} title="Daily Scrum">
              <Users size={18} />
            </Button>
            <Button variant={mode === 'planning' ? 'controlActive' : 'control'} onClick={() => setMode('planning')} title="Planning Poker">
              <Vote size={18} />
            </Button>
          </div>

          <div className="flex gap-2 px-2 ml-2 border-l border-white/10">
            <Button variant={micOn ? "control" : "controlDanger"} onClick={() => setMicOn(!micOn)}>
              {micOn ? <Mic size={18} /> : <MicOff size={18} />}
            </Button>
            <Button variant={camOn ? "control" : "controlDanger"} onClick={() => setCamOn(!camOn)}>
              {camOn ? <Video size={18} /> : <VideoOff size={18} />}
            </Button>
            <Button variant="control" onClick={toggleCameraFacing} className="md:hidden">
              <RefreshCcw size={18} />
            </Button>
          </div>
          <div className="flex gap-2 px-2 border-r border-white/10">
            <Button
              variant={isScreenSharing ? "controlActive" : "control"}
              onClick={toggleScreenSharing}
              title="Compartilhar Tela"
            >
              <MonitorUp size={18} />
            </Button>
            <Button
              variant={isRecording ? "controlDanger" : "control"}
              onClick={toggleRecording}
              className={isRecording ? "animate-pulse" : ""}
              title="Gravar"
            >
              <Disc size={18} />
            </Button>
          </div>
          <div className="flex gap-2 px-2 border-l border-white/10">
            <Button variant="secondary" onClick={() => disconnect({ redirect: true })} title="Sair da Reunião">
              <LogOut size={18} />
            </Button>
            {userRole === 'admin' && (
              <Button
                variant="danger"
                onClick={() => setIsModalOpen(true)}
                title={meetingTitle === 'Reunião Rápida' ? "Ação disponível apenas para cerimônias agendadas." : "Encerrar para Todos"}
                disabled={meetingTitle === 'Reunião Rápida'}
              >
                <Power size={18} />
              </Button>
            )}
          </div>
        </div>
      </div>
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleEndMeeting}
        title="Encerrar Reunião"
        message="Tem certeza que deseja encerrar a reunião para todos os participantes? Esta ação não pode ser desfeita."
        confirmText="Encerrar para Todos"
      />
    </>
  );
};

export default Controls;