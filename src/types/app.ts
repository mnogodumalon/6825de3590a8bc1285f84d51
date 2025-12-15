// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Briefe {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    brief_nummer?: number;
    brief_titel?: string;
    brief_kommentar?: string;
  };
}

export interface Uebungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    uebung_brief?: string; // applookup -> URL zu 'Briefe' Record
    uebung_typ?: 'verstaendnisfrage' | 'uebersetzung' | 'diskussion' | 'freitext';
    uebung_text?: string;
    uebung_hinweis?: string;
  };
}

export interface SenecaUebungsheft {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    hintergrund_farbe_1_hell?: string;
    hintergrund_farbe_2_hell?: string;
    hintergrund_bild_hell?: string;
    dummy?: string;
    app_id?: string;
    beschriftung?: string;
    icon?: string;
    beschreibung?: string;
    parameter_identifizierer?: string;
    parameter_ist_pflichtfeld?: boolean;
    title?: string;
    target?: string;
    url?: string;
    breite_mobil2?: number;
    breite_tablet?: number;
    spalte_tablet?: number;
    hoehe_desktop?: number;
    hoehe_widescreen?: number;
    hoehe_fullhd?: number;
    spalte_fullhd?: number;
    darstellung?: 'karte' | 'titel';
    text_farbe_hell?: string;
    template?: string;
    breite_widescreen?: number;
    breite_fullhd?: number;
    hintergrund?: 'einfache_farbe' | 'linearer_farbverlauf' | 'kreisfoermiger_farbverlauf' | 'bild';
    text_farbe_dunkel?: string;
    hintergrund_farbe_1_dunkel?: string;
    hintergrund_farbe_2_dunkel?: string;
    hintergrund_bild_dunkel?: string;
    css_class?: string;
    uebergeordnetes_panel?: string; // applookup -> URL zu 'SenecaUebungsheft' Record
    reihenfolge?: number;
    spalte_mobil2?: number;
    hoehe_mobil2?: number;
    hoehe_tablet?: number;
    spalte_desktop?: number;
    breite_tablet2?: number;
    spalte_widescreen?: number;
  };
}

export interface Loesungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    loesung_uebung?: string; // applookup -> URL zu 'Uebungen' Record
    loesung_text?: string;
    loesung_kommentar?: string;
  };
}

export const APP_IDS = {
  BRIEFE: '6825de1b20069498f6b60888',
  UEBUNGEN: '6825de1fd39ac5676747ae19',
  SENECA_UEBUNGSHEFT: '6825de3595ef475dd6f958ff',
  LOESUNGEN: '6825de2080bcced770401744',
} as const;

// Helper Types for creating new records
export type CreateBriefe = Briefe['fields'];
export type CreateUebungen = Uebungen['fields'];
export type CreateSenecaUebungsheft = SenecaUebungsheft['fields'];
export type CreateLoesungen = Loesungen['fields'];