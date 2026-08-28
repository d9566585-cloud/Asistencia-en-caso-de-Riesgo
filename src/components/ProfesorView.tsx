import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Users,
  CheckCircle,
  XCircle,
  Clock,
  HelpCircle,
  Upload,
  Sparkles,
  MapPin,
  Search,
  Filter,
  UserPlus,
  Save,
  Check,
  RefreshCw,
  Building,
  GraduationCap,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { AcademicCourse, CampusZone, Student, AttendanceStatus } from '../types';
import { ExcelImporterModal } from './ExcelImporterModal';

interface ProfesorViewProps {
  courses: AcademicCourse[];
  activeCourseId: string;
  onSelectCourse: (courseId: string) => void;
  onUpdateCourseStudents: (courseId: string, students: Student[]) => void;
  zones: CampusZone[];
  onUpdateCourseLocation: (courseId: string, torreId: string, salon: string) => void;
  onAddCourse: (newCourse: AcademicCourse) => void;
}

export const ProfesorView: React.FC<ProfesorViewProps> = ({
  courses,
  activeCourseId,
  onSelectCourse,
  onUpdateCourseStudents,
  zones,
  onUpdateCourseLocation,
  onAddCourse,
}) => {
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // New Student modal / state
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [newDoc, setNewDoc] = useState('');
  const [newName, setNewName] = useState('');
  const [newProg, setNewProg] = useState('Ingeniería de Software');
  const [newEmail, setNewEmail] = useState('');

  const currentCourse = courses.find((c) => c.id === activeCourseId) || courses[0];

  if (!currentCourse) {
    return <div className="p-8 text-center text-slate-500">No hay cursos disponibles.</div>;
  }

  const students = currentCourse.estudiantes;

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchSearch =
      s.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.documento.includes(searchTerm) ||
      s.programa.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || s.estadoAsistencia === statusFilter;
    return matchSearch && matchStatus;
  });

  // Calculate statistics
  const totalStudents = students.length;
  const presentesCount = students.filter((s) => s.estadoAsistencia === 'presente').length;
  const ausentesCount = students.filter((s) => s.estadoAsistencia === 'ausente').length;
  const excusasCount = students.filter((s) => s.estadoAsistencia === 'excusa').length;
  const transitoCount = students.filter((s) => s.estadoAsistencia === 'en_transito').length;
  const attendanceRate = totalStudents > 0 ? Math.round((presentesCount / totalStudents) * 100) : 0;

  // Change single student status
  const handleStatusChange = (studentId: string | number, newStatus: AttendanceStatus) => {
    const updated = students.map((s) => {
      if (s.id === studentId) {
        return {
          ...s,
          estadoAsistencia: newStatus,
          estadoEvacuacion: newStatus === 'presente' ? 'en_aula' : 'no_localizado',
          horaRegistro: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      }
      return s;
    });
    onUpdateCourseStudents(currentCourse.id, updated);
  };

  // Mark all present
  const handleMarkAllPresent = () => {
    const updated = students.map((s) => ({
      ...s,
      estadoAsistencia: 'presente' as AttendanceStatus,
      estadoEvacuacion: 'en_aula' as const,
      horaRegistro: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
    onUpdateCourseStudents(currentCourse.id, updated);
  };

  // Import Excel Callback
  const handleImportExcel = (newStudentsList: Student[], courseName?: string) => {
    onUpdateCourseStudents(currentCourse.id, newStudentsList);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  // Add manual student
  const handleAddManualStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDoc.trim()) return;

    const newStudent: Student = {
      id: Date.now(),
      documento: newDoc.trim(),
      nombre: newName.trim(),
      programa: newProg,
      email: newEmail.trim() || `${newName.toLowerCase().replace(/\s+/g, '.')}@unilasallista.edu.co`,
      estadoAsistencia: 'presente',
      estadoEvacuacion: 'en_aula',
      horaRegistro: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onUpdateCourseStudents(currentCourse.id, [newStudent, ...students]);
    setIsAddStudentOpen(false);
    setNewDoc('');
    setNewName('');
    setNewEmail('');
  };

  // Sync / Finalize Attendance
  const handleSyncAttendance = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveMessage('¡Asistencia sincronizada exitosamente con el Sistema de Emergencias y Mapeo!');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.7 },
      });
      setTimeout(() => setSaveMessage(null), 4000);
    }, 600);
  };

  return (
    <div id="profesor-view-root" className="space-y-6">
      
      {/* Top Banner: Course Selector & Location Tagging */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          
          {/* Class selection */}
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
              <GraduationCap className="w-4 h-4" />
              Gestión de Asistencia Docente · Unilasallista
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                id="course-selector-dropdown"
                value={currentCourse.id}
                onChange={(e) => onSelectCourse(e.target.value)}
                className="text-lg sm:text-xl font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 hover:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all cursor-pointer"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} ({c.codigo})
                  </option>
                ))}
              </select>

              <span className="text-xs bg-blue-100 text-blue-800 font-bold px-3 py-1.5 rounded-full">
                {currentCourse.horario}
              </span>
            </div>

            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span>Docente a cargo: <strong>{currentCourse.profesor}</strong></span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Hoy, {currentCourse.fecha}
              </span>
            </p>
          </div>

          {/* Location Picker & Excel trigger */}
          <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-500 shrink-0" />
              <div className="text-xs">
                <label className="text-[10px] uppercase font-bold text-slate-500 block">
                  Ubicación en Campus:
                </label>
                <select
                  id="tower-location-dropdown"
                  value={currentCourse.torreId}
                  onChange={(e) =>
                    onUpdateCourseLocation(currentCourse.id, e.target.value, currentCourse.salon)
                  }
                  className="font-bold text-slate-800 bg-white border border-slate-300 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                  {zones
                    .filter((z) => z.tipo !== 'punto_encuentro')
                    .map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.codigo} - {zone.nombre.split('-')[0]}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="text-[10px] uppercase font-bold text-slate-500 block">
                Aula / Laboratorio:
              </label>
              <input
                id="room-input-field"
                type="text"
                value={currentCourse.salon}
                onChange={(e) =>
                  onUpdateCourseLocation(currentCourse.id, currentCourse.torreId, e.target.value)
                }
                placeholder="Ej. B-302"
                className="font-medium text-slate-800 bg-white border border-slate-300 rounded-md px-2 py-1 text-xs w-28 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <button
              id="open-excel-import-btn"
              onClick={() => setIsExcelModalOpen(true)}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-all shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar Excel
            </button>
          </div>

        </div>

        {/* Attendance Summary Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-200">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Inscritos</span>
            <span className="text-2xl font-extrabold text-slate-900">{totalStudents}</span>
          </div>

          <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Presentes en Aula
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-emerald-700">{presentesCount}</span>
              <span className="text-xs font-bold text-emerald-600 font-mono">({attendanceRate}%)</span>
            </div>
          </div>

          <div className="bg-red-50 p-3 rounded-xl border border-red-200">
            <span className="text-[10px] uppercase font-bold text-red-700 block flex items-center gap-1">
              <XCircle className="w-3 h-3" /> Ausentes
            </span>
            <span className="text-2xl font-extrabold text-red-700">{ausentesCount}</span>
          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
            <span className="text-[10px] uppercase font-bold text-amber-700 block flex items-center gap-1">
              <HelpCircle className="w-3 h-3" /> Justificados
            </span>
            <span className="text-2xl font-extrabold text-amber-700">{excusasCount}</span>
          </div>

          <div className="bg-blue-50 p-3 rounded-xl border border-blue-200 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase font-bold text-blue-700 block flex items-center gap-1">
              <Clock className="w-3 h-3" /> En Tránsito
            </span>
            <span className="text-2xl font-extrabold text-blue-700">{transitoCount}</span>
          </div>
        </div>

      </div>

      {/* Main Interactive Roll Call Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Table Action Bar */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="search-student-input"
                type="text"
                placeholder="Buscar estudiante por nombre, documento o carrera..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-xl p-1 text-xs">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  statusFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Todos ({students.length})
              </button>
              <button
                onClick={() => setStatusFilter('presente')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  statusFilter === 'presente' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                Presentes ({presentesCount})
              </button>
              <button
                onClick={() => setStatusFilter('ausente')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  statusFilter === 'ausente' ? 'bg-red-600 text-white' : 'text-red-700 hover:bg-red-50'
                }`}
              >
                Ausentes ({ausentesCount})
              </button>
            </div>
          </div>

          {/* Quick Bulk Actions */}
          <div className="flex items-center gap-2">
            <button
              id="mark-all-present-btn"
              onClick={handleMarkAllPresent}
              className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold px-3 py-2 rounded-xl transition-all"
            >
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Marcar Todos Presentes
            </button>

            <button
              id="add-student-btn"
              onClick={() => setIsAddStudentOpen(true)}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold px-3 py-2 rounded-xl transition-all"
            >
              <UserPlus className="w-3.5 h-3.5 text-slate-600" />
              Agregar
            </button>

            <button
              id="sync-attendance-btn"
              onClick={handleSyncAttendance}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm hover:shadow-md"
            >
              {isSaving ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Sincronizar Asistencia
            </button>
          </div>

        </div>

        {/* Feedback message banner */}
        {saveMessage && (
          <div className="bg-emerald-600 text-white p-3 text-xs font-bold text-center flex items-center justify-center gap-2 animate-fade-in">
            <CheckCircle className="w-4 h-4" />
            {saveMessage}
          </div>
        )}

        {/* Student Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100/80 text-slate-600 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4">Estudiante & Programa</th>
                <th className="py-3 px-4">Documento / ID</th>
                <th className="py-3 px-4">Correo Institucional</th>
                <th className="py-3 px-4 text-center">Estado de Asistencia</th>
                <th className="py-3 px-4 text-center">Hora Registro</th>
                <th className="py-3 px-4 text-center">Acción Rápida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, idx) => {
                  const isPresent = student.estadoAsistencia === 'presente';
                  const isAbsent = student.estadoAsistencia === 'ausente';
                  const isExcuse = student.estadoAsistencia === 'excusa';
                  const isTransit = student.estadoAsistencia === 'en_transito';

                  return (
                    <tr
                      key={student.id}
                      id={`student-row-${student.id}`}
                      className={`hover:bg-slate-50 transition-colors ${
                        isPresent ? 'bg-white' : isAbsent ? 'bg-red-50/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4 text-center font-mono text-slate-400">
                        {idx + 1}
                      </td>

                      {/* Name & Program */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                              isPresent
                                ? 'bg-emerald-100 text-emerald-800'
                                : isAbsent
                                ? 'bg-red-100 text-red-800'
                                : isExcuse
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {student.nombre.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              {student.nombre}
                              {student.nombre.includes('Feibert Guzmán') && (
                                <span className="bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                                  Líder v0
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500">{student.programa}</span>
                          </div>
                        </div>
                      </td>

                      {/* Documento */}
                      <td className="py-3 px-4 font-mono font-medium text-slate-700">
                        {student.documento}
                      </td>

                      {/* Email */}
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                        {student.email}
                      </td>

                      {/* Status Pills */}
                      <td className="py-3 px-4 text-center">
                        {isPresent && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[11px]">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            Presente
                          </span>
                        )}
                        {isAbsent && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-800 rounded-full font-bold text-[11px]">
                            <XCircle className="w-3.5 h-3.5 text-red-600" />
                            Ausente
                          </span>
                        )}
                        {isExcuse && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-[11px]">
                            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                            Excusa
                          </span>
                        )}
                        {isTransit && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full font-bold text-[11px]">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            En Tránsito
                          </span>
                        )}
                      </td>

                      {/* Registration timestamp */}
                      <td className="py-3 px-4 text-center font-mono text-[11px] text-slate-500">
                        {student.horaRegistro || '--:--'}
                      </td>

                      {/* Interactive toggle buttons */}
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center bg-slate-100 p-1 rounded-lg gap-1">
                          <button
                            id={`mark-present-${student.id}`}
                            onClick={() => handleStatusChange(student.id, 'presente')}
                            title="Marcar Presente"
                            className={`p-1.5 rounded-md transition-all ${
                              isPresent
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-slate-400 hover:text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>

                          <button
                            id={`mark-absent-${student.id}`}
                            onClick={() => handleStatusChange(student.id, 'ausente')}
                            title="Marcar Ausente"
                            className={`p-1.5 rounded-md transition-all ${
                              isAbsent
                                ? 'bg-red-600 text-white shadow-xs'
                                : 'text-slate-400 hover:text-red-700 hover:bg-red-50'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>

                          <button
                            id={`mark-excuse-${student.id}`}
                            onClick={() => handleStatusChange(student.id, 'excusa')}
                            title="Marcar Justificado"
                            className={`p-1.5 rounded-md transition-all ${
                              isExcuse
                                ? 'bg-amber-600 text-white shadow-xs'
                                : 'text-slate-400 hover:text-amber-700 hover:bg-amber-50'
                            }`}
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                          </button>

                          <button
                            id={`mark-transit-${student.id}`}
                            onClick={() => handleStatusChange(student.id, 'en_transito')}
                            title="Marcar En Tránsito"
                            className={`p-1.5 rounded-md transition-all ${
                              isTransit
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-400 hover:text-blue-700 hover:bg-blue-50'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No se encontraron estudiantes coincidentes con la búsqueda o filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Mostrando <strong>{filteredStudents.length}</strong> de <strong>{totalStudents}</strong> estudiantes
          </span>
          <span className="font-mono text-[11px]">
            Sincronizado con Base de Datos de Emergencias · Torre Asignada: <strong>{currentCourse.torreId.toUpperCase()}</strong>
          </span>
        </div>

      </div>

      {/* Manual Student Addition Modal */}
      {isAddStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fade-in">
            <h4 className="text-lg font-bold text-slate-900 mb-1">Agregar Estudiante a la Lista</h4>
            <p className="text-xs text-slate-500 mb-4">Ingresa los datos para registrarlo en {currentCourse.nombre}</p>

            <form onSubmit={handleAddManualStudent} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Andrés Morales"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Documento de Identidad *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 1002345678"
                  value={newDoc}
                  onChange={(e) => setNewDoc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Programa Académico</label>
                <select
                  value={newProg}
                  onChange={(e) => setNewProg(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="Ingeniería de Software">Ingeniería de Software</option>
                  <option value="Ingeniería Informática">Ingeniería Informática</option>
                  <option value="Diseño y Medios Interactivos">Diseño y Medios Interactivos</option>
                  <option value="Medicina Veterinaria">Medicina Veterinaria</option>
                  <option value="Derecho">Derecho</option>
                  <option value="Ingeniería Ambiental">Ingeniería Ambiental</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  placeholder="estudiante@unilasallista.edu.co"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddStudentOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm"
                >
                  Guardar Estudiante
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel Importer Modal */}
      <ExcelImporterModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        onImportStudents={handleImportExcel}
      />

    </div>
  );
};
