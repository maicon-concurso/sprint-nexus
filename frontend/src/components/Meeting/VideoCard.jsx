import React from 'react';
import { MicOff, MonitorUp, Volume2, Check } from 'lucide-react';

const generateColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00FFFFFF)
    .toString(16)
    .toUpperCase();
  return "00000".substring(0, 6 - c.length) + c;
};

const VideoCard = ({ user, isLocal = false, camOn, micOn, isScreenSharing, cameraFacing, isRecording, recordTime, activeSpeaker, userReactions = {}, vote = null }) => {
    const isActive = activeSpeaker === (isLocal ? 'me' : user.ID);
    const reaction = userReactions[isLocal ? 'me' : user.ID];
    const userInitial = user.NAME ? user.NAME.charAt(0).toUpperCase() : '';
    const userColor = user.NAME ? `#${generateColor(user.NAME)}` : '#000000';
    const avatarUrl = user.AVATAR || `https://i.pravatar.cc/300?u=${user.ID}`;

    return (
      <div className={`relative rounded-2xl overflow-hidden bg-gray-800 transition-all duration-300 group border ${isActive ? 'border-blue-500 ring-2 ring-blue-500 shadow-lg' : 'border-white/10 hover:border-white/30'} aspect-video`}>
        <div className="absolute inset-0 bg-gray-700">
          {(camOn) ? (
             isLocal && isScreenSharing ? <div className="w-full h-full bg-gray-900 flex flex-col items-center justify-center"><MonitorUp size={48} className="text-blue-500 animate-pulse mb-2"/><span className="text-xs text-gray-400 font-mono">Compartilhando Tela...</span></div> : 
             <div className="relative w-full h-full">
                {isLocal && cameraFacing === 'environment' ? <div className="w-full h-full bg-zinc-800 flex items-center justify-center relative"><div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80')] bg-cover bg-center opacity-60"></div><div className="absolute top-4 left-4 bg-black/50 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm">Câmera Traseira (Simulada)</div></div> : <img src={isLocal ? "https://i.pravatar.cc/300?u=me" : avatarUrl} className={`w-full h-full object-cover transition-transform duration-700 ${isLocal && cameraFacing === 'user' ? 'transform scale-x-[-1]' : ''} ${isActive ? 'scale-110' : 'group-hover:scale-105'}`} alt="video" />}
             </div>
          ) : <div className="w-full h-full flex items-center justify-center bg-gray-900"><div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white`} style={{backgroundColor: userColor}}>{isLocal ? "EU" : userInitial}</div></div>}
        </div>
        
        {/* VOTE OVERLAY */}
        {vote && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-10">
            {vote === 'Votou' ? (
              <div className="w-16 h-24 bg-gray-700/80 border-2 border-blue-500 rounded-lg shadow-2xl flex items-center justify-center">
                <Check size={32} className="text-blue-400" />
              </div>
            ) : (
              <div className="text-6xl font-bold text-white drop-shadow-2xl">{vote}</div>
            )}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 pointer-events-none"></div>
        {isLocal && isRecording && <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-600/90 text-white px-1.5 py-0.5 rounded text-[10px] font-mono animate-pulse"><div className="w-1.5 h-1.5 bg-white rounded-full"></div>REC {recordTime}</div>}
        <div className="absolute top-3 left-3 flex gap-2">{isActive && <div className="bg-blue-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider flex items-center gap-1 animate-pulse"><Volume2 size={10} /> Falando</div>}</div>
        <div className="absolute bottom-2 left-2 flex items-center gap-2 max-w-[90%]"><div className="bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-2 text-xs font-medium text-white border border-white/10"><span className="truncate">{isLocal ? `Você` : user.NAME}</span>{!micOn && <MicOff size={10} className="text-red-400"/>}</div></div>
        {reaction && <div className="absolute inset-0 flex items-center justify-center z-50 animate-float-up pointer-events-none"><div className="text-6xl filter drop-shadow-lg">{reaction.emoji}</div></div>}
      </div>
    );
  };

  export default VideoCard;
