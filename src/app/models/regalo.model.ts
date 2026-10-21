export interface Regalo {
  id?: string;
  nombres: string;          // Ej: "Juan y María"
  fechaAniversario: string; // Ej: "2023-02-14"
  musicaUrl: string;        // Link o archivo MP3 de la canción
  fotos: string[];          // Lista de URLs de sus fotos
  dedicatoria: string;      // Mensaje especial
  creadoEn?: Date;
}