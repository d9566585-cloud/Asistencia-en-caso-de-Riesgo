export type UserRole = 'profesor' | 'visor_emergencia' | 'admin';

export type AttendanceStatus = 'presente' | 'ausente' | 'excusa' | 'en_transito';

export type EvacuationStatus = 'en_aula' | 'evacuado' | 'requiere_ayuda' | 'no_localizado';

export type RiskLevel = 'normal' | 'alerta' | 'evacuando' | 'despejado';

export type EmergencyType = 'normal' | 'simulacro_sismo' | 'evacuacion_incendio' | 'alerta_climatica' | 'contingencia_quimica';

export interface Student {
  id: string | number;
  documento: string;
  nombre: string;
  programa: string;
  email: string;
  estadoAsistencia: AttendanceStatus;
  estadoEvacuacion: EvacuationStatus;
  horaRegistro?: string;
  notas?: string;
  contactoEmergencia?: string;
}

export interface CampusZone {
  id: string;
  codigo: string;
  nombre: string;
  tipo: 'torre_academica' | 'laboratorios' | 'bienestar' | 'punto_encuentro';
  pisos: number;
  capacidadMaxima: number;
  estudiantesPresentes: number;
  coordenadas: {
    lat: number;
    lng: number;
    svgX: number;
    svgY: number;
    width: number;
    height: number;
  };
  color: string;
  estadoRiesgo: RiskLevel;
  puntoEncuentroAsignado: string;
  responsableBrigada: string;
}

export interface AcademicCourse {
  id: string;
  codigo: string;
  nombre: string;
  profesor: string;
  profesorEmail: string;
  torreId: string;
  salon: string;
  horario: string;
  fecha: string;
  estudiantes: Student[];
  asistenciaFinalizada: boolean;
  ultimaActualizacion: string;
}

export interface EmergencyEvent {
  activo: boolean;
  tipo: EmergencyType;
  titulo: string;
  descripcion: string;
  horaInicio: string;
  nivelAlerta: 'baja' | 'media' | 'alta' | 'critica';
  puntosEncuentroHabilitados: string[];
}

export interface SystemLog {
  id: string;
  timestamp: string;
  usuario: string;
  rol: UserRole;
  accion: string;
  detalle: string;
  zona?: string;
}
