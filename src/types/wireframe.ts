export type TabId = 'oggi' | 'albero' | 'archivio' | 'interattivita' | 'profilo';

export type ScreenId =
  // 1. Oggi
  | 'oggi_home'
  | 'oggi_anteprima_1'
  | 'oggi_anteprima_2'
  | 'oggi_conferma'
  | 'oggi_post_salvataggio'
  // 2. Albero genealogico
  | 'albero_home'
  | 'albero_visualizzare'
  | 'albero_creare'
  | 'albero_carica_media'
  | 'albero_promemoria'
  | 'albero_aggiungere'
  | 'albero_calendario'
  | 'albero_modificare'
  | 'albero_conferma'
  // 3. Interattività
  | 'interattivita_home'
  | 'interattivita_giochi'
  | 'interattivita_quiz_svolgere'
  | 'interattivita_sfide_svolgere'
  | 'interattivita_vocabolario'
  | 'interattivita_dizionario'
  | 'interattivita_nuova_parola'
  | 'interattivita_proverbi'
  | 'interattivita_nuovo_proverbio'
  | 'interattivita_completamento'
  | 'interattivita_interviste'
  | 'interattivita_avvio_intervista'
  | 'interattivita_stop_intervista'
  | 'interattivita_riascolta'
  | 'interattivita_aggiornamenti'
  | 'interattivita_conferma'
  // 4. Archivio
  | 'archivio_home'
  | 'archivio_vecchie_foto'
  | 'archivio_ricordo_dettaglio'
  | 'archivio_colonna_sonora'
  | 'archivio_commenti'
  | 'archivio_capsula'
  | 'archivio_capsula_apri'
  | 'archivio_capsula_conferma_lettura'
  | 'archivio_capsula_scrivi'
  | 'archivio_capsula_data'
  | 'archivio_ricettario'
  | 'archivio_ricetta_aggiungere'
  | 'archivio_ricetta_rivedere'
  | 'archivio_recap'
  | 'archivio_recap_video'
  | 'archivio_recap_pdf'
  | 'archivio_conferma'
  // 5. Profilo
  | 'profilo_home'
  | 'profilo_dati_personali'
  | 'profilo_modifica'
  | 'profilo_conferma'
  | 'profilo_dati_interattivita'
  | 'profilo_traguardi'
  | 'profilo_backup';

export interface NavHelpers {
  push: (screen: ScreenId) => void;
  pop: () => void;
  popTo: (screen: ScreenId) => void;
  resetToRoot: () => void;
  replaceRoot: (screen: ScreenId) => void;
}
