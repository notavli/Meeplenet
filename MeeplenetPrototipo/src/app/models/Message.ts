export interface Message {
  id?: number;            // ID del mensaje (opcional)
  from: number;
  to: number;
  message: string;
  timestamp: Date;
  read?: boolean;        // Estado de lectura (opcional)
  type?: 'texto' | 'imagen' | 'archivo'; // Tipo de mensaje
}
