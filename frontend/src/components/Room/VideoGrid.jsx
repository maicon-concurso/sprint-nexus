import React, { useEffect } from 'react';
import useMeetingStore from '../../store/meetingStore.jsx';
import VideoCard from '../Meeting/VideoCard';

const VideoGrid = () => {
  const {
    users,
    loadingUsers,
    micOn,
    camOn,
    isScreenSharing,
    cameraFacing,
    isRecording,
    recordTime,
    activeSpeaker,
    userReactions,
    showSidebar,
    votes,
    revealed,
    userId,
  } = useMeetingStore();

  const formatRecordTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className={`flex-1 p-2 md:p-4 transition-all duration-500 flex flex-col order-2 md:order-1 ${showSidebar ? 'hidden md:flex' : 'flex'}`}>
      <div className={`grid gap-2 md:gap-4 w-full h-full content-center ${showSidebar ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-2 md:grid-cols-3'}`}>
        <VideoCard
          isLocal={true}
          user={{ ID: userId, NAME: 'Você' }}
          camOn={camOn}
          micOn={micOn}
          isScreenSharing={isScreenSharing}
          cameraFacing={cameraFacing}
          isRecording={isRecording}
          recordTime={formatRecordTime(recordTime)}
          activeSpeaker={activeSpeaker}
          userReactions={userReactions}
          vote={revealed ? votes[userId] : (votes[userId] ? 'Votou' : null)}
        />
        {loadingUsers ? (
          <div className="flex items-center justify-center h-full text-gray-500 col-span-full">
            Carregando equipe...
          </div>
        ) : (
          users.filter(u => u.ID !== userId).map((u) => (
            <VideoCard
              key={u.ID}
              user={u}
              camOn={u.CAM_ON === 1}
              micOn={u.MIC_ON === 1}
              isScreenSharing={false}
              cameraFacing={'user'}
              isRecording={false}
              recordTime={''}
              activeSpeaker={activeSpeaker}
              userReactions={userReactions}
              vote={revealed ? votes[u.ID] : (votes[u.ID] ? 'Votou' : null)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default VideoGrid;

