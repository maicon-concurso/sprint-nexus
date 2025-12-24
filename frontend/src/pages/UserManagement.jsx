import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Shield, ArrowLeft, Trash, UserCheck, Loader2 } from 'lucide-react';
import useMeetingStore from '../store/meetingStore';
import Button from '../components/UI/Button';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token, userRole, userId } = useMeetingStore();
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro ao buscar usuários');
      }
      const data = await response.json();
      setUsers(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && userRole === 'admin') {
      fetchUsers();
    } else {
      setLoading(false);
      setError("Você não tem permissão para acessar esta página.");
    }
  }, [token, userRole]);

  const handleChangeRole = async (userId, currentRole) => {
    setActionLoading(true);
    setActionError(null);
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const response = await fetch(`/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro desconhecido ao mudar função');
      }
      fetchUsers(); // Refresh the list
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Tem certeza que deseja deletar este usuário? Esta ação é irreversível.')) {
      return;
    }
    setActionLoading(true);
    setActionError(null);
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro desconhecido ao deletar usuário');
      }
      fetchUsers(); // Refresh the list
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center p-8 bg-[#121417] text-white min-h-screen">Carregando usuários...</div>;
  }

  if (error) {
    return <div className="text-center p-8 bg-[#121417] text-white min-h-screen">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-[#121417] text-white p-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Gerenciamento de Usuários</h1>

        <div className="bg-gray-800/30 p-6 rounded-2xl border border-white/5 space-y-4">
          {actionError && <p className="text-red-500 text-sm mb-4">{actionError}</p>}
          {users.length === 0 ? (
            <div className="text-center text-gray-400">Nenhum usuário encontrado.</div>
          ) : (
            users.map((u) => (
              <div key={u.ID} className="flex items-center justify-between p-4 bg-gray-900 rounded-xl border border-white/5">
                <div className="flex items-center gap-4">
                  <img src={u.AVATAR || `https://i.pravatar.cc/150?u=${u.ID}`} alt="Avatar" className="w-10 h-10 rounded-full" />
                  <div>
                    <p className="font-bold">{u.NAME}</p>
                    <p className="text-sm text-gray-400">{u.EMAIL}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    u.ROLE === 'admin' ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {u.ROLE.toUpperCase()}
                  </span>
                  {userRole === 'admin' && u.ID !== userId && ( // Admin can't change their own role or delete themselves
                    <>
                      <Button 
                        onClick={() => handleChangeRole(u.ID, u.ROLE)} 
                        variant="ghost" 
                        size="icon" 
                        className="text-gray-400 hover:text-blue-500"
                        disabled={actionLoading}
                        title={u.ROLE === 'admin' ? 'Tornar Usuário' : 'Tornar Admin'}
                      >
                        {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <UserCheck size={16} />}
                      </Button>
                      <Button 
                        onClick={() => handleDeleteUser(u.ID)} 
                        variant="ghost" 
                        size="icon" 
                        className="text-gray-400 hover:text-red-500"
                        disabled={actionLoading}
                        title="Deletar Usuário"
                      >
                        {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <Trash size={16} />}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
