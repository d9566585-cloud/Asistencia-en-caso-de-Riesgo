import React, { useState, useMemo, useEffect } from 'react';
import {
  UserRole,
  AcademicCourse,
  CampusZone,
  EmergencyEvent,
  SystemLog,
  Student,
  EvacuationStatus,
} from './types';
import { INITIAL_COURSES, INITIAL_ZONES } from './data/initialData';
import { Navbar } from './components/Navbar';
import { CampusMap } from './components/CampusMap';
import { ProfesorView } from './components/ProfesorView';
import { EmergencyVisorView } from './components/EmergencyVisorView';
import { AdminView } from './components/AdminView';
import { AcademicActivityModal } from './components/AcademicActivityModal';
import {
  startSeismicAlertSound,
  stopSeismicAlertSound,
  isSeismicAlertPlaying
} from './utils/audioAlert';
import {
  ExternalLink,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Building,
  GraduationCap,
  MapPin,
  Flame,
  Layers,
  HeartHandshake,
  Volume2,
  VolumeX,
  Activity,
  Radio,
  CheckCircle2
} from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('profesor');
  const [courses, setCourses] = useState<AcademicCourse[]>(INITIAL_COURSES);
  const [baseZones, setBaseZones] = useState<CampusZone[]>(INITIAL_ZONES);
  const [activeCourseId, setActiveCourseId] = useState<string>('curso_is2');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>('torre_b');
  const [isAcademicModalOpen, setIsAcademicModalOpen] = useState<boolean>(false);
  const [activeViewMode, setActiveViewMode] = useState<'dashboard' | 'map_only'>('dashboard');
  const [isSoundPlaying, setIsSoundPlaying] = useState<boolean>(false);

  const [activeEmergency, setActiveEmergency] = useState<EmergencyEvent>({
    activo: false,
    tipo: 'normal',
    titulo: 'Campus Operando en Condiciones Normales',
    descripcion: 'Sin eventualidades ni alertas activas.',
    horaInicio: '',
    nivelAlerta: 'baja',
    puntosEncuentroHabilitados: ['punto_encuentro_1', 'punto_encuentro_2'],
  });

  const [logs, setLogs] = useState<SystemLog[]>([
    {
      id: 'log-1',
      timestamp: '07:00 AM',
      usuario: 'Prof. Guillermo León',
      rol: 'profesor',
      accion: 'Inicio de Sesión',
      detalle: 'Apertura de clase Ingeniería de Software 2 en Torre B (Lab 302)',
      zona: 'Torre B',
    },
    {
      id: 'log-2',
      timestamp: '07:05 AM',
      usuario: 'Sistema Automático',
      rol: 'admin',
      accion: 'Carga de Censo',
      detalle: 'Verificación de conectividad con bases de datos Unilasallista',
    },
  ]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopSeismicAlertSound();
    };
  }, []);

  // Helper to add audit logs
  const addLog = (usuario: string, rol: UserRole, accion: string, detalle: string, zona?: string) => {
    const newLog: SystemLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      usuario,
      rol,
      accion,
      detalle,
      zona,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  // Dynamically calculate live student headcounts per zone from active courses
  const dynamicZones = useMemo(() => {
    return baseZones.map((zone) => {
      if (zone.tipo === 'punto_encuentro') {
        // In emergency, count how many students are marked 'evacuado'
        let evacuatedCount = 0;
        courses.forEach((c) => {
          c.estudiantes.forEach((s) => {
            if (s.estadoEvacuacion === 'evacuado') {
              evacuatedCount++;
            }
          });
        });
        return {
          ...zone,
          estudiantesPresentes: evacuatedCount,
        };
      }

      // Count students in courses assigned to this zone
      const coursesInZone = courses.filter((c) => c.torreId === zone.id);
      let count = 0;
      coursesInZone.forEach((course) => {
        course.estudiantes.forEach((s) => {
          // If emergency is active and student is evacuated, they are no longer physically in the tower
          if (s.estadoAsistencia === 'presente' || s.estadoAsistencia === 'en_transito') {
            if (!activeEmergency.activo || s.estadoEvacuacion !== 'evacuado') {
              count++;
            }
          }
        });
      });

      // Add baseline occupants for zones without registered course classes (e.g. Cafetería/Admin)
      if (coursesInZone.length === 0 && zone.estudiantesPresentes > 0 && !activeEmergency.activo) {
        count = zone.estudiantesPresentes;
      }

      return {
        ...zone,
        estudiantesPresentes: count,
      };
    });
  }, [baseZones, courses, activeEmergency]);

  // Total present in campus
  const totalPresentStudents = useMemo(() => {
    let count = 0;
    courses.forEach((c) => {
      c.estudiantes.forEach((s) => {
        if (s.estadoAsistencia === 'presente' || s.estadoAsistencia === 'en_transito') {
          count++;
        }
      });
    });
    return count;
  }, [courses]);

  // Update students for a course
  const handleUpdateCourseStudents = (courseId: string, updatedStudents: Student[]) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          return {
            ...c,
            estudiantes: updatedStudents,
            ultimaActualizacion: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
        }
        return c;
      })
    );

    const currentCourse = courses.find((c) => c.id === courseId);
    if (currentCourse) {
      addLog(
        currentCourse.profesor,
        'profesor',
        'Llamado de Lista Actualizado',
        `${updatedStudents.filter((s) => s.estadoAsistencia === 'presente').length} presentes registrados`,
        currentCourse.torreId.toUpperCase()
      );
    }
  };

  // Update course location
  const handleUpdateCourseLocation = (courseId: string, torreId: string, salon: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, torreId, salon } : c))
    );
    setSelectedZoneId(torreId);
    addLog(
      'Docente',
      'profesor',
      'Geolocalización Cambiada',
      `Clase reubicada a ${torreId.toUpperCase()} (${salon})`,
      torreId.toUpperCase()
    );
  };

  // Add course
  const handleAddCourse = (newCourse: AcademicCourse) => {
    setCourses((prev) => [newCourse, ...prev]);
    setActiveCourseId(newCourse.id);
  };

  // Emergency triggers
  const handleTriggerEmergency = (
    tipo: EmergencyEvent['tipo'],
    titulo: string,
    descripcion: string,
    nivelAlerta: EmergencyEvent['nivelAlerta']
  ) => {
    setActiveEmergency({
      activo: true,
      tipo,
      titulo,
      descripcion,
      horaInicio: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      nivelAlerta,
      puntosEncuentroHabilitados: ['punto_encuentro_1', 'punto_encuentro_2'],
    });

    if (tipo === 'simulacro_sismo') {
      startSeismicAlertSound();
      setIsSoundPlaying(true);
    }

    addLog(
      'Visor de Riesgos',
      'visor_emergencia',
      'Alerta de Emergencia Activada',
      titulo,
      'Campus Global'
    );
  };

  // Dedicated Seismic Alert Trigger with immediate Sound Activation
  const handleTriggerSeismicAlert = () => {
    handleTriggerEmergency(
      'simulacro_sismo',
      '🚨 ALERTA SÍSMICA INSTITUCIONAL',
      '¡Alerta Sísmica con sirena activa! Evacuación general de todas las torres hacia los Puntos de Encuentro 1 y 2.',
      'critica'
    );
  };

  // Toggle or Mute Sound
  const handleToggleSound = () => {
    if (isSoundPlaying) {
      stopSeismicAlertSound();
      setIsSoundPlaying(false);
    } else {
      startSeismicAlertSound();
      setIsSoundPlaying(true);
    }
  };

  const handleResetEmergency = () => {
    stopSeismicAlertSound();
    setIsSoundPlaying(false);

    setActiveEmergency({
      activo: false,
      tipo: 'normal',
      titulo: 'Campus en Normalidad',
      descripcion: 'Protocolo de emergencia finalizado. Todo seguro.',
      horaInicio: '',
      nivelAlerta: 'baja',
      puntosEncuentroHabilitados: ['punto_encuentro_1', 'punto_encuentro_2'],
    });

    // Reset student evacuation states back to 'en_aula'
    setCourses((prev) =>
      prev.map((c) => ({
        ...c,
        estudiantes: c.estudiantes.map((s) => ({
          ...s,
          estadoEvacuacion: s.estadoAsistencia === 'presente' ? 'en_aula' : 'no_localizado',
        })),
      }))
    );

    addLog(
      'Comandante de Brigada',
      'visor_emergencia',
      'Restablecimiento',
      'Emergencia cancelada. Retorno a actividades académicas.',
      'Campus Global'
    );
  };

  // Update student evacuation status
  const handleUpdateStudentEvacuation = (
    courseId: string,
    studentId: string | number,
    status: EvacuationStatus
  ) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          return {
            ...c,
            estudiantes: c.estudiantes.map((s) => (s.id === studentId ? { ...s, estadoEvacuacion: status } : s)),
          };
        }
        return c;
      })
    );
  };

  // Evacuate entire zone
  const handleEvacuateEntireZone = (zoneId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.torreId === zoneId) {
          return {
            ...c,
            estudiantes: c.estudiantes.map((s) =>
              s.estadoAsistencia === 'presente' || s.estadoAsistencia === 'en_transito'
                ? { ...s, estadoEvacuacion: 'evacuado' }
                : s
            ),
          };
        }
        return c;
      })
    );

    addLog(
      'Brigadista',
      'visor_emergencia',
      'Evacuación Confirmada',
      `Torre ${zoneId.toUpperCase()} desalojada y verificada`,
      zoneId.toUpperCase()
    );
  };

  const handleUpdateZoneCapacity = (zoneId: string, capacity: number) => {
    setBaseZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, capacidadMaxima: capacity } : z))
    );
    addLog('Administrador', 'admin', 'Modificación de Aforo', `Nueva capacidad para ${zoneId}: ${capacity} personas`);
  };

  const activeCourse = courses.find((c) => c.id === activeCourseId) || courses[0];

  return (
    <div className={`min-h-screen bg-slate-100 flex flex-col selection:bg-blue-600 selection:text-white ${activeEmergency.activo && activeEmergency.tipo === 'simulacro_sismo' ? 'animate-tremor' : ''}`}>
      
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        onChangeRole={setCurrentRole}
        activeEmergency={activeEmergency}
        onOpenAcademicModal={() => setIsAcademicModalOpen(true)}
        activeViewMode={activeViewMode}
        onToggleViewMode={setActiveViewMode}
        totalPresentStudents={totalPresentStudents}
        onTriggerSeismicAlert={handleTriggerSeismicAlert}
        onResetEmergency={handleResetEmergency}
        isSoundPlaying={isSoundPlaying}
        onToggleSound={handleToggleSound}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Floating Active Emergency Banner if Seismic Alert is Active */}
        {activeEmergency.activo && activeEmergency.tipo === 'simulacro_sismo' && (
          <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white rounded-2xl p-4 sm:p-5 shadow-xl border-2 border-amber-300 flex flex-col md:flex-row items-center justify-between gap-4 animate-pulse">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-white/20 rounded-xl text-white">
                <Activity className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-widest bg-black/30 px-2 py-0.5 rounded">
                    🚨 ALERTA SÍSMICA EN CURSO
                  </span>
                  {isSoundPlaying && (
                    <span className="text-xs bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                      Sirena Sonora Activa
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-black mt-0.5">
                  Evacuación General del Campus Unilasallista
                </h2>
                <p className="text-xs text-white/90">
                  Desaloje por escaleras de emergencia hacia los Puntos de Encuentro 1 (Plaza Central) y 2 (Canchas).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <button
                id="seismic-banner-toggle-sound-btn"
                onClick={handleToggleSound}
                className="inline-flex items-center gap-1.5 bg-black/40 hover:bg-black/60 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all border border-white/30"
              >
                {isSoundPlaying ? <Volume2 className="w-4 h-4 text-amber-300 animate-spin" /> : <VolumeX className="w-4 h-4" />}
                <span>{isSoundPlaying ? 'Silenciar Sirena' : 'Reanudar Sonido'}</span>
              </button>

              <button
                id="seismic-banner-reset-btn"
                onClick={handleResetEmergency}
                className="inline-flex items-center gap-1.5 bg-white text-red-700 hover:bg-red-50 font-black text-xs px-4 py-2 rounded-xl transition-all shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Restablecer Normalidad</span>
              </button>
            </div>
          </div>
        )}

        {/* Student Academic Delivery Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-950 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-blue-800/40">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-blue-600/30 border border-blue-400/40 rounded-xl text-blue-300">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
                  Entrega de Actividad · Ingeniería de Software 2
                </span>
                <span className="text-[10px] bg-blue-500/30 text-blue-200 px-2 py-0.5 rounded-full font-bold">
                  2026
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-white">
                Design Systems con IA
              </h1>
              <p className="text-xs text-blue-100/80">
                Llamado de lista interactivo, consumo de Excel institucional y mapeo georreferenciado para gestión de riesgos.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            <a
              id="header-v0-link-btn"
              href="https://v0.app/ciincomco-1147/design-systems"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm"
            >
              <span>🚀 Ver trabajo en v0</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              id="header-details-modal-btn"
              onClick={() => setIsAcademicModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl border border-white/20 transition-all"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Ver Requisitos</span>
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Layout: Dynamic Role View + Interactive Campus Map */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* Left Column: Role Views (7 cols on XL) */}
          <div className="xl:col-span-7 space-y-6">
            {currentRole === 'profesor' && (
              <ProfesorView
                courses={courses}
                activeCourseId={activeCourseId}
                onSelectCourse={(id) => {
                  setActiveCourseId(id);
                  const selected = courses.find((c) => c.id === id);
                  if (selected) setSelectedZoneId(selected.torreId);
                }}
                onUpdateCourseStudents={handleUpdateCourseStudents}
                zones={dynamicZones}
                onUpdateCourseLocation={handleUpdateCourseLocation}
                onAddCourse={handleAddCourse}
              />
            )}

            {currentRole === 'visor_emergencia' && (
              <EmergencyVisorView
                zones={dynamicZones}
                courses={courses}
                activeEmergency={activeEmergency}
                onTriggerEmergency={handleTriggerEmergency}
                onResetEmergency={handleResetEmergency}
                onUpdateStudentEvacuation={handleUpdateStudentEvacuation}
                onEvacuateEntireZone={handleEvacuateEntireZone}
                isSoundPlaying={isSoundPlaying}
                onToggleSound={handleToggleSound}
              />
            )}

            {currentRole === 'admin' && (
              <AdminView
                zones={dynamicZones}
                courses={courses}
                logs={logs}
                onUpdateZoneCapacity={handleUpdateZoneCapacity}
              />
            )}
          </div>

          {/* Right Column: Campus Georeferenced Map (5 cols on XL) */}
          <div className="xl:col-span-5 space-y-6">
            <div className="sticky top-24">
              <CampusMap
                zones={dynamicZones}
                activeEmergency={activeEmergency}
                selectedZoneId={selectedZoneId}
                onSelectZone={(zoneId) => setSelectedZoneId(zoneId)}
                courses={courses}
                teacherLocationZoneId={currentRole === 'profesor' ? activeCourse?.torreId : undefined}
              />

              {/* Quick Campus Summary Card below map */}
              <div className="mt-4 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Sincronización georreferenciada activa</span>
                </div>
                <button
                  onClick={() => setIsAcademicModalOpen(true)}
                  className="font-bold text-blue-600 hover:text-blue-800 underline"
                >
                  Metodología Scrum & DevSecOps
                </button>
              </div>
            </div>
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 mt-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <span className="text-white font-bold">Corporación Universitaria Unilasallista</span> · Caldas, Antioquia
            <p className="text-slate-400 mt-0.5">
              Ingeniería de Software 2 · Actividad RUTA Vibe Coding & Design Systems con IA
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span>Asignatura: <strong className="text-slate-200">Ingeniería de Software 2</strong></span>
            <span>•</span>
            <span className="text-slate-400">Año Académico 2026</span>
          </div>
        </div>
      </footer>

      {/* Academic Information & Evaluation Modal */}
      <AcademicActivityModal
        isOpen={isAcademicModalOpen}
        onClose={() => setIsAcademicModalOpen(false)}
      />

    </div>
  );
}
