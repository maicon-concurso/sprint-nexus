import React from 'react';
import { List, Calendar, Coffee, Target, Timer } from 'lucide-react';
import useMeetingStore from '../../store/meetingStore';
import Button from '../UI/Button';

const Header = () => {
  const {
    meetingTitle,
    sprintTitle,
    sprintGoal,
    isSprint,
    mode,
    setMode,
    showSidebar,
    setShowSidebar,
    dailyTimer,
    isTimerRunning,
    startTimer,
  } = useMeetingStore();

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <header className="h-16 px-4 md:px-6 flex items-center justify-between shrink-0 bg-[#0f1114]/80 backdrop-blur-md z-20 border-b border-white/5">
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <h1 className="font-bold text-sm md:text-base">{meetingTitle}</h1> {/* Display ceremony title */}
          {(sprintTitle || sprintGoal) && (
            <div className="flex items-center gap-2 text-xs text-gray-400">
                {sprintTitle && <span className="font-medium">{sprintTitle}</span>} {/* Display sprint title if available */}
                {sprintGoal && (
                    <span className="flex items-center gap-1.5" title="Meta da Sprint">
                        <Target size={10} className="text-blue-400"/>
                        {sprintGoal}
                    </span>
                )}
            </div>
          )}
        </div>
      </div>

      {dailyTimer > 0 && (
        <div className="flex items-center gap-2">
          <Timer size={16} />
          <span className="text-lg font-bold">{formatTime(dailyTimer)}</span>
          {!isTimerRunning && (
            <Button onClick={() => startTimer(dailyTimer)} size="sm" variant="secondary">Iniciar Timer</Button>
          )}
        </div>
      )}

      <div className="hidden md:flex gap-1 bg-gray-900/90 p-1 rounded-full border border-white/10 shadow-xl">
        {[{ id: 'meet', label: 'Foco' }, { id: 'daily', label: 'Daily' }, { id: 'planning', label: 'Poker' }].map((m) => (
          <button
            key={m.id}
            onClick={() => { setMode(m.id); setShowSidebar(true); }}
            className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${mode === m.id ? 'text-white bg-gray-700' : 'text-gray-400 hover:text-white'}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <Button
        variant={showSidebar ? 'controlActive' : 'secondary'}
        onClick={() => setShowSidebar(!showSidebar)}
        className="!w-10 !h-10 !p-0 md:hidden"
      >
        <List size={18} />
      </Button>
    </header>
  );
};

export default Header;
