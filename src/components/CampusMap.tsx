import React, { useState } from 'react';
import { MapPin, Users, ShieldAlert, Layers, ZoomIn, ZoomOut, Compass, Navigation, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CampusZone, EmergencyEvent, AcademicCourse } from '../types';

interface CampusMapProps {
  zones: CampusZone[];
  activeEmergency: EmergencyEvent;
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
  courses: AcademicCourse[];
  teacherLocationZoneId?: string;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  zones,
  activeEmergency,
  selectedZoneId,
  onSelectZone,
  courses,
  teacherLocationZoneId,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [filterType, setFilterType] = useState<'all' | 'torres' | 'seguras'>('all');

  const selectedZone = zones.find((z) => z.id === selectedZoneId);

  // Filter zones
  const displayedZones = zones.filter((z) => {
    if (filterType === 'torres') return z.tipo === 'torre_academica' || z.tipo === 'laboratorios';
    if (filterType === 'seguras') return z.tipo === 'punto_encuentro';
    return true;
  });

  const getZoneOccupancyColor = (zone: CampusZone) => {
    if (zone.tipo === 'punto_encuentro') return '#16a34a'; // safe green
    if (activeEmergency.activo) {
      if (zone.estudiantesPresentes > 0) return '#ef4444'; // critical red during emergency if not evacuated
      return '#22c55e'; // evacuated green
    }
    const ratio = zone.estudiantesPresentes / (zone.capacidadMaxima || 100);
    if (ratio > 0.6) return '#dc2626'; // Red
    if (ratio > 0.3) return '#f59e0b'; // Amber
    if (ratio > 0.1) return '#2563eb'; // Blue
    return '#64748b'; // Slate
  };

  return (
    <div id="campus-map-container" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Map Top Bar */}
      <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-white">
                Mapeo Georreferenciado del Campus
              </h3>
              {activeEmergency.activo && (
                <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-extrabold uppercase rounded-full animate-pulse flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Evacuación en Curso
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300">
              Corporación Universitaria Unilasallista · Caldas, Antioquia
            </p>
          </div>
        </div>

        {/* Map Controls */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-800 p-1 rounded-lg flex items-center gap-1 text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                filterType === 'all' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilterType('torres')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                filterType === 'torres' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Torres & Labs
            </button>
            <button
              onClick={() => setFilterType('seguras')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                filterType === 'seguras' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Puntos de Encuentro
            </button>
          </div>

          <div className="flex items-center bg-slate-800 rounded-lg p-1">
            <button
              id="zoom-out-map-btn"
              onClick={() => setZoomLevel((prev) => Math.max(0.8, prev - 0.1))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
              title="Reducir zoom"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-mono px-1.5 text-slate-300">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              id="zoom-in-map-btn"
              onClick={() => setZoomLevel((prev) => Math.min(1.4, prev + 0.1))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
              title="Aumentar zoom"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Map SVG Area */}
      <div className="relative flex-1 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 min-h-[380px] sm:min-h-[460px] p-4 flex items-center justify-center overflow-hidden">
        
        {/* Campus Map SVG */}
        <div
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
          className="transition-transform duration-200 ease-out w-full max-w-[800px] aspect-[4/3] relative select-none"
        >
          <svg
            viewBox="0 0 760 520"
            className="w-full h-full drop-shadow-2xl"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Campus Background terrain */}
            <defs>
              <linearGradient id="grassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#064e3b" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#022c22" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient id="roadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" strokeOpacity="0.4" />
              </pattern>
            </defs>

            {/* Grid & Grass base */}
            <rect x="10" y="10" width="740" height="500" rx="24" fill="url(#grassGrad)" stroke="#1e293b" strokeWidth="2" />
            <rect x="10" y="10" width="740" height="500" rx="24" fill="url(#gridPattern)" />

            {/* Pedestrian Pathways & Campus Roads */}
            {/* Main internal road */}
            <path
              d="M 60 250 L 700 250 M 275 60 L 275 480 M 480 60 L 480 480"
              stroke="#475569"
              strokeWidth="20"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.8"
            />
            <path
              d="M 60 250 L 700 250 M 275 60 L 275 480 M 480 60 L 480 480"
              stroke="#e2e8f0"
              strokeWidth="2"
              strokeDasharray="6 6"
              fill="none"
              opacity="0.5"
            />

            {/* Emergency evacuation arrows if active */}
            {activeEmergency.activo && (
              <g className="animate-pulse">
                {/* Arrow from Torre A to PE-01 */}
                <path d="M 190 220 L 275 250 L 350 400" stroke="#f59e0b" strokeWidth="4" strokeDasharray="8 4" fill="none" />
                {/* Arrow from Torre B to PE-01 */}
                <path d="M 385 210 L 385 400" stroke="#f59e0b" strokeWidth="4" strokeDasharray="8 4" fill="none" />
                {/* Arrow from Torre C to PE-02 */}
                <path d="M 580 230 L 580 400" stroke="#f59e0b" strokeWidth="4" strokeDasharray="8 4" fill="none" />
              </g>
            )}

            {/* Campus Landmark / Plaza Central */}
            <circle cx="380" cy="250" r="36" fill="#0f172a" stroke="#3b82f6" strokeWidth="3" opacity="0.9" />
            <text x="380" y="254" fill="#93c5fd" fontSize="9" fontWeight="bold" textAnchor="middle" letterSpacing="1">
              PLAZA LASALLISTA
            </text>

            {/* Render Zones / Buildings */}
            {displayedZones.map((zone) => {
              const isSelected = zone.id === selectedZoneId;
              const isTeacherHere = zone.id === teacherLocationZoneId;
              const zoneColor = getZoneOccupancyColor(zone);

              if (zone.tipo === 'punto_encuentro') {
                return (
                  <g
                    key={zone.id}
                    id={`map-zone-${zone.id}`}
                    onClick={() => onSelectZone(zone.id)}
                    className="cursor-pointer transition-all duration-200"
                  >
                    {/* Safe Zone Boundary */}
                    <rect
                      x={zone.coordenadas.svgX}
                      y={zone.coordenadas.svgY}
                      width={zone.coordenadas.width}
                      height={zone.coordenadas.height}
                      rx="16"
                      fill="#065f46"
                      stroke={isSelected ? '#34d399' : '#10b981'}
                      strokeWidth={isSelected ? 4 : 2}
                      strokeDasharray={isSelected ? 'none' : '4 4'}
                      opacity="0.95"
                    />
                    {/* Assembly Point Icon / Text */}
                    <circle
                      cx={zone.coordenadas.svgX + 24}
                      cy={zone.coordenadas.svgY + zone.coordenadas.height / 2}
                      r="14"
                      fill="#10b981"
                    />
                    <text
                      x={zone.coordenadas.svgX + 24}
                      y={zone.coordenadas.svgY + zone.coordenadas.height / 2 + 4}
                      fill="#ffffff"
                      fontSize="11"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      P.E
                    </text>

                    <text
                      x={zone.coordenadas.svgX + 46}
                      y={zone.coordenadas.svgY + 28}
                      fill="#ecfdf5"
                      fontSize="10"
                      fontWeight="bold"
                    >
                      {zone.codigo}
                    </text>
                    <text
                      x={zone.coordenadas.svgX + 46}
                      y={zone.coordenadas.svgY + 44}
                      fill="#a7f3d0"
                      fontSize="8"
                    >
                      {zone.nombre.split('-')[1] || zone.nombre}
                    </text>
                  </g>
                );
              }

              // Standard Tower / Lab Building
              return (
                <g
                  key={zone.id}
                  id={`map-zone-${zone.id}`}
                  onClick={() => onSelectZone(zone.id)}
                  className="cursor-pointer group"
                >
                  {/* Building shadow / glow */}
                  <rect
                    x={zone.coordenadas.svgX + 4}
                    y={zone.coordenadas.svgY + 6}
                    width={zone.coordenadas.width}
                    height={zone.coordenadas.height}
                    rx="12"
                    fill="#000000"
                    opacity="0.5"
                  />

                  {/* Building Base */}
                  <rect
                    x={zone.coordenadas.svgX}
                    y={zone.coordenadas.svgY}
                    width={zone.coordenadas.width}
                    height={zone.coordenadas.height}
                    rx="12"
                    fill={isSelected ? '#1e293b' : '#0f172a'}
                    stroke={isSelected ? '#60a5fa' : zoneColor}
                    strokeWidth={isSelected ? 3.5 : 2}
                    className="transition-all duration-200 group-hover:stroke-blue-400"
                  />

                  {/* Building Header Banner */}
                  <path
                    d={`M ${zone.coordenadas.svgX} ${zone.coordenadas.svgY + 12} 
                        A 12 12 0 0 1 ${zone.coordenadas.svgX + 12} ${zone.coordenadas.svgY} 
                        L ${zone.coordenadas.svgX + zone.coordenadas.width - 12} ${zone.coordenadas.svgY} 
                        A 12 12 0 0 1 ${zone.coordenadas.svgX + zone.coordenadas.width} ${zone.coordenadas.svgY + 12} 
                        L ${zone.coordenadas.svgX + zone.coordenadas.width} ${zone.coordenadas.svgY + 28} 
                        L ${zone.coordenadas.svgX} ${zone.coordenadas.svgY + 28} Z`}
                    fill={zoneColor}
                    opacity="0.9"
                  />

                  {/* Tower Code Badge */}
                  <text
                    x={zone.coordenadas.svgX + 12}
                    y={zone.coordenadas.svgY + 19}
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="800"
                    letterSpacing="0.5"
                  >
                    {zone.codigo}
                  </text>

                  {/* Floor count tag */}
                  <text
                    x={zone.coordenadas.svgX + zone.coordenadas.width - 10}
                    y={zone.coordenadas.svgY + 19}
                    fill="#ffffff"
                    fontSize="9"
                    fontWeight="600"
                    textAnchor="end"
                    opacity="0.9"
                  >
                    {zone.pisos}P
                  </text>

                  {/* Building Name subtitle */}
                  <text
                    x={zone.coordenadas.svgX + 12}
                    y={zone.coordenadas.svgY + 46}
                    fill="#e2e8f0"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {zone.nombre.split('-')[0].trim()}
                  </text>
                  <text
                    x={zone.coordenadas.svgX + 12}
                    y={zone.coordenadas.svgY + 58}
                    fill="#94a3b8"
                    fontSize="7.5"
                  >
                    {zone.nombre.split('-')[1]?.trim() || ''}
                  </text>

                  {/* Real-time Headcount Pill */}
                  <g>
                    <rect
                      x={zone.coordenadas.svgX + 10}
                      y={zone.coordenadas.svgY + zone.coordenadas.height - 30}
                      width={zone.coordenadas.width - 20}
                      height="20"
                      rx="6"
                      fill={activeEmergency.activo && zone.estudiantesPresentes > 0 ? '#991b1b' : '#1e293b'}
                      stroke={zoneColor}
                      strokeWidth="1"
                    />
                    {/* Live Student Count */}
                    <circle
                      cx={zone.coordenadas.svgX + 22}
                      cy={zone.coordenadas.svgY + zone.coordenadas.height - 20}
                      r="4"
                      fill={zoneColor}
                      className="animate-ping"
                      opacity="0.75"
                    />
                    <circle
                      cx={zone.coordenadas.svgX + 22}
                      cy={zone.coordenadas.svgY + zone.coordenadas.height - 20}
                      r="3"
                      fill={zoneColor}
                    />
                    <text
                      x={zone.coordenadas.svgX + 32}
                      y={zone.coordenadas.svgY + zone.coordenadas.height - 16}
                      fill="#ffffff"
                      fontSize="9"
                      fontWeight="bold"
                    >
                      {zone.estudiantesPresentes} estudiantes
                    </text>
                  </g>

                  {/* Teacher geolocation pin if professor is located here */}
                  {isTeacherHere && (
                    <g className="animate-bounce">
                      <circle
                        cx={zone.coordenadas.svgX + zone.coordenadas.width / 2}
                        cy={zone.coordenadas.svgY - 14}
                        r="14"
                        fill="#3b82f6"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={zone.coordenadas.svgX + zone.coordenadas.width / 2}
                        y={zone.coordenadas.svgY - 9}
                        fill="#ffffff"
                        fontSize="12"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        📍
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Floating Quick Legend */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700 text-white text-[11px] space-y-1.5 shadow-lg max-w-xs pointer-events-auto">
          <div className="font-bold text-slate-300 text-xs flex items-center gap-1.5 pb-1 border-b border-slate-800">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            Convenciones Campus Unilasallista
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            <span className="text-slate-300">Torre A / Aulas (Baja ocupación)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
            <span className="text-slate-300">Torre B / Software (Alta densidad)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span className="text-slate-300">Torre C / Veterinaria (Densidad media)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-slate-300">Puntos de Encuentro Seguros (P.E)</span>
          </div>
        </div>

        {/* Floating Teacher Location Badge */}
        {teacherLocationZoneId && (
          <div className="absolute top-3 right-3 bg-blue-900/90 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full border border-blue-400 shadow-md flex items-center gap-2">
            <Navigation className="w-3.5 h-3.5 text-blue-300 animate-pulse" />
            <span>
              Tu Ubicación: <strong>{zones.find((z) => z.id === teacherLocationZoneId)?.codigo}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Selected Zone Inspector Drawer / Footer */}
      {selectedZone && (
        <div className="p-4 bg-slate-50 border-t border-slate-200 transition-all">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: selectedZone.color }}
                ></span>
                <h4 className="font-bold text-slate-900 text-sm">{selectedZone.nombre}</h4>
                <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-mono">
                  {selectedZone.codigo}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Capacidad: {selectedZone.capacidadMaxima} personas · {selectedZone.pisos} Niveles · Responsable: {selectedZone.responsableBrigada}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs text-center">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Presentes</span>
                <span className="text-base font-extrabold text-blue-600">
                  {selectedZone.estudiantesPresentes}
                </span>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs text-emerald-900">
                <span className="text-[10px] text-emerald-700 font-bold block">PUNTO DE EVACUACIÓN</span>
                <span className="font-semibold">{selectedZone.puntoEncuentroAsignado}</span>
              </div>
            </div>
          </div>

          {/* Active classes inside this zone */}
          <div className="mt-3 pt-3 border-t border-slate-200 text-xs">
            <span className="font-bold text-slate-700 block mb-1.5">
              Clases y Grupos Activos en esta Zona:
            </span>
            <div className="flex flex-wrap gap-2">
              {courses.filter((c) => c.torreId === selectedZone.id).length > 0 ? (
                courses
                  .filter((c) => c.torreId === selectedZone.id)
                  .map((course) => (
                    <div
                      key={course.id}
                      className="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span className="font-bold text-slate-900">{course.nombre}</span>
                      <span className="text-slate-500">({course.salon})</span>
                      <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                        {course.estudiantes.filter((s) => s.estadoAsistencia === 'presente').length} presentes
                      </span>
                    </div>
                  ))
              ) : (
                <span className="text-slate-400 italic">No hay clases registradas en este bloque actualmente.</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
