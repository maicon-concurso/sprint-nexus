import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User, Shield, Briefcase, Image } from 'lucide-react';
import Button from '../components/UI/Button';
import useMeetingStore from '../store/meetingStore.jsx';

// Helper function for color generation (similar to VideoCard)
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

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [avatar, setAvatar] = useState('');
  const [error, setError] = useState('');
  const [isRegisteringAdmin, setIsRegisteringAdmin] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const { setToken } = useMeetingStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    let url;
    let body;

    // Generate initials and color if name is provided and no avatar
    const initials = name
      ? name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()
      : '';
    const color = name ? `#${generateColor(name)}` : '#000000';

    if (isLogin) {
      url = '/api/auth/login';
      body = { email, password };
    } else if (isRegisteringAdmin) {
      url = '/api/auth/register-admin';
      body = { name, email, password, jobRole, avatar, initials, color, adminKey };
    } else {
      url = '/api/auth/register';
      body = { name, email, password, jobRole, avatar, initials, color };
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Algo deu errado.');
      }

      setToken(data.token);
      navigate('/lobby');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#121417] text-white flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">SprintNexus</h1>
          <p className="text-gray-400">{isLogin ? 'Bem-vindo de volta!' : 'Crie sua conta'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-800/30 p-8 rounded-2xl border border-white/5">
          {!isLogin && (
            <>
              <div className="relative">
                <User className="absolute top-3 left-3 text-gray-500" size={20} />
                <input
                  type="text"
                  placeholder="Nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                  required
                />
              </div>
              <div className="relative">
                <Briefcase className="absolute top-3 left-3 text-gray-500" size={20} />
                <input
                  type="text"
                  placeholder="Cargo (ex: Frontend, Product Owner)"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
              <div className="relative">
                <Image className="absolute top-3 left-3 text-gray-500" size={20} />
                <input
                  type="url"
                  placeholder="URL do Avatar (opcional)"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
            </>
          )}
          <div className="relative">
            <Mail className="absolute top-3 left-3 text-gray-500" size={20} />
            <input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500 text-sm"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute top-3 left-3 text-gray-500" size={20} />
            <input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500 text-sm"
              required
            />
          </div>

          {!isLogin && (
            <>
              <div className="flex items-center">
                <input
                  id="admin-checkbox"
                  type="checkbox"
                  checked={isRegisteringAdmin}
                  onChange={() => setIsRegisteringAdmin(!isRegisteringAdmin)}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-600"
                />
                <label htmlFor="admin-checkbox" className="ml-2 text-sm font-medium text-gray-300">
                  Registrar como Admin
                </label>
              </div>

              {isRegisteringAdmin && (
                <div className="relative">
                  <Shield className="absolute top-3 left-3 text-gray-500" size={20} />
                  <input
                    type="password"
                    placeholder="Chave de Admin"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                    required
                  />
                </div>
              )}
            </>
          )}

          {error && <p className="text-red-500 text-xs text-center">{error}</p>}

          <Button type="submit" className="w-full py-3 text-sm">
            {isLogin ? 'Entrar' : 'Registrar'}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-400">
          {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
          <button onClick={() => setIsLogin(!isLogin)} className="font-medium text-blue-500 hover:underline ml-1">
            {isLogin ? 'Registre-se' : 'Faça login'}
          </button>
        </p>
      </div>
    </div>
  );
}
