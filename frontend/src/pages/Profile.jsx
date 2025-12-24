import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Shield, ArrowLeft, Users, Edit, Save, X } from 'lucide-react';
import useMeetingStore from '../store/meetingStore';
import Button from '../components/UI/Button'; // Assuming you have a Button component

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token, userRole } = useMeetingStore();

  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState(null);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/users/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('Erro ao buscar dados do usuário');
      }
      const data = await response.json();
      setUser(data.data);
      setNewName(data.data.NAME);
      setNewAvatar(data.data.AVATAR || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUserProfile();
    } else {
      setLoading(false);
      setError("Você não está logado.");
    }
  }, [token]);

  const handleUpdateProfile = async () => {
    setIsSaving(true);
    setEditError(null);
    try {
      const response = await fetch('/api/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: newName, avatar: newAvatar }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro desconhecido ao atualizar perfil');
      }

      await fetchUserProfile(); // Re-fetch user data to update UI
      setIsEditing(false);
    } catch (err) {
      setEditError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center p-8 bg-[#121417] text-white min-h-screen">Carregando perfil...</div>;
  }

  if (error) {
    return <div className="text-center p-8 bg-[#121417] text-white min-h-screen">{error}</div>;
  }

  const avatarUrl = user.AVATAR || `https://i.pravatar.cc/300?u=${user.ID}`;

  return (
    <div className="min-h-screen bg-[#121417] text-white p-8 font-sans">
      <div className="max-w-md mx-auto">
        <div className="bg-gray-800/30 p-8 rounded-2xl border border-white/5 space-y-6 text-center">
          <div className="relative inline-block">
            <img src={newAvatar || avatarUrl} alt="Avatar" className="w-32 h-32 rounded-full mx-auto border-4 border-gray-700" />
            {isEditing && (
                <div className="absolute -bottom-2 -right-2 bg-blue-600 rounded-full p-2 border-2 border-gray-800 cursor-pointer">
                    <Edit size={16} className="text-white" />
                </div>
            )}
          </div>
          {!isEditing ? (
            <>
              <div>
                <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
                  {user.NAME}
                  {user.ROLE === 'admin' && <Shield size={24} className="text-blue-500" title="Administrador" />}
                </h1>
                <p className="text-gray-400 flex items-center justify-center gap-2 mt-2">
                  <Mail size={16} />
                  {user.EMAIL}
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-gray-700 flex justify-center gap-4">
                <Button onClick={() => setIsEditing(true)} variant="primary" className="flex items-center gap-2">
                    <Edit size={16} /> Editar Perfil
                </Button>
                {userRole === 'admin' && (
                  <Link to="/users" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors font-medium">
                    <Users size={20} />
                    Gerenciar Usuários
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4 text-left">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Nome</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">URL do Avatar</label>
                  <input
                    type="text"
                    value={newAvatar}
                    onChange={(e) => setNewAvatar(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {editError && <p className="text-red-500 text-xs mt-1">{editError}</p>}
              </div>
              <div className="mt-8 pt-6 border-t border-gray-700 flex justify-center gap-4">
                <Button onClick={() => setIsEditing(false)} variant="secondary" className="flex items-center gap-2">
                    <X size={16} /> Cancelar
                </Button>
                <Button onClick={handleUpdateProfile} disabled={isSaving} variant="primary" className="flex items-center gap-2">
                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Salvar
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
