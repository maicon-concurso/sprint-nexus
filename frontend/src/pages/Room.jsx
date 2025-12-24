import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom'; // Import useLocation
import useMeetingStore from '../store/meetingStore.jsx';
import Header from '../components/Room/Header';
import VideoGrid from '../components/Room/VideoGrid';
import Sidebar from '../components/Room/Sidebar';
import Controls from '../components/Room/Controls';
import { Loader2 } from 'lucide-react';

const Confetti = ({ active }) => {
  if (!active) return null;
  return <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">{[...Array(30)].map((_,i)=><div key={i} className="absolute w-2 h-2 rounded-full animate-confetti" style={{left:`${Math.random()*100}%`,top:'-10px',backgroundColor:['#FFD700','#FF69B4','#00CED1'][Math.floor(Math.random()*3)],animationDuration:`${2+Math.random()*3}s`}}/>)}</div>;
};

export default function Room() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation(); // Get location object to read query params
  const queryParams = new URLSearchParams(location.search);
  const viewOnly = queryParams.get('viewOnly') === 'true'; // Check if viewOnly mode is active

  const {
    initializeSocket,
    disconnect,
    celebration,
    shouldRedirectToLobby,
    setShouldRedirectToLobby,
    users,
    setUsers, // Need setUsers to populate historical data
    setSprintContext, // Need to set sprint context for header
    sprintIdForRedirect,
    clearSprintRedirect
  } = useMeetingStore();
  
  const [isConnecting, setIsConnecting] = useState(true);

  useEffect(() => {
    if (viewOnly) {
      // In viewOnly mode, fetch details via HTTP instead of WebSocket
      const fetchHistoricalDetails = async () => {
        try {
          const response = await fetch(`http://localhost:3002/api/rooms/${roomId}/details`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
          });
          if (!response.ok) {
            throw new Error('Failed to fetch historical room details.');
          }
          const data = await response.json();
          // Update store with historical details (meetingTitle, sprint info etc.)
          // Note: users list will likely be empty or need a separate historical endpoint
          setSprintContext({ title: data.data.SPRINT_TITLE, goal: data.data.SPRINT_GOAL });
          // set meetingTitle if available in data.data
          // For users in historical view, we might need a separate endpoint. For now, empty.
          setUsers([], false); 
        } catch (error) {
          console.error('[Room.jsx] Error fetching historical details:', error);
          navigate('/lobby'); // Redirect on error
        } finally {
          setIsConnecting(false);
        }
      };
      fetchHistoricalDetails();
    } else {
      // Normal live connection mode
      initializeSocket(roomId);

      const timer = setTimeout(() => {
        if (users.length === 0) {
          setIsConnecting(false);
        }
      }, 5000); 

      return () => {
        clearTimeout(timer);
        disconnect();
      };
    }
  }, [roomId, viewOnly, initializeSocket, disconnect, navigate, setUsers, setSprintContext]); // Added viewOnly to deps

  useEffect(() => {
    if (!viewOnly && users.length > 0) { // Only set connecting to false if not viewOnly and users populate
      setIsConnecting(false);
    }
  }, [users, viewOnly]);


  // Effect to handle redirection based on store state
  useEffect(() => {
    if (shouldRedirectToLobby) {
      navigate('/lobby');
      setShouldRedirectToLobby(false); // Reset the state
    }
  }, [shouldRedirectToLobby, navigate, setShouldRedirectToLobby]);

  // Effect to handle redirection after meeting ends
  useEffect(() => {
    if (sprintIdForRedirect) {
      navigate(`/sprint/${sprintIdForRedirect}/ceremonies`);
      clearSprintRedirect(); // Reset the state
    }
  }, [sprintIdForRedirect, navigate, clearSprintRedirect]);

  // Render a loading state while connecting
  if (isConnecting) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-dark text-brand-secondary">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-2">{viewOnly ? 'Carregando detalhes da cerimônia...' : 'Conectando à sala...'}</span>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0f1114] text-white flex flex-col overflow-hidden font-sans relative">
      <Confetti active={celebration} />
      <Header />
      <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 flex overflow-hidden relative flex-col md:flex-row">
                <VideoGrid />
                <Sidebar viewOnly={viewOnly} /> {/* Pass viewOnly prop */}
                <Controls viewOnly={viewOnly} /> {/* Pass viewOnly prop */}
              </div>      </div>
    </div>
  );
}