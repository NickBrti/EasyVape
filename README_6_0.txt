EASY VAPE 6.0 — BUILD 6003

Questa build include modifiche reali verificabili:
- numero versione visibile nell'intestazione e in fondo all'app;
- cache PWA forzata con nuovo cache-name;
- Gestione dati Atomizzatori con nome, tipo, modifica/rinomina, tag, preferiti e archiviazione;
- conteggio flacone basato sulle letture puff di tutti gli atomizzatori;
- grafici con barre più sottili, tutti i record, apertura sull'ultimo dato;
- pulsante grafico a schermo intero e zoom;
- esportazione CSV;
- nuova modalità Statistiche > Analisi intelligente.

Installazione consigliata su iPhone:
1. eliminare dalla Home la precedente Easy Vape;
2. in Safari aprire il nuovo indirizzo GitHub Pages dopo aver caricato TUTTI questi file;
3. verificare che compaia “v6.0 · build 6003”;
4. aggiungere nuovamente alla schermata Home.

Build 6003: aggiunta eliminazione atomizzatori con conferma, cestino e ripristino.

Build 6003: corretto Aggiorna Centro Controllo e colori distinti Azioni rapide.

Build 6004: aggiunto salvataggio parziale manuale nella sezione Atom > Flacone, con recupero automatico dei campi.

Build 6005: salvataggio automatico universale con debounce per tutti i campi input, select, textarea e contenteditable; supporto checkbox, radio e select multiple; salvataggio immediato alla chiusura, cambio app o perdita di focus; recupero automatico.

Build 6006: migrazione automatica dei record storici. La data della lettura puff viene ricostruita dalla data/ora mattina applicando la soglia delle 05:00. La riparazione parte alla prima apertura e dopo ogni ripristino backup. Grafici, statistiche e filtri usano esclusivamente il giorno svapo canonico. Aggiunto anche il pulsante manuale Ripara dati storici.

Build 6007: corretto il grafico Puff totali giornalieri. La modalità Ogni singolo valore usa soltanto le letture realmente salvate, senza generare automaticamente giorni mancanti con valore zero. Tutto lo storico mostra ora l'intero archivio reale e rispetta i filtri.

Build 6008: il filtro atomizzatore delle Statistiche è ora indipendente dall'atomizzatore aperto nell'app e parte da Tutti gli atomizzatori. Il grafico Puff totali giornalieri usa tutte le letture di Gestione dati, raggruppandole in un solo punto per giorno svapo. Nessun giorno mancante viene creato.

Build 6009: il grafico Puff mostra una barra verticale per ogni lettura reale di Gestione dati, senza raggruppare record con la stessa data. Le barre hanno larghezza fissa, scorrono orizzontalmente e all'apertura il grafico si posiziona automaticamente sull'ultimo valore.

Build 6010: corretta la build 6009. I grafici Panoramica e Puff usano ora realmente lo stesso renderer a barre verticali dei Tank. Ogni lettura di Gestione dati produce una barra; le barre hanno larghezza identica e compatta. Il contenitore viene posizionato più volte sull'ultima barra dopo il completamento del layout. Aggiunto cache-busting per JavaScript e CSS.

Build 6011: tutte le date visualizzate in Altro > Archivio sono state uniformate al formato italiano gg/mm/aaaa, con ora quando disponibile. Il grafico Puff usa soltanto letture complete con mattina e sera valide e differenza positiva; bozze e record incompleti non producono più barre a zero.

Build 6012: continuità automatica dei contatori e delle date tra chiusura e nuova apertura per coil, batteria, tank e flaconi. La lettura puff serale diventa automaticamente il nuovo valore iniziale; la data mattutina resta vuota per non assegnare per errore la nuova lettura alla giornata appena chiusa. L'app si apre direttamente sulla scheda Altro.
