import React from 'react';
import {
  ShieldAlert,
  GraduationCap,
  Users,
  Settings,
  MapPin,
  Flame,
  Award,
  Radio,
  Clock,
  Sparkles,
  ExternalLink,
  Volume2,
  VolumeX,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { UserRole, EmergencyEvent } from '../types';

interface NavbarProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  activeEmergency: EmergencyEvent;
  onOpenAcademicModal: () => void;
  activeViewMode: 'dashboard' | 'map_only';
  onToggleViewMode: (mode: 'dashboard' | 'map_only') => void;
  totalPresentStudents: number;
  onTriggerSeismicAlert: () => void;
  onResetEmergency: () => void;
  isSoundPlaying: boolean;
  onToggleSound: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onChangeRole,
  activeEmergency,
  onOpenAcademicModal,
  activeViewMode,
  onToggleViewMode,
  totalPresentStudents,
  onTriggerSeismicAlert,
  onResetEmergency,
  isSoundPlaying,
  onToggleSound,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      
      {/* Emergency flashing banner if active */}
      {activeEmergency.activo && (
        <div className="bg-red-600 text-white text-xs font-black uppercase tracking-wider py-1.5 px-4 text-center flex flex-wrap items-center justify-center gap-3 animate-pulse">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 animate-bounce" />
            <span>ALERTA ACTIVA: {activeEmergency.titulo} · EVACUACIÓN EN CURSO</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSound}
              className="bg-black/30 hover:bg-black/50 text-white px-2.5 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 border border-white/20 transition-all"
            >
              {isSoundPlaying ? <Volume2 className="w-3.5 h-3.5 text-amber-300 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isSoundPlaying ? 'Silenciar Sirena' : 'Activar Sonido'}</span>
            </button>

            <button
              onClick={onResetEmergency}
              className="bg-white text-red-700 hover:bg-red-50 px-2.5 py-0.5 rounded text-[11px] font-bold transition-all"
            >
              Finalizar Alerta
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-md border border-blue-400/30">
              <span className="font-extrabold text-xl tracking-tighter">★</span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-base sm:text-lg text-white tracking-tight leading-tight">
                  Unilasallista
                </span>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 font-semibold px-2 py-0.5 rounded border border-blue-400/30 hidden sm:inline-block">
                  Vigilada Mineducación
                </span>
              </div>
              <p className="text-[11px] text-slate-300 tracking-normal hidden sm:block">
                Control de Asistencia & Gestión de Riesgos en Tiempo Real
              </p>
            </div>
          </div>

          {/* Role Switcher Nav */}
          <div className="flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700">
            <button
              id="role-profesor-btn"
              onClick={() => onChangeRole('profesor')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentRole === 'profesor'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Docente</span>
            </button>

            <button
              id="role-visor-btn"
              onClick={() => onChangeRole('visor_emergencia')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 relative ${
                currentRole === 'visor_emergencia'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Visor de Emergencia</span>
              {activeEmergency.activo && (
                <span className="w-2 h-2 rounded-full bg-red-400 animate-ping absolute top-1 right-1"></span>
              )}
            </button>

            <button
              id="role-admin-btn"
              onClick={() => onChangeRole('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentRole === 'admin'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          </div>

          {/* Right Action: Seismic Alert Button + Live Count & Academic Modal Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* SEISMIC ALERT BUTTON WITH SOUND */}
            {!activeEmergency.activo ? (
              <button
                id="navbar-seismic-alert-btn"
                onClick={onTriggerSeismicAlert}
                title="Activar Sirena de Alerta Sísmica con Sonido"
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs px-3.5 py-2 rounded-xl shadow-lg shadow-red-950/50 transition-all border border-red-400/50 hover:scale-105 active:scale-95 animate-pulse"
              >
                <Activity className="w-4 h-4 text-white" />
                <span className="hidden sm:inline">🚨 Alerta Sísmica</span>
                <span className="sm:hidden">🚨 Sismo</span>
                <Volume2 className="w-3.5 h-3.5 text-amber-200" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  id="navbar-toggle-sound-btn"
                  onClick={onToggleSound}
                  title={isSoundPlaying ? 'Silenciar Sirena' : 'Reanudar Sonido de Sirena'}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition-all ${
                    isSoundPlaying
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {isSoundPlaying ? (
                    <>
                      <Volume2 className="w-4 h-4 text-amber-400 animate-bounce" />
                      <span className="hidden md:inline">Sonando</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-4 h-4 text-slate-400" />
                      <span className="hidden md:inline">Silenciado</span>
                    </>
                  )}
                </button>

                <button
                  id="navbar-stop-alert-btn"
                  onClick={onResetEmergency}
                  title="Detener Emergencia"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition-all shadow-sm"
                >
                  <span className="hidden sm:inline">Detener</span>
                  <span className="sm:hidden">Fin</span>
                </button>
              </div>
            )}

            {/* Live Count Pill */}
            <div className="hidden xl:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-slate-300">En Campus:</span>
              <strong className="text-white font-mono">{totalPresentStudents}</strong>
            </div>

            {/* Student card trigger */}
            <button
              id="open-submission-modal-btn"
              onClick={onOpenAcademicModal}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-md border border-blue-400/30"
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span className="hidden md:inline">Actividad · v0</span>
              <span className="md:hidden">Entrega</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
