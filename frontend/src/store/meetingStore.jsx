import { create } from 'zustand';
import { io } from 'socket.io-client';
import { playSynthSound } from '../utils/soundEngine';
import { jwtDecode } from 'jwt-decode';
import toast from 'react-hot-toast';

const getTokenPayload = (token) => {
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    return decoded;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
};

  const useMeetingStore = create((set, get) => ({
  // State
  socket: null,
  token: localStorage.getItem('token') || null,
  userRole: getTokenPayload(localStorage.getItem('token'))?.role || null,
  userId: getTokenPayload(localStorage.getItem('token'))?.userId || null,
  micOn: true,
  camOn: true,
  meetingTitle: '',
  isSprint: false,
  sprintId: null,
  sprintTitle: null,
  sprintGoal: null,
  roomId: null,
  showSidebar: false,
  sidebarTab: 'tools',
  mode: 'meet',
  isRecording: false,
  recordTime: 0,
  isScreenSharing: false,
  cameraFacing: 'user',
  userReactions: {},
  activeSpeaker: null,
  completedSpeakers: [],
  dailyTimer: 120,
  isTimerRunning: false,
  gitlabConnected: false,
  activeIssue: null,
  selectedCard: null,
  revealed: false,
  votes: {},
  celebration: false,
  parkingLotItems: [],
  parkingInput: '',
  users: [],
  loadingUsers: true,
  isAuthLoading: true,
  shouldRedirectToLobby: false,
  sprintIdForRedirect: null,

  // Actions
  setAuthLoading: (isLoading) => set({ isAuthLoading: isLoading }),
  setSprintContext: (context) => set({ sprintTitle: context.title, sprintGoal: context.goal }),
  clearSprintRedirect: () => set({ sprintIdForRedirect: null }),
  setToken: (token) => {
    localStorage.setItem('token', token);
    const payload = getTokenPayload(token);
    set({
      token,
      userRole: payload?.role || null,
      userId: payload?.userId || null,
    });
  },

  logout: () => {
    localStorage.removeItem('token');
    const { disconnect } = get();
    if (disconnect) {
      disconnect(); 
    }
    set({
      token: null,
      userRole: null,
      userId: null,
      users: [], 
      meetingTitle: '',
      isSprint: false,
      sprintId: null,
      sprintTitle: null,
      sprintGoal: null,
      roomId: null,
      activeSpeaker: null,
      completedSpeakers: [],
      dailyTimer: 120,
      isTimerRunning: false,
      gitlabConnected: false,
      activeIssue: null,
      selectedCard: null,
      revealed: false,
      votes: {},
      celebration: false,
      parkingLotItems: [],
      parkingInput: '',
      loadingUsers: true,
      shouldRedirectToLobby: false,
      sprintIdForRedirect: null,
    });
    toast.success('Desconectado com sucesso!');
  },

  initializeSocket: (roomId) => {
    const { token, socket: existingSocket } = get();
    if (existingSocket) {
      existingSocket.disconnect();
    }

    const socket = io('http://localhost:3002', {
      query: {
        token,
        roomId,
      },
      reconnection: true,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log(`[Socket] Connected with ID: ${socket.id}`);
      set({ roomId, socket });
      toast.success('Conectado à sala!');
    });

    socket.on('disconnect', (reason) => {
      console.log(`[Socket] Disconnected: ${reason}`);
      toast.error('Desconectado da sala.');
      set({ socket: null, roomId: null, users: [], activeSpeaker: null, completedSpeakers: [] });
    });

    socket.on('connect_error', (error) => {
      console.error('[Socket] Connection Error:', error.message);
      toast.error(`Erro de conexão: ${error.message}`);
      // Handle specific auth error
      if (error.message.includes('Authentication error')) {
        set({ shouldRedirectToLobby: true });
      }
    });

    socket.on('room_details', (details) => {
        set({
            meetingTitle: details.meetingTitle,
            isSprint: details.isSprint,
            sprintId: details.sprintId,
            sprintTitle: details.sprintTitle,
            sprintGoal: details.sprintGoal,
        });
    });

    socket.on('users_in_room', (users) => {
      set({ users, loadingUsers: false });
    });

    socket.on('user_joined', (user) => {
      set((state) => ({ users: [...state.users, user] }));
      toast(`${user.name} entrou na sala.`);
    });

    socket.on('user_left', ({ socketId, name }) => {
      set((state) => ({ users: state.users.filter((u) => u.socketId !== socketId) }));
      toast(`${name} saiu da sala.`);
    });

    socket.on('user_updated', (updatedUser) => {
        set(state => ({
            users: state.users.map(u => u.id === updatedUser.id ? updatedUser : u)
        }));
    });

    socket.on('daily_state_update', (state) => {
        set({
            activeSpeaker: state.activeSpeaker, // This should be the Oracle DB user ID
            completedSpeakers: state.completed,
        });
        playSynthSound(); // Play sound when daily speaker changes
    });

    // Remove active_speaker_update as daily_state_update is the source of truth for Daily Scrum speaker
    /* socket.on('active_speaker_update', ({ socketId }) => {
        playSynthSound();
        set({ activeSpeaker: socketId });
    }); */

    socket.on('speaker_completed', ({ socketId }) => {
        set(state => {
            if (state.completedSpeakers.includes(socketId)) {
                return { completedSpeakers: state.completedSpeakers.filter(id => id !== socketId) };
            } else {
                return { completedSpeakers: [...state.completedSpeakers, socketId] };
            }
        });
    });

    socket.on('timer_update', ({ timeLeft, isRunning }) => {
        set({ dailyTimer: timeLeft, isTimerRunning: isRunning });
    });

    socket.on('gitlab_connection_status', ({ connected, has_issues }) => {
        set({ gitlabConnected: connected });
        if (connected) {
            toast.success("GitLab conectado!");
        } else if(has_issues) {
            toast.error("Erro ao conectar com o GitLab.");
        }
    });

    socket.on('gitlab_issue_update', (issue) => {
        set({ activeIssue: issue });
    });

    socket.on('planning_update', ({ votes, revealed }) => {
        set({ votes, revealed });
    });
    
    socket.on('planning_revealed', (finalVotes) => {
        set({ votes: finalVotes, revealed: true });
    });

    socket.on('planning_reset', () => {
        set({ votes: {}, revealed: false, selectedCard: null });
        toast.success("Votação da Planning Poker resetada!");
    });
    
    socket.on('celebration_trigger', () => {
        set({ celebration: true });
        setTimeout(() => set({ celebration: false }), 5000); 
    });

    socket.on('parking_lot_update', (items) => {
        set({ parkingLotItems: items });
    });

    socket.on('meeting_ended', () => {
      console.log('[Socket] Received meeting_ended event.');
      toast.success('Reunião encerrada. Você será redirecionado.');
      const sprintId = get().sprintId;
      console.log(`[Socket] Sprint ID for redirect: ${sprintId}`);
      set({ sprintIdForRedirect: sprintId });
    });

    set({ socket });
  },

  disconnect: (options = {}) => {
    const { redirect = false } = options;
    toast('Desconectando da sala...');
    const { socket } = get();
    if (socket) {
      socket.disconnect();
    }
    set({
      socket: null,
      roomId: null,
      users: [],
      meetingTitle: '',
      activeSpeaker: null,
      completedSpeakers: [],
      shouldRedirectToLobby: redirect,
    });
  },
  nextSpeaker: () => {
    get().socket?.emit('next_speaker');
  },

  setUsers: (users, loading) => set({ users, loadingUsers: loading }),
  resetVotes: () => {
    get().socket?.emit('reset_votes');
    set({ selectedCard: null, revealed: false });
  },

  setShouldRedirectToLobby: (shouldRedirect) => {
    set({ shouldRedirectToLobby: shouldRedirect });
  },

  startTimer: (duration) => {
    const { socket } = get();
    if (socket) {
      socket.emit('start_timer', { duration });
      set({ isTimerRunning: true });
    }
  },

  setMicOn: (on) => set({ micOn: on }),
  setCamOn: (on) => set({ camOn: on }),
  setMode: (newMode) => set({ mode: newMode }),
  setShowSidebar: (show) => set({ showSidebar: show }),
  toggleScreenSharing: () => set((state) => ({ isScreenSharing: !state.isScreenSharing })),


}));

export default useMeetingStore;