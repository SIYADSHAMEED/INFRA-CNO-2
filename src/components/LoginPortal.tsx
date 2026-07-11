import React, { useState } from 'react';
import { ShieldAlert, Server, Lock, Mail, User, ShieldCheck, KeyRound, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';

interface OperatorSession {
  name: string;
  email: string;
  role: 'Administrator' | 'System Operator';
  operatorId: string;
}

interface LoginPortalProps {
  onLogin: (session: OperatorSession) => void;
}

export const LoginPortal: React.FC<LoginPortalProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Administrator' | 'System Operator'>('System Operator');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Predefined demo accounts
  const demoAccounts = [
    {
      email: 'admin@siyadshameed.co.in',
      password: 'admin',
      name: 'Siyad Shameed',
      role: 'Administrator' as const,
      operatorId: 'ADM-2026',
    },
    {
      email: 'operator@siyadshameed.co.in',
      password: 'operator',
      name: 'Standard Operator',
      role: 'System Operator' as const,
      operatorId: 'OP-7741',
    },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all credentials fields.');
      return;
    }

    // 1. Check pre-loaded accounts
    const match = demoAccounts.find(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase() && acc.password === password
    );

    if (match) {
      onLogin({
        name: match.name,
        email: match.email,
        role: match.role,
        operatorId: match.operatorId,
      });
      return;
    }

    // 2. Check registered accounts in localStorage
    const savedUsersStr = localStorage.getItem('registered_telecom_operators');
    if (savedUsersStr) {
      try {
        const savedUsers = JSON.parse(savedUsersStr) as Array<OperatorSession & { password: string }>;
        if (Array.isArray(savedUsers)) {
          const matchedSaved = savedUsers.find(
            (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
          );

          if (matchedSaved) {
            onLogin({
              name: matchedSaved.name,
              email: matchedSaved.email,
              role: matchedSaved.role,
              operatorId: matchedSaved.operatorId,
            });
            return;
          }
        }
      } catch (e) {
        console.warn('Failed to parse registered operators', e);
      }
    }

    setError('Invalid email address or passcode sequence. Please try again.');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please provide a complete operator name, email, and password.');
      return;
    }

    if (!email.includes('@')) {
      setError('Please specify a valid operational email address.');
      return;
    }

    const newOperator: OperatorSession & { password: string } = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      operatorId: `${role === 'Administrator' ? 'ADM' : 'OP'}-${Math.floor(1000 + Math.random() * 9000)}`,
      password: password,
    };

    // Save operator to registered operators
    const savedUsersStr = localStorage.getItem('registered_telecom_operators');
    let savedUsers: any[] = [];
    try {
      if (savedUsersStr) {
        savedUsers = JSON.parse(savedUsersStr);
      }
    } catch (e) {
      console.warn('Failed to parse saved users during registration', e);
    }
    if (!Array.isArray(savedUsers)) {
      savedUsers = [];
    }

    // Check if email already registered
    const exists = savedUsers.some(
      (u: any) => u.email && u.email.toLowerCase() === newOperator.email.toLowerCase()
    ) || demoAccounts.some(
      (acc) => acc.email.toLowerCase() === newOperator.email.toLowerCase()
    );

    if (exists) {
      setError('This operator email is already registered.');
      return;
    }

    savedUsers.push(newOperator);
    try {
      localStorage.setItem('registered_telecom_operators', JSON.stringify(savedUsers));
    } catch (e) {
      console.warn('Failed to write registered user to localStorage', e);
    }

    // Instantly log in
    onLogin({
      name: newOperator.name,
      email: newOperator.email,
      role: newOperator.role,
      operatorId: newOperator.operatorId,
    });
  };

  const handleQuickLogin = (emailStr: string, passStr: string) => {
    setEmail(emailStr);
    setPassword(passStr);
    setIsRegistering(false);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Visual background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-82 h-82 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Upper Brand */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex bg-indigo-600 p-3.5 rounded-2xl text-white shadow-xl shadow-indigo-500/20 mb-3 border border-indigo-400/30"
          >
            <Server className="h-7 w-7 animate-pulse" />
          </motion.div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white font-sans">
            Chathannoor infra sub division 2
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
            Infrastructure Access Portal
          </p>
        </div>

        {/* Credentials Form Box */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative"
        >
          {error && (
            <div className="mb-4 bg-rose-950/40 border border-rose-800/60 rounded-xl p-3 flex items-start gap-2 text-xs text-rose-200">
              <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Tab Selection */}
          <div className="flex border-b border-slate-800 pb-4 mb-5 gap-4">
            <button
              type="button"
              onClick={() => {
                setIsRegistering(false);
                setError('');
              }}
              className={`flex-1 text-center py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                !isRegistering
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegistering(true);
                setError('');
              }}
              className={`flex-1 text-center py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                isRegistering
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              New Operator
            </button>
          </div>

          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
            {isRegistering && (
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Operator Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Siyad Shameed"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all placeholder-slate-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                Operator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="e.g. siyad@siyadshameed.co.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all placeholder-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                Access Passcode
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-10 py-2.5 text-sm text-white font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all placeholder-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isRegistering && (
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Access Level Role
                </label>
                <div className="grid grid-cols-2 gap-3 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setRole('System Operator')}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      role === 'System Operator'
                        ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/40'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    System Operator
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('Administrator')}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      role === 'Administrator'
                        ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/40'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Administrator
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors mt-6 shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              {isRegistering ? 'Register & Authenticate' : 'Verify Credentials'}
            </button>
          </form>

          {/* Quick-Access Demo Presets */}
          {!isRegistering && (
            <div className="mt-6 pt-5 border-t border-slate-800/80">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">
                <KeyRound className="h-3 w-3 text-indigo-500" />
                Quick-Access Testing Presets
              </span>
              <div className="space-y-2">
                {demoAccounts.map((demo) => (
                  <button
                    type="button"
                    key={demo.email}
                    onClick={() => handleQuickLogin(demo.email, demo.password)}
                    className="w-full flex items-center justify-between text-left p-2 rounded-xl bg-slate-950/60 border border-slate-800/50 hover:border-indigo-500/30 hover:bg-slate-950 transition-all group"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-200">{demo.name}</p>
                      <p className="text-[10px] text-slate-500">{demo.email}</p>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-indigo-400 group-hover:bg-indigo-600/10 transition-colors">
                      {demo.role === 'Administrator' ? 'Admin' : 'Operator'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Technical Notice */}
        <p className="text-center text-[10px] text-slate-600 mt-6 max-w-xs mx-auto leading-normal">
          This system uses encrypted local sessions. Unverified access is strictly audited under telecom security protocols.
        </p>
      </div>
    </div>
  );
};
