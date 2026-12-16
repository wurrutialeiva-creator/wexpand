export type Tarjeta = {
  id: string;
  slug: string;
  categoria: string;
  plantilla: string;
  destinatario: string;
  mensaje: string;
  con_musica: boolean;
  musica_url: string | null;
  vistas_actuales: number;
  max_vistas: number;
  sin_logo: boolean;
  created_at: string;
};

/** Datos mínimos que necesita una escena para dibujarse. */
export type CardData = {
  destinatario: string;
  mensaje: string;
};
