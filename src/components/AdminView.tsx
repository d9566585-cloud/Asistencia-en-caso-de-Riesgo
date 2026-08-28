import React, { useState } from 'react';
import {
  Shield,
  Server,
  Settings,
  Database,
  Download,
  CheckCircle,
  FileCode,
  Users,
  Building,
  Clock,
  Layers,
  Sparkles
} from 'lucide-react';
import { CampusZone, AcademicCourse, SystemLog } from '../types';
import * as XLSX from 'xlsx';

interface AdminViewProps {
  zones: CampusZone[];
  courses: AcademicCourse[];
  logs: SystemLog[];
  onUpdateZoneCapacity: (zoneId: string, capacity: number) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  zones,
  courses,
  logs,
  onUpdateZoneCapacity,
}) => {
  const [editingCapacityZone, setEditingCapacityZone] = useState<string | null>(null);
  const [tempCapacity, setTempCapacity] = useState<number>(0);

  const totalRegisteredStudents = courses.reduce((acc, c) => acc + c.estudiantes.length, 0);
  const totalCampusCapacity = zones.reduce((acc, z) => acc + z.capacidadMaxima, 0);

  const handleExportAllToExcel = () => {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Master Attendance
    const allStudentsRows: any[] = [];
    courses.forEach((c) => {
      c.estudiantes.forEach((s) => {
        allStudentsRows.push({
          'Código Curso': c.codigo,
          'Nombre Curso': c.nombre,
          'Profesor': c.profesor,
          'Torre / Salón': `${c.torreId.toUpperCase()} - ${c.salon}`,
          'ID': s.id,
          'Documento': s.documento,
          'Nombre Estudiante': s.nombre,
          'Programa': s.programa,
          'Email': s.email,
          'Estado Asistencia': s.estadoAsistencia,
          'Estado Evacuación': s.estadoEvacuacion,
          'Hora Registro': s.horaRegistro || '',
        });
      });
    });
    const ws1 = XLSX.utils.json_to_sheet(allStudentsRows);
    XLSX.utils.book_append_sheet(wb, ws1, 'Censo_Estudiantil');

    // Sheet 2: Zones
    const ws2 = XLSX.utils.json_to_sheet(
      zones.map((z) => ({
        'Código': z.codigo,
        'Nombre': z.nombre,
        'Tipo': z.tipo,
        'Pisos': z.pisos,
        'Capacidad': z.capacidadMaxima,
        'Presentes': z.estudiantesPresentes,
        'Punto de Encuentro': z.puntoEncuentroAsignado,
        'Brigada Responsable': z.responsableBrigada,
      }))
    );
    XLSX.utils.book_append_sheet(wb, ws2, 'Torres_Campus');

    XLSX.writeFile(wb, 'Reporte_Global_Unilasallista_2026.xlsx');
  };

  return (
    <div id="admin-view-root" className="space-y-6">
      
      {/* Top Admin Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" />
            Panel de Administración & Infraestructura Campus
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Control Maestro de Capacidad y Auditoría
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configuración de torres, auditoría de llamados a lista y respaldo de datos institucionales.
          </p>
        </div>

        <button
          id="export-global-excel-btn"
          onClick={handleExportAllToExcel}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm"
        >
          <Download className="w-4 h-4" />
          Exportar Base de Datos Maestra (Excel)
        </button>
      </div>

      {/* Global Infrastructure Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase block">Torres y Zonas</span>
          <span className="text-2xl font-black text-slate-900">{zones.length}</span>
          <p className="text-[11px] text-slate-400 mt-1">4 Torres + Labs + Puntos de Encuentro</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase block">Capacidad Total Campus</span>
          <span className="text-2xl font-black text-slate-900">{totalCampusCapacity}</span>
          <p className="text-[11px] text-slate-400 mt-1">Aforo simultáneo permitido</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase block">Grupos Activos Hoy</span>
          <span className="text-2xl font-black text-slate-900">{courses.length}</span>
          <p className="text-[11px] text-slate-400 mt-1">{totalRegisteredStudents} estudiantes en matrícula</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase block">Estado del Servidor</span>
          <span className="text-lg font-bold text-emerald-600 flex items-center gap-1.5 mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            100% Operativo
          </span>
          <p className="text-[11px] text-slate-400 mt-1">Latencia &lt; 20ms</p>
        </div>
      </div>

      {/* Zones & Capacity Configuration */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200">
          <h3 className="font-bold text-slate-900 text-sm">
            Gestión de Zonas y Aforo Máximo de Emergencia
          </h3>
          <p className="text-xs text-slate-500">
            Define el límite de ocupación permitido para cada bloque antes de disparar alertas de hacinamiento.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100/80 text-slate-600 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Código</th>
                <th className="p-3">Nombre de la Zona</th>
                <th className="p-3">Pisos</th>
                <th className="p-3">Capacidad Máxima</th>
                <th className="p-3">Punto de Evacuación</th>
                <th className="p-3">Responsable de Brigada</th>
                <th className="p-3 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {zones.map((zone) => (
                <tr key={zone.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-blue-700">{zone.codigo}</td>
                  <td className="p-3 font-semibold text-slate-900">{zone.nombre}</td>
                  <td className="p-3 text-slate-600">{zone.pisos} Niveles</td>
                  <td className="p-3 font-bold text-slate-800">
                    {editingCapacityZone === zone.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={tempCapacity}
                          onChange={(e) => setTempCapacity(Number(e.target.value))}
                          className="w-20 px-2 py-1 border border-slate-300 rounded text-xs"
                        />
                        <button
                          onClick={() => {
                            onUpdateZoneCapacity(zone.id, tempCapacity);
                            setEditingCapacityZone(null);
                          }}
                          className="bg-emerald-600 text-white px-2 py-1 rounded text-xs"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <span>{zone.capacidadMaxima} personas</span>
                    )}
                  </td>
                  <td className="p-3 text-slate-600 font-medium">{zone.puntoEncuentroAsignado}</td>
                  <td className="p-3 text-slate-500">{zone.responsableBrigada}</td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => {
                        setEditingCapacityZone(zone.id);
                        setTempCapacity(zone.capacidadMaxima);
                      }}
                      className="text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      Modificar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Real-time System Audit Logs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              Auditoría del Sistema y Registro de Eventos en Vivo
            </h3>
            <p className="text-xs text-slate-500">
              Trazabilidad en tiempo real de llamados a lista, cambios de ubicación y alertas
            </p>
          </div>
          <span className="text-xs font-mono bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md">
            {logs.length} eventos registrados
          </span>
        </div>

        <div className="max-h-64 overflow-y-auto divide-y divide-slate-200 font-mono text-xs">
          {logs.map((log) => (
            <div key={log.id} className="p-3.5 hover:bg-slate-50 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-slate-400">{log.timestamp}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    log.rol === 'profesor'
                      ? 'bg-blue-100 text-blue-800'
                      : log.rol === 'visor_emergencia'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-purple-100 text-purple-800'
                  }`}
                >
                  {log.rol}
                </span>
                <span className="font-bold text-slate-800 font-sans">{log.usuario}</span>
                <span className="text-slate-600 font-sans">{log.accion}: {log.detalle}</span>
              </div>
              {log.zona && (
                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] whitespace-nowrap">
                  {log.zona}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
