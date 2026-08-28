import React, { useState } from 'react';
import { X, ExternalLink, Award, CheckCircle2, ShieldCheck, Cpu, GitBranch, Terminal, Layers } from 'lucide-react';

interface AcademicActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AcademicActivityModal: React.FC<AcademicActivityModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'entrega' | 'metodologia' | 'evaluacion'>('entrega');

  if (!isOpen) return null;

  return (
    <div id="academic-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div id="academic-modal-content" className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 text-white p-6 sm:p-8 relative">
          <button
            id="close-academic-modal-btn"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            title="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-blue-300 text-xs font-bold uppercase tracking-widest mb-2">
            <Award className="w-4 h-4" />
            Unilasallista · Corporación Universitaria · 2026
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Ingeniería de Software 2: Control de Asistencia & Gestión de Riesgos
          </h2>
          <p className="text-blue-100/90 text-sm mt-1">
            Ruta de proyecto basada en Vibe Coding, Metodología Ágil, DevSecOps y Design Systems con IA
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-2">
          <button
            id="tab-entrega-btn"
            onClick={() => setActiveTab('entrega')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'entrega'
                ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            Entrega del Estudiante (v0)
          </button>
          <button
            id="tab-metodologia-btn"
            onClick={() => setActiveTab('metodologia')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'metodologia'
                ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            Ruta BAD INGENY & DevSecOps
          </button>
          <button
            id="tab-evaluacion-btn"
            onClick={() => setActiveTab('evaluacion')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'evaluacion'
                ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Criterios de Evaluación
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="p-6 sm:p-8 max-h-[70vh] overflow-y-auto">
          {activeTab === 'entrega' && (
            <div className="space-y-6">
              {/* Card visual from prompt */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 relative shadow-sm">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold mb-4">
                  <Cpu className="w-3.5 h-3.5" />
                  Actividad desarrollada con v0 & IA Generativa
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mb-5">
                  <div className="bg-white p-4 rounded-lg border border-slate-200">
                    <span className="text-xs text-slate-500 font-medium uppercase">Asignatura / Facultad</span>
                    <p className="text-base font-bold text-slate-900 mt-0.5">Ingeniería de Software 2</p>
                    <p className="text-xs text-slate-500">Facultad de Ingenierías · 2026</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg border border-slate-200">
                    <span className="text-xs text-slate-500 font-medium uppercase">Tema del Proyecto</span>
                    <p className="text-base font-bold text-slate-900 mt-0.5">Design Systems con IA</p>
                    <p className="text-xs text-slate-500">Control de Asistencia Georreferenciado</p>
                  </div>
                </div>

                <p className="text-slate-700 text-sm leading-relaxed mb-4">
                  Se presenta el resultado de la actividad correspondiente al trabajo con <strong>Design Systems</strong> utilizando la plataforma <strong>v0</strong>, integrado con mapas interactivos de Unilasallista, procesamiento de archivos Excel institucionales, y módulo de protección a la vida ante emergencias.
                </p>

                <div className="bg-blue-50/80 border-l-4 border-blue-600 p-4 rounded-r-lg mb-6">
                  <p className="text-xs font-semibold text-blue-900 uppercase">Objetivo de la Entrega:</p>
                  <p className="text-sm text-blue-950 mt-1">
                    Consulta y visualización del trabajo desarrollado en v0 con mapeo en tiempo real de ubicación de estudiantes en el campus para evacuación segura.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
                  <a
                    id="v0-link-btn"
                    href="https://v0.app/ciincomco-1147/design-systems"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md hover:shadow-lg w-full sm:w-auto justify-center"
                  >
                    <span>🚀 Ver trabajo en v0</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <button
                    id="view-demo-btn"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3 rounded-xl transition-all w-full sm:w-auto justify-center"
                  >
                    <span>Probar Aplicación en Vivo</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </button>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <strong>Principio Institucional:</strong> Este sistema no es solo un gestor de faltas o notas; es una herramienta crítica de asistencia y control de riesgos para salvaguardar vidas y apoyar la toma de decisiones informadas ante situaciones de evacuación en Unilasallista.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'metodologia' && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm mb-3">1</div>
                  <h4 className="font-bold text-slate-900 text-sm">SKILL.md (Competencias)</h4>
                  <p className="text-xs text-slate-600 mt-1">Define habilidades frontend, backend, georreferenciación y gestión de datos de emergencia.</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm mb-3">2</div>
                  <h4 className="font-bold text-slate-900 text-sm">STACK Tecnológico</h4>
                  <p className="text-xs text-slate-600 mt-1">React 19 + TypeScript + Tailwind CSS + Vite + XLSX Parser + Mapas Interactivos SVG/Geo.</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-sm mb-3">3</div>
                  <h4 className="font-bold text-slate-900 text-sm">DOCUMENTA</h4>
                  <p className="text-xs text-slate-600 mt-1">Decisiones arquitectónicas, API endpoints, flujos de evacuación y roles de usuario.</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold text-sm mb-3">4</div>
                  <h4 className="font-bold text-slate-900 text-sm">REQUIREMENTS.txt</h4>
                  <p className="text-xs text-slate-600 mt-1">Requerimientos Funcionales (RF: llamado, Excel, mapas) y No Funcionales (RNF: tiempo real, seguridad).</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm mb-3">5</div>
                  <h4 className="font-bold text-slate-900 text-sm">README.md</h4>
                  <p className="text-xs text-slate-600 mt-1">Guía integral del proyecto, manual de instalación, roles y ejecución en contenedores Cloud.</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold text-sm mb-3">
                    <GitBranch className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">DevSecOps & CI/CD</h4>
                  <p className="text-xs text-slate-600 mt-1">Integración continua, validación de esquemas, feedback en tiempo real y despliegue seguro.</p>
                </div>
              </div>

              <div className="bg-slate-900 text-slate-200 p-4 rounded-xl font-mono text-xs overflow-x-auto">
                <div className="flex items-center gap-2 text-slate-400 mb-2 font-sans font-semibold">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  Arquitectura del Flujo de Datos en Tiempo Real
                </div>
                <p className="text-slate-300">
                  [Excel Institucional] ➔ [Parser XLSX en Frontend] ➔ [Validación de Esquema Estudiantes]<br />
                  ➔ [Profesor pasa lista con Geolocalización] ➔ [Sincronización Inmediata con Centro de Riesgos]<br />
                  ➔ [Mapeo de Torres A/B/C/D con Conteo de Ocupación] ➔ [Visor de Emergencia & Brigadistas]
                </p>
              </div>
            </div>
          )}

          {activeTab === 'evaluacion' && (
            <div className="space-y-4">
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {[
                  {
                    item: '1. Cumplimiento de requerimientos',
                    desc: 'Llamado de lista interactivo, importación Excel, roles de profesor/visor/admin y mapa georreferenciado.',
                    stars: '⭐⭐⭐⭐⭐',
                  },
                  {
                    item: '2. Calidad del código y arquitectura',
                    desc: 'TypeScript estricto, React 19 modular, Tailwind CSS responsivo y tipado robusto.',
                    stars: '⭐⭐⭐⭐⭐',
                  },
                  {
                    item: '3. Documentación (Bad Ingeny / Vibe Coding)',
                    desc: 'Estructura clara de requisitos, modelo de datos y flujos de usuario.',
                    stars: '⭐⭐⭐⭐⭐',
                  },
                  {
                    item: '4. Funcionalidad en tiempo real',
                    desc: 'Actualización instantánea de aforo por torre, alertas y estado de evacuación.',
                    stars: '⭐⭐⭐⭐⭐',
                  },
                  {
                    item: '5. Mapeo y georreferenciación',
                    desc: 'Mapa del campus Unilasallista con torres A, B, C, D, laboratorios y puntos de encuentro.',
                    stars: '⭐⭐⭐⭐⭐',
                  },
                  {
                    item: '6. Presentación y despliegue',
                    desc: 'Experiencia de usuario de nivel profesional lista para producción.',
                    stars: '⭐⭐⭐⭐⭐',
                  },
                ].map((crit, idx) => (
                  <div key={idx} className="p-4 bg-white hover:bg-slate-50 flex items-center justify-between gap-4">
                    <div>
                      <h5 className="text-sm font-bold text-slate-900">{crit.item}</h5>
                      <p className="text-xs text-slate-500 mt-0.5">{crit.desc}</p>
                    </div>
                    <div className="text-amber-500 text-sm whitespace-nowrap">{crit.stars}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">Entrega Académica · Unilasallista 2026</span>
          <button
            id="close-modal-footer-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Entendido / Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
