import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Flame,
  Activity,
  Users,
  CheckCircle2,
  PhoneCall,
  Download,
  Printer,
  Radio,
  Building,
  RefreshCw,
  Clock,
  Send,
  LifeBuoy,
  Volume2,
  VolumeX
} from 'lucide-react';
import { AcademicCourse, CampusZone, EmergencyEvent, Student, EvacuationStatus } from '../types';

interface EmergencyVisorViewProps {
  zones: CampusZone[];
  courses: AcademicCourse[];
  activeEmergency: EmergencyEvent;
  onTriggerEmergency: (type: EmergencyEvent['tipo'], title: string, desc: string, level: EmergencyEvent['nivelAlerta']) => void;
  onResetEmergency: () => void;
  onUpdateStudentEvacuation: (courseId: string, studentId: string | number, status: EvacuationStatus) => void;
  onEvacuateEntireZone: (zoneId: string) => void;
  isSoundPlaying?: boolean;
  onToggleSound?: () => void;
}

export const EmergencyVisorView: React.FC<EmergencyVisorViewProps> = ({
  zones,
  courses,
  activeEmergency,
  onTriggerEmergency,
  onResetEmergency,
  onUpdateStudentEvacuation,
  onEvacuateEntireZone,
  isSoundPlaying = false,
  onToggleSound,
}) => {
  const [selectedTowerFilter, setSelectedTowerFilter] = useState<string>('all');
  const [showPrintReport, setShowPrintReport] = useState(false);

  // Flatten all students present on campus
  const allPresentStudentsWithCourse: { student: Student; course: AcademicCourse; zone?: CampusZone }[] = [];
  courses.forEach((course) => {
    const zone = zones.find((z) => z.id === course.torreId);
    course.estudiantes.forEach((student) => {
      if (student.estadoAsistencia === 'presente' || student.estadoAsistencia === 'en_transito') {
        allPresentStudentsWithCourse.push({ student, course, zone });
      }
    });
  });

  const totalInCampus = allPresentStudentsWithCourse.length;
  const evacuatedCount = allPresentStudentsWithCourse.filter((item) => item.student.estadoEvacuacion === 'evacuado').length;
  const inClassroomCount = allPresentStudentsWithCourse.filter((item) => item.student.estadoEvacuacion === 'en_aula').length;
  const needsHelpCount = allPresentStudentsWithCourse.filter((item) => item.student.estadoEvacuacion === 'requiere_ayuda').length;
  const missingCount = allPresentStudentsWithCourse.filter((item) => item.student.estadoEvacuacion === 'no_localizado').length;

  const evacuationPercent = totalInCampus > 0 ? Math.round((evacuatedCount / totalInCampus) * 100) : 0;

  // Filtered by selected tower
  const filteredStudents = allPresentStudentsWithCourse.filter((item) => {
    if (selectedTowerFilter === 'all') return true;
    return item.course.torreId === selectedTowerFilter;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="emergency-visor-root" className="space-y-6">
      
      {/* Emergency Control Center Header */}
      <div
        className={`rounded-2xl p-6 border transition-all shadow-md ${
          activeEmergency.activo
            ? 'bg-gradient-to-r from-red-950 via-red-900 to-rose-950 text-white border-red-500 ring-2 ring-red-500/50'
            : 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-slate-700'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${
                  activeEmergency.activo
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                {activeEmergency.activo ? 'Protocolo de Emergencia Activo' : 'Monitoreo Normal · Sin Alerta'}
              </span>
              <span className="text-xs text-slate-300 font-mono">
                {new Date().toLocaleTimeString()}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {activeEmergency.activo ? activeEmergency.titulo : 'Puesto de Mando Unificado (PMU) & Gestión de Riesgos'}
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              {activeEmergency.activo
                ? activeEmergency.descripcion
                : 'Mapeo y visualización en tiempo real de estudiantes en el campus para evacuación asistida y protección de la vida.'}
            </p>
          </div>

          {/* Quick Alarm Simulation Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {!activeEmergency.activo ? (
              <>
                <button
                  id="trigger-seismic-with-sound-btn"
                  onClick={() =>
                    onTriggerEmergency(
                      'simulacro_sismo',
                      '🚨 ALERTA SÍSMICA INSTITUCIONAL',
                      '¡Alerta Sísmica con sirena activa! Evacuación general de todas las torres hacia los Puntos de Encuentro 1 y 2.',
                      'critica'
                    )
                  }
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-lg transition-all border border-red-400/40 animate-pulse hover:scale-105"
                >
                  <Activity className="w-4 h-4" />
                  <span>🚨 ALERTA SÍSMICA (CON SONIDO)</span>
                  <Volume2 className="w-4 h-4 text-amber-200" />
                </button>

                <button
                  id="trigger-fire-btn"
                  onClick={() =>
                    onTriggerEmergency(
                      'evacuacion_incendio',
                      '🔥 ALERTA ROJA: EVACUACIÓN POR INCENDIO',
                      'Despejar inmediatamente Torre B y Laboratorios. Dirigirse al Punto de Encuentro 1 (Plaza Central).',
                      'critica'
                    )
                  }
                  className="inline-flex items-center gap-2 bg-red-800/90 hover:bg-red-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md transition-all border border-red-600/50"
                >
                  <Flame className="w-4 h-4" />
                  Alerta Incendio
                </button>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {onToggleSound && (
                  <button
                    id="visor-sound-toggle-btn"
                    onClick={onToggleSound}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                      isSoundPlaying
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400/50 hover:bg-amber-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    {isSoundPlaying ? (
                      <>
                        <Volume2 className="w-4 h-4 text-amber-400 animate-bounce" />
                        <span>Sirena Sonando (Silenciar)</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-4 h-4 text-slate-400" />
                        <span>Sirena Silenciada (Activar)</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  id="reset-emergency-btn"
                  onClick={onResetEmergency}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Restablecer a Normalidad (Todo Seguro)
                </button>
              </div>
            )}

            <button
              id="print-manifest-btn"
              onClick={() => setShowPrintReport(!showPrintReport)}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all border border-white/20"
            >
              <Printer className="w-4 h-4" />
              {showPrintReport ? 'Ocultar Manifiesto' : 'Generar Manifiesto'}
            </button>
          </div>

        </div>

        {/* Live Evacuation Progress Bar */}
        {activeEmergency.activo && (
          <div className="mt-6 pt-6 border-t border-red-800/80">
            <div className="flex items-center justify-between text-xs font-bold text-red-200 mb-2">
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 animate-bounce" />
                Progreso Global de Evacuación del Campus
              </span>
              <span className="font-mono text-sm">{evacuationPercent}% Completado ({evacuatedCount}/{totalInCampus})</span>
            </div>
            <div className="w-full bg-red-950 rounded-full h-4 overflow-hidden p-0.5 border border-red-700">
              <div
                className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${evacuationPercent}%` }}
              ></div>
            </div>
          </div>
        )}

      </div>

      {/* Real-time Headcount KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold uppercase">Total en Campus</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-slate-900">{totalInCampus}</div>
          <p className="text-[11px] text-slate-500 mt-1">Estudiantes confirmados hoy</p>
        </div>

        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800 mb-1">
            <span className="text-xs font-bold uppercase">Evacuados Seguros</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-700">{evacuatedCount}</div>
          <p className="text-[11px] text-emerald-700 mt-1">En Puntos de Encuentro</p>
        </div>

        <div className="bg-blue-50 p-4 rounded-2xl border border-blue-200 shadow-xs">
          <div className="flex items-center justify-between text-blue-800 mb-1">
            <span className="text-xs font-bold uppercase">En Aulas / Por Salir</span>
            <Building className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-blue-700">{inClassroomCount}</div>
          <p className="text-[11px] text-blue-700 mt-1">En proceso de desalojo</p>
        </div>

        <div className="bg-red-50 p-4 rounded-2xl border border-red-200 shadow-xs">
          <div className="flex items-center justify-between text-red-800 mb-1">
            <span className="text-xs font-bold uppercase">Requiere Asistencia</span>
            <LifeBuoy className="w-4 h-4 text-red-600 animate-pulse" />
          </div>
          <div className="text-3xl font-black text-red-700">{needsHelpCount}</div>
          <p className="text-[11px] text-red-700 mt-1">Prioridad Brigada Médica</p>
        </div>

        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 shadow-xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-amber-800 mb-1">
            <span className="text-xs font-bold uppercase">No Localizados</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-amber-700">{missingCount}</div>
          <p className="text-[11px] text-amber-700 mt-1">Pendiente confirmación</p>
        </div>

      </div>

      {/* Tower Evacuation Cards Grid */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-600" />
            Monitoreo de Desalojo por Torre & Zona
          </span>
          <span className="text-xs font-normal text-slate-500">
            Haz clic en "Evacuar Torre" para confirmar desalojo completo
          </span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {zones
            .filter((z) => z.tipo !== 'punto_encuentro')
            .map((zone) => {
              const studentsInThisZone = allPresentStudentsWithCourse.filter(
                (item) => item.course.torreId === zone.id
              );
              const evacuatedInThisZone = studentsInThisZone.filter(
                (item) => item.student.estadoEvacuacion === 'evacuado'
              ).length;
              const totalZoneStudents = studentsInThisZone.length;
              const isCleared = totalZoneStudents > 0 && evacuatedInThisZone === totalZoneStudents;

              return (
                <div
                  key={zone.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isCleared
                      ? 'bg-emerald-50/50 border-emerald-300'
                      : activeEmergency.activo && totalZoneStudents > evacuatedInThisZone
                      ? 'bg-red-50/40 border-red-300 ring-1 ring-red-400'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {zone.codigo} · {zone.pisos} Pisos
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm">{zone.nombre.split('-')[0]}</h4>
                    </div>

                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isCleared
                          ? 'bg-emerald-100 text-emerald-800'
                          : totalZoneStudents > 0
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {totalZoneStudents} Presentes
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 mb-3">
                    Evacuación hacia: <strong>{zone.puntoEncuentroAsignado}</strong>
                  </p>

                  {/* Progress bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-[10px] font-bold text-slate-600 mb-1">
                      <span>Desalojados</span>
                      <span>{evacuatedInThisZone}/{totalZoneStudents}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all"
                        style={{
                          width: `${totalZoneStudents > 0 ? (evacuatedInThisZone / totalZoneStudents) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                    <span className="text-[11px] text-slate-500 font-mono">
                      Brigada: {zone.responsableBrigada.split('(')[0]}
                    </span>

                    <button
                      id={`evacuate-zone-${zone.id}`}
                      onClick={() => onEvacuateEntireZone(zone.id)}
                      disabled={totalZoneStudents === 0 || isCleared}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                        isCleared
                          ? 'bg-emerald-200 text-emerald-800 cursor-default'
                          : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                      }`}
                    >
                      {isCleared ? '✓ Despejada' : 'Evacuar Torre'}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Official Evacuation Manifest Report View */}
      {showPrintReport && (
        <div id="printable-emergency-manifest" className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-300 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-300 gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Corporación Universitaria Unilasallista · Puesto de Mando Unificado
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                Manifiesto Oficial de Censo y Evacuación de Emergencias
              </h3>
              <p className="text-xs text-slate-500">
                Generado: {new Date().toLocaleString()} · Protocolo: {activeEmergency.titulo}
              </p>
            </div>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-xl hover:bg-slate-800 shadow-md"
            >
              <Printer className="w-4 h-4" />
              Imprimir Manifiesto
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
            <div>
              <span className="text-slate-500 font-bold block">Población Total en Campus:</span>
              <span className="text-lg font-black text-slate-900">{totalInCampus} Estudiantes</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Evacuados Verificados:</span>
              <span className="text-lg font-black text-emerald-700">{evacuatedCount} Personas ({evacuationPercent}%)</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Pendientes / En Riesgo:</span>
              <span className="text-lg font-black text-red-700">{inClassroomCount + needsHelpCount} Personas</span>
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse border border-slate-200">
            <thead className="bg-slate-100 text-slate-700 font-bold uppercase">
              <tr>
                <th className="p-2 border">Docente / Asignatura</th>
                <th className="p-2 border">Torre / Salón</th>
                <th className="p-2 border">Estudiante</th>
                <th className="p-2 border">Documento</th>
                <th className="p-2 border text-center">Estado Evacuación</th>
                <th className="p-2 border">Contacto de Emergencia</th>
              </tr>
            </thead>
            <tbody>
              {allPresentStudentsWithCourse.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 border-b">
                  <td className="p-2 border font-medium text-slate-800">{item.course.nombre} ({item.course.profesor})</td>
                  <td className="p-2 border font-mono">{item.course.torreId.toUpperCase()} - {item.course.salon}</td>
                  <td className="p-2 border font-bold text-slate-900">{item.student.nombre}</td>
                  <td className="p-2 border font-mono text-slate-600">{item.student.documento}</td>
                  <td className="p-2 border text-center">
                    <span
                      className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                        item.student.estadoEvacuacion === 'evacuado'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.student.estadoEvacuacion === 'requiere_ayuda'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.student.estadoEvacuacion.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-2 border text-slate-600 font-mono text-[11px]">
                    {item.student.contactoEmergencia || '310-000-0000 (Familiar)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Student by Student Safety Checklist */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              Censo Nominal de Estudiantes en Tiempo Real
            </h4>
            <p className="text-xs text-slate-500">
              Marca individualmente a cada estudiante a medida que llegue al Punto de Encuentro
            </p>
          </div>

          {/* Tower Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-bold">Filtrar por Torre:</span>
            <select
              id="visor-tower-filter"
              value={selectedTowerFilter}
              onChange={(e) => setSelectedTowerFilter(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las Torres ({allPresentStudentsWithCourse.length})</option>
              {zones
                .filter((z) => z.tipo !== 'punto_encuentro')
                .map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.codigo} - {z.nombre.split('-')[0]}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100/80 text-slate-600 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Estudiante</th>
                <th className="py-3 px-4">Clase / Docente</th>
                <th className="py-3 px-4">Ubicación Aula</th>
                <th className="py-3 px-4 text-center">Estado Seguridad</th>
                <th className="py-3 px-4 text-center">Acción Brigadista</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((item) => {
                  const isEvacuated = item.student.estadoEvacuacion === 'evacuado';
                  const needsHelp = item.student.estadoEvacuacion === 'requiere_ayuda';
                  const inClass = item.student.estadoEvacuacion === 'en_aula';

                  return (
                    <tr
                      key={`${item.course.id}-${item.student.id}`}
                      className={`hover:bg-slate-50 transition-colors ${
                        isEvacuated
                          ? 'bg-emerald-50/20'
                          : needsHelp
                          ? 'bg-red-50/40'
                          : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{item.student.nombre}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          CC {item.student.documento} · {item.student.programa}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{item.course.nombre}</div>
                        <div className="text-[11px] text-slate-500">{item.course.profesor}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-mono">
                          {item.course.torreId.toUpperCase()} ({item.course.salon})
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {isEvacuated && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Evacuado Seguro
                          </span>
                        )}
                        {needsHelp && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-800 rounded-full font-bold text-[11px] animate-pulse">
                            <LifeBuoy className="w-3.5 h-3.5 text-red-600" />
                            Requiere Ayuda
                          </span>
                        )}
                        {inClass && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full font-bold text-[11px]">
                            <Building className="w-3.5 h-3.5 text-blue-600" />
                            En Aula
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            id={`evacuate-student-${item.student.id}`}
                            onClick={() =>
                              onUpdateStudentEvacuation(item.course.id, item.student.id, 'evacuado')
                            }
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                              isEvacuated
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-100 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            ✓ En Punto Seguro
                          </button>

                          <button
                            id={`help-student-${item.student.id}`}
                            onClick={() =>
                              onUpdateStudentEvacuation(item.course.id, item.student.id, 'requiere_ayuda')
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                              needsHelp
                                ? 'bg-red-600 text-white shadow-xs'
                                : 'bg-slate-100 text-red-700 hover:bg-red-50'
                            }`}
                            title="Solicitar Brigada Médica"
                          >
                            🚑 Auxilio
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No hay estudiantes en esta torre en este momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
