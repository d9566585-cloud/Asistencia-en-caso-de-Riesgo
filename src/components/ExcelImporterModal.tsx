import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, Download, CheckCircle, AlertCircle, X, Sparkles } from 'lucide-react';
import { Student } from '../types';

interface ExcelImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportStudents: (students: Student[], courseName?: string) => void;
}

export const ExcelImporterModal: React.FC<ExcelImporterModalProps> = ({
  isOpen,
  onClose,
  onImportStudents,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<Student[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setErrorMsg(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (json.length < 2) {
          setErrorMsg('El archivo Excel está vacío o no contiene registros de estudiantes.');
          return;
        }

        // Detect headers
        const headerRow = json[0].map((h: any) => String(h).trim().toLowerCase());
        const idIdx = headerRow.findIndex((h: string) => h.includes('id') || h.includes('#'));
        const docIdx = headerRow.findIndex((h: string) => h.includes('doc') || h.includes('cedula') || h.includes('ident'));
        const nameIdx = headerRow.findIndex((h: string) => h.includes('nom') || h.includes('estudiante') || h.includes('alumno'));
        const progIdx = headerRow.findIndex((h: string) => h.includes('prog') || h.includes('carrera') || h.includes('facultad'));
        const emailIdx = headerRow.findIndex((h: string) => h.includes('mail') || h.includes('correo'));

        const validStudents: Student[] = [];

        for (let i = 1; i < json.length; i++) {
          const row = json[i];
          if (!row || row.length === 0) continue;

          // If headers couldn't be matched by name, fallback to positions: [0: ID, 1: Documento, 2: Nombre, 3: Programa, 4: Email]
          const id = idIdx !== -1 ? row[idIdx] : (row[0] || i);
          const documento = docIdx !== -1 ? String(row[docIdx] || '') : String(row[1] || `1000${i}`);
          const nombre = nameIdx !== -1 ? String(row[nameIdx] || '') : String(row[2] || `Estudiante ${i}`);
          const programa = progIdx !== -1 ? String(row[progIdx] || '') : String(row[3] || 'Ingeniería Informática');
          const email = emailIdx !== -1 ? String(row[emailIdx] || '') : String(row[4] || `estudiante${i}@unilasallista.edu.co`);

          if (nombre && String(nombre).trim().length > 0) {
            validStudents.push({
              id: id || i,
              documento: documento || `100${i}2345`,
              nombre: String(nombre).trim(),
              programa: programa || 'Ingeniería',
              email: email || `${String(nombre).toLowerCase().replace(/\s+/g, '.')}@unilasallista.edu.co`,
              estadoAsistencia: 'presente',
              estadoEvacuacion: 'en_aula',
              horaRegistro: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            });
          }
        }

        if (validStudents.length === 0) {
          setErrorMsg('No se pudieron extraer filas válidas de estudiantes. Revisa el formato.');
        } else {
          setParsedData(validStudents);
        }
      } catch (err) {
        setErrorMsg('Error al leer el archivo Excel/CSV. Asegúrate de que sea un archivo válido.');
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      ['ID', 'Documento', 'Nombre', 'Programa', 'Email'],
      [1, '1001234567', 'Juan Pérez', 'Ingeniería', 'juan.perez@unilasallista.edu.co'],
      [2, '1002345678', 'María Gómez', 'Diseño', 'maria.gomez@unilasallista.edu.co'],
      [3, '1003456789', 'Carlos Ruiz', 'Derecho', 'carlos.ruiz@unilasallista.edu.co'],
      [4, '1004567890', 'Felipe Gómez', 'Ingeniería de Software', 'felipe.gomez@unilasallista.edu.co'],
      [5, '1005678901', 'Valentina Restrepo', 'Ingeniería Informática', 'valentina.restrepo@unilasallista.edu.co'],
    ];

    const ws = XLSX.utils.aoa_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'ListaEstudiantes');
    XLSX.writeFile(wb, 'Plantilla_Asistencia_Unilasallista.xlsx');
  };

  const loadPresetClass = (tipo: 'software' | 'inteligencia' | 'veterinaria') => {
    if (tipo === 'software') {
      const sample: Student[] = [
        { id: 1, documento: '1001234567', nombre: 'Juan Pérez', programa: 'Ingeniería Informática', email: 'juan.perez@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 2, documento: '1002345678', nombre: 'María Gómez', programa: 'Diseño', email: 'maria.gomez@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 3, documento: '1003456789', nombre: 'Carlos Ruiz', programa: 'Derecho', email: 'carlos.ruiz@unilasallista.edu.co', estadoAsistencia: 'ausente', estadoEvacuacion: 'no_localizado' },
        { id: 4, documento: '1004567890', nombre: 'Felipe Gómez', programa: 'Ingeniería de Software', email: 'felipe.gomez@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 5, documento: '1005678901', nombre: 'Valentina Restrepo', programa: 'Ingeniería Informática', email: 'valentina.restrepo@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 6, documento: '1006789012', nombre: 'Santiago Londoño', programa: 'Ingeniería de Software', email: 'santiago.londono@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 7, documento: '1007890123', nombre: 'Camila Ospina', programa: 'Ingeniería Ambiental', email: 'camila.ospina@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
      ];
      setParsedData(sample);
      setFileName('Lista_Institucional_IngSoftware2_2026.xlsx');
    } else if (tipo === 'inteligencia') {
      const sample: Student[] = [
        { id: 1, documento: '1020304050', nombre: 'Alejandro Morales Ríos', programa: 'Ingeniería Informática', email: 'alejandro.morales@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 2, documento: '1020304051', nombre: 'Carolina Zapata Duque', programa: 'Ingeniería Informática', email: 'carolina.zapata@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 3, documento: '1020304052', nombre: 'David Estrada Gil', programa: 'Ingeniería de Software', email: 'david.estrada@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 4, documento: '1020304053', nombre: 'Estefanía Palacio Toro', programa: 'Ingeniería de Software', email: 'estefania.palacio@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 5, documento: '1020304054', nombre: 'Andrés Felipe Morales', programa: 'Ingeniería Informática', email: 'andres.morales@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
      ];
      setParsedData(sample);
      setFileName('Lista_IA_VibeCoding_2026.xlsx');
    } else {
      const sample: Student[] = [
        { id: 1, documento: '1040506070', nombre: 'Juliana Serna Posada', programa: 'Medicina Veterinaria', email: 'juliana.serna@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 2, documento: '1040506071', nombre: 'Lucas Villada Bedoya', programa: 'Zootecnia', email: 'lucas.villada@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 3, documento: '1040506072', nombre: 'Mariana Montoya Rueda', programa: 'Medicina Veterinaria', email: 'mariana.montoya@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
        { id: 4, documento: '1040506073', nombre: 'Felipe Henao Ceballos', programa: 'Zootecnia', email: 'felipe.henao@unilasallista.edu.co', estadoAsistencia: 'presente', estadoEvacuacion: 'en_aula' },
      ];
      setParsedData(sample);
      setFileName('Lista_Medicina_Veterinaria_2026.xlsx');
    }
  };

  const handleConfirmImport = () => {
    if (parsedData.length > 0) {
      onImportStudents(parsedData, fileName.replace(/\.[^/.]+$/, ''));
      onClose();
    }
  };

  return (
    <div id="excel-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div id="excel-modal-content" className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white p-6 relative">
          <button
            id="close-excel-modal-btn"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-emerald-200 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
            <FileSpreadsheet className="w-4 h-4" />
            Consumo de Recurso Excel Institucional
          </div>
          <h3 className="text-2xl font-bold text-white">
            Cargar Lista de Estudiantes (.xlsx / .csv)
          </h3>
          <p className="text-emerald-100 text-xs mt-1">
            Formato oficial esperado: ID, Documento, Nombre, Programa, Email
          </p>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Preset Buttons */}
          <div>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              O carga una lista institucional de prueba:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => loadPresetClass('software')}
                className="p-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-left transition-all text-xs text-blue-900 font-medium flex items-center justify-between"
              >
                <span>💻 Ing. de Software 2</span>
                <span className="text-[10px] bg-blue-200 px-1.5 py-0.5 rounded font-bold">7 est.</span>
              </button>
              <button
                type="button"
                onClick={() => loadPresetClass('inteligencia')}
                className="p-2.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg text-left transition-all text-xs text-purple-900 font-medium flex items-center justify-between"
              >
                <span>🤖 IA & Vibe Coding</span>
                <span className="text-[10px] bg-purple-200 px-1.5 py-0.5 rounded font-bold">5 est.</span>
              </button>
              <button
                type="button"
                onClick={() => loadPresetClass('veterinaria')}
                className="p-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-left transition-all text-xs text-amber-900 font-medium flex items-center justify-between"
              >
                <span>🐾 Med. Veterinaria</span>
                <span className="text-[10px] bg-amber-200 px-1.5 py-0.5 rounded font-bold">4 est.</span>
              </button>
            </div>
          </div>

          {/* Drag & Drop Zone */}
          <div
            id="excel-drop-zone"
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-emerald-500 bg-emerald-50 scale-[1.01]'
                : 'border-slate-300 hover:border-emerald-400 bg-slate-50/60 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx, .xls, .csv"
              className="hidden"
              onChange={handleChange}
            />
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              Arrastra tu archivo Excel aquí o haz clic para seleccionarlo
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Soporta archivos .xlsx, .xls o .csv exportados del sistema institucional
            </p>

            <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-100/60 px-3 py-1 rounded-full font-medium">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Columnas requeridas: ID · Documento · Nombre · Programa · Email
            </div>
          </div>

          {/* Download sample template */}
          <div className="flex items-center justify-between p-3 bg-slate-100 rounded-lg text-xs">
            <span className="text-slate-600">¿No tienes el formato oficial de Unilasallista?</span>
            <button
              type="button"
              id="download-template-btn"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:text-emerald-800 bg-white px-3 py-1.5 rounded-md border border-slate-300 shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar Plantilla Excel
            </button>
          </div>

          {/* Errors */}
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Preview Table if data parsed */}
          {parsedData.length > 0 && (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  {parsedData.length} estudiantes detectados en "{fileName}"
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  Listos para sincronizar
                </span>
              </div>
              <div className="max-h-48 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-semibold sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">ID</th>
                      <th className="p-2.5">Documento</th>
                      <th className="p-2.5">Nombre</th>
                      <th className="p-2.5">Programa</th>
                      <th className="p-2.5">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-sans">
                    {parsedData.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono text-slate-500">{s.id}</td>
                        <td className="p-2.5 font-mono font-medium text-slate-800">{s.documento}</td>
                        <td className="p-2.5 font-bold text-slate-900">{s.nombre}</td>
                        <td className="p-2.5 text-slate-600">{s.programa}</td>
                        <td className="p-2.5 text-slate-500">{s.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:text-slate-900 text-xs font-medium"
          >
            Cancelar
          </button>

          <button
            type="button"
            id="confirm-import-btn"
            disabled={parsedData.length === 0}
            onClick={handleConfirmImport}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
              parsedData.length > 0
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg'
                : 'bg-slate-300 text-slate-500 cursor-not-allowed'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            Cargar Lista a la Clase ({parsedData.length} Estudiantes)
          </button>
        </div>

      </div>
    </div>
  );
};
