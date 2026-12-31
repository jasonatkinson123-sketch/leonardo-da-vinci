// Idiomatic Italian readings, clues and answers, keyed by the same stable IDs
// used for the English edition. Each choice keeps its original a/b/c ID.
const stopText={
'welcome-foyer':[
'Un caloroso benvenuto','Biglietto d’imbarco','Un ricordo color avorio e oro, creato per questo viaggio.',
'Cerca il biglietto color avorio accanto al passaggio centrale.',
'Il vestibolo di prima classe','Particolari descritti dalle riviste dell’epoca.',
'Fermati un momento sotto le luci del vestibolo. Le pareti erano rivestite di palissandro. Qui si trovavano gli uffici del commissario di bordo, a cui i passeggeri potevano rivolgersi per le loro necessità. C’era anche un negozio. Osserva i toni caldi del legno. Il biglietto che hai raccolto è un ricordo creato per questo viaggio.'],
'table-at-capri':[
'Un tavolo al Capri','Menù del ristorante','Un ricordo della cucina di bordo.',
'Cerca il grande menù ripiegato nella sala del ristorante.',
'A tavola sulla Leonardo da Vinci','Il nome del ristorante è documentato. Il menù del commiato proviene da un altro documento, che non indica la classe.',
'I tavoli apparecchiati invitano a pranzare con calma. Il ristorante di prima classe si chiamava Capri. Che cosa si mangiava a bordo? Nel menù della cena di commiato del novembre 1961 troviamo persino il Baked Alaska, un dolce di gelato e meringa. Quel menù non indica la classe a cui era riservata la cena.'],
'art-and-ash':[
'L’arte del salotto','Opuscolo illustrato','Un piccolo omaggio agli interni della nave.',
'Cerca l’opuscolo illustrato accanto al passaggio centrale.',
'Dal pavimento al soffitto','Le fonti riportano i materiali usati e il modo in cui furono assegnati gli incarichi.',
'Dalle poltrone, alza lo sguardo verso il soffitto. Nel bar di prima classe era di frassino chiaro, con luci di vetro incassate. I progettisti degli interni furono scelti attraverso un concorso. L’opuscolo illustrato ricorda la cura dedicata a ogni dettaglio. Prenditi un momento per ammirare i colori e le proporzioni della sala.'],
'news-at-sea':[
'Una pagina in alto mare','Cartolina della sala di lettura','Una cartolina con il transatlantico in navigazione.',
'Cerca la cartolina con la nave accanto agli scrittoi della sala di lettura.',
'Notizie da terra','La tipografia compare in un filmato d’epoca. Non si conosce l’anno esatto delle riprese.',
'Osserva i libri e gli scrittoi della sala. Anche in mezzo all’Atlantico arrivavano le notizie da terra. Una telescrivente riceveva a bordo un’edizione del Corriere della Sera. In un filmato d’epoca si vede la tipografia della nave, dove si stampavano i menù e un giornale. La cartolina ricorda questo legame con chi era rimasto a casa.'],
'small-comforts':[
'Le comodità della cabina','Chiave della cabina','Una chiave decorativa creata per il viaggio.',
'Cerca la grande chiave d’ottone vicino all’ingresso della cabina.',
'Le piccole abitudini di ogni giorno','I servizi di bordo sono documentati. Questa cabina è una ricostruzione indicativa.',
'Fermati a osservare la semplicità degli arredi. Le riviste dell’epoca raccontavano che a bordo della Leonardo da Vinci c’era l’aria condizionata. E per un taglio di capelli si poteva scegliere fra ben tre saloni da barbiere. La chiave che porti con te è stata creata apposta per questa visita.'],
'portofino-pause':[
'Una sosta a Portofino','Cartolina di Portofino','Un ricordo della veranda affacciata sulla terrazza della piscina.',
'Cerca la cartolina blu e avorio vicino al passaggio centrale della veranda.',
'Un angolo di Riviera','L’archivio fotografico di Genova documenta il nome della veranda, la classe e il progettista.',
'Da qui puoi vedere sia la sala al riparo dal vento sia la terrazza all’aperto. Portofino era il nome della veranda riservata alla classe cabina. La progettò l’architetto Matteo Longoni. La tua cartolina ricorda questa sosta fra le sale della nave e l’aria di mare. Goditi il panorama.'],
'a-view-from-the-bridge':[
'Dalla plancia di comando','Bussola di bordo','Una bussola in ricordo della visita alla plancia.',
'Cerca la bussola rotonda dietro la ruota del timone.',
'Come si teneva la rotta','Queste scene compaiono in un filmato d’epoca. Non si conosce l’anno esatto delle riprese.',
'Guarda il mare attraverso i finestrini della plancia, poi osserva gli strumenti. In un filmato d’epoca si vede il comandante usare il sestante. Si vede anche il telegrafo di macchina, con cui si comunicava alla sala macchine quanta potenza occorreva. Conserva la bussola come ricordo di questa vista sull’oceano.'],
'open-sea-finale':[
'Il mare aperto','Gagliardetto della nave','L’ultimo ricordo della tua passeggiata a bordo.',
'Cerca il gagliardetto blu lungo il passaggio che porta alla piscina.',
'Terrazze sull’oceano','La disposizione delle terrazze segue il piano dell’ottobre 1959. Il numero delle piscine proviene dalla descrizione della raccolta d’archivio.',
'Trova un posto comodo vicino alla piscina e guarda il mare. Il piano della nave mostra a poppa tre terrazze a gradoni, ciascuna con la sua piscina, una per ogni classe. In tutto c’erano cinque piscine, due delle quali riservate ai bambini. Con il gagliardetto hai raccolto l’ultimo ricordo. Puoi restare qui a guardare la luce che cambia sull’oceano.']
};
const questions={
'foyer-wood':['Quale legno rivestiva le pareti del vestibolo di prima classe?','Quercia','Palissandro','Frassino','Cerca il legno dalle venature rossastre. Il suo nome inizia per P.','Alle pareti di palissandro si abbinava un pavimento in gomma color senape.'],
'foyer-service':['Che cosa si trovava nel vestibolo?','Gli uffici del commissario di bordo','La sala di controllo delle macchine','La piscina','Pensa all’ufficio che assisteva i passeggeri.','Qui si trovavano gli uffici del commissario e il negozio di bordo.'],
'capri-name':['Come si chiamava il ristorante di prima classe?','Portofino','Tivoli','Capri','Il nome ha cinque lettere e comincia per C.','Il ristorante di prima classe si chiamava Capri.'],
'capri-dessert':['Quale dolce compare nel menù del commiato che abbiamo ricordato?','Crumble di mele','Baked Alaska','Crème caramel','Il nome del dolce ricorda uno stato americano molto freddo.','Il Baked Alaska compare nel menù del 15 novembre 1961.'],
'bar-ceiling':['Di che legno era il soffitto del bar di prima classe?','Frassino','Palissandro','Quercia','È un legno chiaro e il suo nome inizia per F.','Nel soffitto di frassino erano incassate luci di vetro.'],
'design-commissions':['Come furono scelti i progettisti degli interni?','Con il voto dei passeggeri','Per sorteggio','Con un concorso','I progettisti presentarono i loro lavori a una gara.','Gli incarichi per gli interni furono assegnati con un concorso.'],
'news-arrival':['Come arrivava a bordo il testo del giornale?','Solo al porto successivo','Con la telescrivente','Tramite i diari dei passeggeri','Era una macchina che scriveva a distanza. Il nome comincia con «tele».','Una telescrivente riceveva un’edizione del Corriere della Sera.'],
'printshop-work':['Che cosa stampava la tipografia di bordo?','Menù e un giornale','Biglietti ferroviari','Moduli di prenotazione per alberghi','Pensa alle pagine che servivano per scegliere il pranzo e leggere le notizie.','Nel filmato si vede la stampa dei menù e di un giornale a bordo.'],
'cabin-comfort':['Che cosa manteneva freschi gli ambienti della nave?','Solo le porte aperte','Solo il riscaldamento','L’aria condizionata','Era un impianto che rinfrescava l’aria nelle sale.','Le riviste dell’epoca descrivevano la Leonardo da Vinci come una nave dotata di aria condizionata.'],
'daily-service':['Quale servizio era disponibile a bordo?','Una stazione ferroviaria','Saloni da barbiere','Un autonoleggio','I passeggeri potevano farsi tagliare i capelli.','La nave disponeva di tre saloni da barbiere.'],
'portofino-class':['A quale classe era riservata la Veranda Portofino?','Classe cabina','Prima classe','Classe turistica','Il suo nome ricorda la stanza in cui si dorme a bordo.','Portofino era la veranda della classe cabina.'],
'portofino-room':['Che cos’era Portofino su questa nave?','La plancia di comando','Il ristorante principale','Una veranda al riparo dal vento','Pensa a un posto riparato dove sedersi vicino al ponte all’aperto.','La Veranda Portofino si affacciava sulla terrazza della piscina di classe cabina.'],
'bridge-sight':['Quale strumento usa il comandante nel filmato?','Una macchina da scrivere','Un sestante','Un barometro','È uno strumento di navigazione che inizia per S.','Il filmato mostra il comandante mentre usa un sestante.'],
'bridge-orders':['Che cosa si comunicava con il telegrafo di macchina?','La potenza richiesta ai motori','Le prenotazioni per la cena','I saluti dei passeggeri','Il messaggio riguardava la propulsione della nave.','Dalla plancia si indicava alla sala macchine quanta potenza occorreva.'],
'pool-terraces':['Quante terrazze principali con piscina c’erano a poppa?','Una','Quattro','Tre','Contane una per la prima classe, una per la classe cabina e una per la classe turistica.','Le piscine principali erano disposte su tre terrazze a gradoni a poppa.'],
'smaller-pools':['A chi erano riservate due delle cinque piscine?','Agli ufficiali','Ai bambini','Agli istruttori di tuffi','Erano per i passeggeri più piccoli.','Due delle cinque piscine erano riservate ai bambini.']
};
export function translateStops(stops){
  return stops.map(s=>{
    const data=stopText[s.id];if(!data)return s;
    const [title,name,description,lookFor,heading,context,intro]=data;
    return {...s,title,souvenir:{...s.souvenir,name,description},lookFor,intro,reading:{...s.reading,title:heading,context},
      questions:s.questions.map(q=>{
        const data=questions[q.id];if(!data)return q;
        const [prompt,a,b,c,hint,explanation]=data;
        return {...q,prompt,hint,explanation,choices:q.choices.map(ch=>({...ch,text:({a,b,c})[ch.id]||ch.text}))};
      })};
  });
}

const categories={Layout:'A bordo',Design:'Architettura',Engineering:'Tecnica','Life aboard':'Vita di bordo',Art:'Arte',Origins:'Le origini',Archives:'Archivi',Dining:'A tavola',Navigation:'Navigazione'};
const contexts={
'October 1959 pre-service passenger plan':'Piano dei ponti dell’ottobre 1959, prima dell’entrata in servizio',
'Shipboard design · precise room location unconfirmed':'Arredi di bordo · Posizione esatta della sala non accertata',
'Period film · exact filming year unconfirmed':'Filmato d’epoca · Anno delle riprese non accertato',
'The photograph is dated only to the 1960s.':'La fotografia risale agli anni Sessanta. Si ignora l’anno esatto.',
'A documented shipboard amenity; its exact position is not recreated here.':'Il locale è documentato, ma la sua posizione nella ricostruzione è indicativa.',
'Archival example · class unconfirmed':'Documento d’archivio · Classe non accertata',
'First-class menu · 2 July 1963':'Menù di prima classe · 2 luglio 1963',
'First-class menu · 1 July 1963':'Menù di prima classe · 1° luglio 1963',
'3 September 1960 · class unconfirmed · archival example':'3 settembre 1960 · Classe non accertata · Documento d’archivio',
'7 July 1961 · class unconfirmed · archival example':'7 luglio 1961 · Classe non accertata · Documento d’archivio',
'15 November 1961 · class unconfirmed · archival example':'15 novembre 1961 · Classe non accertata · Documento d’archivio'
};
const stories={
'three-classes':['Tre classi','Il piano della nave distingue la prima classe, la classe cabina e la classe turistica. Ognuna aveva il suo ristorante e i suoi saloni.'],
'stepped-pools':['Piscine a gradoni','A poppa, le piscine scendevano a gradoni. La prima classe aveva la sua sul ponte Lido, la classe cabina sul ponte Lance e la classe turistica sul ponte Passeggiata.'],
'enclosed-promenades':['Una passeggiata al riparo','Lungo le sale comuni del ponte Passeggiata, le verande chiuse permettevano di camminare al riparo dal vento e dalla pioggia dell’Atlantico.'],
'theatre-ballroom':['Due sale per lo spettacolo','Sul piano dei ponti si distinguono la sala degli spettacoli e la sala delle feste di prima classe. Si poteva assistere a uno spettacolo in una sala e ballare nell’altra.'],
'reading-cards':['Letture e partite a carte','Vicino ai saloni di prima classe, ai due lati del passaggio centrale, c’erano una sala per leggere e scrivere e una per le partite a carte.'],
'chapel-placement':['Una cappella raccolta','Sul piano della nave si vede una cappella lungo l’asse centrale, verso prua rispetto al vestibolo di prima classe. Si trovava un ponte sotto le sale della Passeggiata.'],
'tourist-dining-deck':['A tavola sul ponte inferiore','Il ristorante di classe turistica si trovava a poppa, sul ponte Superiore. Il salone era al piano di sopra, separato dalla sala da pranzo.'],
'belvedere-tennis':['Tennis in alto mare','Il Belvedere era il ponte più alto a disposizione dei passeggeri. A prua, sopra i saloni, si poteva giocare a tennis all’aperto.'],
'ballroom-lattice':['Un soffitto di mogano','Nella sala da ballo di prima classe, alzando gli occhi si vedeva un graticcio di mogano. Le riviste dell’epoca sottolineavano la cura dedicata ai soffitti della nave.'],
'first-bar-ash':['Frassino chiaro','Nel bar di prima classe, gli architetti Amedeo Luccichenti e Vincenzo Monaco crearono un ambiente di gusto nautico, con un soffitto di frassino e luci di vetro incassate.'],
'cabin-bar-hull':['Come dentro uno scafo','Il bancone del bar di classe cabina ricordava le coste di uno scafo. Il soffitto era a griglia di frassino, le sedute in pelle blu e le pareti di padouk rosso.'],
'cabin-dining-colors':['I colori del ristorante','Nel ristorante di classe cabina progettato da Nino Zoncada, al soffitto di metallo chiaro si abbinavano rivestimenti gialli, verde oliva e verde acqua.'],
'foyer-materials':['Palissandro e luce','Nel vestibolo di prima classe, il pavimento in gomma color senape faceva risaltare le pareti di palissandro. Tre ampi incassi luminosi nel soffitto schiarivano i toni scuri del legno.'],
'purser-shop':['Le commissioni di ogni giorno','Nel vestibolo di prima classe, oltre ad ammirare lo scalone, si poteva fare un acquisto nel negozio della nave o rivolgersi agli uffici del commissario di bordo.'],
'air-conditioning':['Al fresco nelle sale','Le cronache dell’epoca presentavano la Leonardo da Vinci come una nave dotata di aria condizionata, una comodità moderna molto apprezzata nelle lunghe traversate.'],
'children-pools':['Un tuffo per i più piccoli','La nave aveva cinque piscine. Due erano riservate ai bambini. Le altre tre erano destinate agli adulti, una per ogni classe.'],
'hospital-aboard':['Un ospedale in mare','A bordo c’era un ospedale con sala operatoria e attrezzature per la radiologia. Durante la traversata dell’Atlantico occorreva poter assistere i passeggeri anche lontano da terra.'],
'gym-physiotherapy':['Tenersi in forma','Oltre ai ponti all’aperto, i passeggeri avevano a disposizione una palestra e locali per i trattamenti di fisioterapia.'],
'barber-shops':['Un salto dal barbiere','Per tagliarsi i capelli non occorreva aspettare lo scalo successivo. Tra i servizi della nave figuravano tre saloni da barbiere.'],
'news-by-teletype':['Notizie da terra','Grazie a una telescrivente, a bordo arrivava un’edizione del Corriere della Sera. Anche nel mezzo della traversata si poteva sapere che cosa accadeva a terra.'],
'design-competition':['Un concorso per gli interni','I progettisti degli interni furono scelti per concorso. A Monaco e Luccichenti toccarono i saloni principali, le sale da ballo e i bar della prima classe e della classe cabina.'],
'spacal-panel':['Città allo specchio','A decorare il ristorante di classe cabina c’era un grande pannello di Luigi Spacal. L’artista lo aveva intitolato «Città allo specchio».'],
'foyer-designer':['Nino Zoncada','Nino Zoncada progettò il vestibolo d’ingresso e lo scalone. L’archivio fotografico di Genova conserva una delle prime immagini di questo luogo di accoglienza.'],
'leonardo-portrait':['Un ritratto di Leonardo','Vicino allo scalone d’ingresso si trovava un ritratto di Leonardo da Vinci, opera di Marino Mazzacurati. La scheda della fotografia del museo identifica anche un’opera di Enrico Paulucci dietro la scala.'],
'genoa-building':['Una nave nata a Genova','La Leonardo da Vinci fu costruita a Genova, nei cantieri Ansaldo di Sestri Ponente. Fu commissionata per prendere il posto dell’Andrea Doria dopo il naufragio.'],
'cresta-negatives':['Le sale su lastre di vetro','Il fotografo Erminio Cresta riprese gli interni della nave su negativi di vetro. Le sue fotografie d’epoca si conservano oggi nell’archivio fotografico del Comune di Genova.'],
'portofino-architect':['Matteo Longoni','La Veranda Portofino fu progettata dall’architetto Matteo Longoni. La scheda del museo descrive una parete decorata di fronte alle vetrate.'],
'portofino-name':['Un nome della Riviera','Portofino era il nome della veranda di classe cabina. La scheda di una fotografia d’epoca, conservata nell’archivio fotografico del Comune di Genova, ne indica il nome e la classe.'],
'atlantico-team':['Salone Atlantico','Giulio Minoletti, Mario Tevarotto ed Eugenio Gentili progettarono il Salone Atlantico. Una fotografia di Erminio Cresta ci mostra come si presentava questo luogo di ritrovo.'],
'capri-name':['Ristorante Capri','Il ristorante di prima classe si chiamava Capri. Una fotografia d’epoca conservata a Genova ne documenta le sculture e la scheda d’archivio ne riporta il nome.'],
'mascherini-ensemble':['Figure in bronzo','Marcello Mascherini creò tre grandi opere in bronzo per il ristorante di prima classe. «La Notte», «Fauno con gallo» e «Gioia di vivere» risalgono al 1960.'],
'vestale-doorways':['Sculture alle porte','Nel ristorante di prima classe, due figure di Vestale in bronzo di Marcello Mascherini nascondevano alla vista le porte girevoli che davano accesso alle cucine.'],
'abstract-art':['Arte italiana moderna','Giulio Carlo Argan coordinò la decorazione della nave. Il museo ricorda fra gli artisti Giuseppe Capogrossi, Bruno Munari, Emilio Vedova e Giuseppe Santomaso.'],
'sextant-navigation':['Una misura con il sestante','In un filmato d’epoca si vede il comandante usare il sestante per stabilire la rotta della nave.'],
'engine-telegraph':['Ordini alla sala macchine','Durante la visita filmata alla plancia si vede come il telegrafo di macchina trasmetteva alla sala macchine la richiesta di potenza.'],
'radar-watch':['Lo sguardo sull’orizzonte','Fra gli strumenti di navigazione mostrati nel filmato si distinguono uno schermo radar e un’antenna rotante.'],
'steam-propulsion':['La forza del vapore','Il filmato segue il percorso del vapore dalle caldaie alimentate a olio combustibile fino alle turbine che azionavano le eliche.'],
'lifeboat-drill':['Un’esercitazione di bordo','Il filmato d’epoca mostra i passeggeri riuniti accanto alle lance di salvataggio per un’esercitazione di emergenza.'],
'deck-games':['Giochi a bordo','Nel filmato d’epoca si vedono i passeggeri giocare a ping-pong e a shuffleboard, il gioco dei dischi che si fanno scivolare sul ponte.'],
'ship-printshop':['Fresco di stampa','Un filmato d’epoca ci porta nella tipografia della nave, dove si stampavano i menù e un giornale.'],
'gibraltar-passage':['Verso il Mediterraneo','Nella traversata ripresa dal filmato, la nave passa da Gibilterra e lascia l’Atlantico per entrare nel Mediterraneo, diretta a Genova.'],
'maiden-departure':['La partenza da Genova','La rivista dell’Ansaldo documenta la partenza da Genova della Leonardo da Vinci per il viaggio inaugurale, il 30 giugno 1960. La fotografia della partenza apparve in copertina.'],
'first-open-sea':['Verso il mare aperto','La copertina della rivista dell’Ansaldo del maggio 1960 mostra la nave che lascia il cantiere di Sestri per il mare aperto. Era il 9 maggio, durante il periodo delle prove.'],
'mast-funnel-installation':['Il profilo della nave','Nel gennaio 1960 la rivista del cantiere pubblicò le immagini dell’albero appena montato e del fumaiolo sollevato a bordo. La nave cominciava ad assumere il suo profilo caratteristico.'],
'boiler-lift':['Un carico di 95 tonnellate','Una foto pubblicata nel 1959 dalla rivista del cantiere mostra l’imbarco di una caldaia da 95 tonnellate, destinata all’impianto a vapore della Leonardo da Vinci.'],
'sound-system':['I suoni di bordo','Nel novembre 1960 la rivista del cantiere dedicò un articolo all’impianto di diffusione sonora installato sul transatlantico.'],
'single-first-cabin':['Una cabina per una persona','In prima classe c’erano anche cabine esterne con un letto singolo. Una fotografia d’archivio degli anni Sessanta ne conserva l’immagine.'],
'tivoli-name':['Ristorante Tivoli','Una fotografia degli anni Sessanta identifica il ristorante di classe cabina con il nome di Tivoli. Anche qui, come in prima classe, il ristorante aveva un nome proprio.'],
'cabin-reading-room':['Leggere in classe cabina','L’inventario fotografico documenta una sala di lettura e scrittura anche per la classe cabina. Chi cercava tranquillità aveva un posto tutto suo, lontano dai saloni.'],
'surviving-yard-plans':['I disegni del cantiere','Una raccolta di diciotto tavole conserva documenti originali del cantiere, fra cui sezioni dello scafo e piani dei singoli ponti. Potrebbero servire a ricostruire la nave con maggiore precisione.'],
'menu-bilingual':['Un menù in due lingue','Nel menù del pranzo del settembre 1960, i passeggeri potevano leggere gli stessi piatti in due colonne affiancate, una in italiano e l’altra in inglese.'],
'menu-chef-sequence':['Il consiglio dello chef','Il riquadro centrale del menù del settembre 1960 suggerisce un pasto completo, che si conclude con dolce, frutta e caffè.'],
'menu-order-grill':['Cottura al momento','Per i piatti alla griglia il menù del pranzo del settembre 1960 indicava un’attesa di quindici o venti minuti.'],
'menu-diet-service':['Rivolgersi al maître','Sul menù del pranzo del settembre 1960 si invitavano i passeggeri con particolari esigenze alimentari a rivolgersi al capo cameriere.'],
'menu-gala-buffet':['E dopo, il buffet','Dopo le portate principali, il menù di gala del luglio 1961 elenca un buffet freddo con arrosti, pollame, insalate e altre preparazioni salate.'],
'menu-farewell':['La cena dell’arrivederci','Sul menù del novembre 1961 compare il nome del comandante Mario Crepaz. Alla cena di commiato seguiva un buffet freddo. La classe non è indicata.'],
'menu-regional-recipes':['Le ricette regionali','Nel menù di prima classe del 2 luglio 1963, accanto ai nomi dei piatti si descrive anche come si preparavano due specialità regionali. Così i passeggeri potevano conoscere il ripieno dei cannelloni e degli involtini di manzo.'],
'menu-summary-luncheon-1960-09-03':['Un pranzo dei primi mesi','Dalla stracciatella alla romana alla torta al limone, il menù del pranzo presentava le pietanze sia in italiano sia in inglese.'],
'menu-summary-gala-1961-07-07':['Una cena di gala','Vichyssoise fredda, medaglioni d’aragosta e torta Amicizia figurano nel menù di gala, insieme a un buffet freddo.'],
'menu-summary-farewell-1961-11-15':['Una cena di commiato','A cena furono proposti tortellini in brodo di cappone, costolette d’agnello, ponce alla romana e Baked Alaska.'],
'menu-summary-luncheon-1963-07-01':['Un pranzo internazionale','Nel menù del pranzo di prima classe, accanto al risotto all’ambrosiana troviamo la zuppa americana Philadelphia Pepper Pot e la torta al cioccolato.'],
'menu-summary-luncheon-1963-07-02':['Le regioni a tavola','Il menù descriveva il ripieno dei cannelloni alla sorrentina e degli involtini di manzo. Fra i dolci figurava la torta di mele.']
};
const cresta='Fotografia di Erminio Cresta, circa 1960–1964.';
const printed='Fotografia del menù originale.';
const nypl='Raccolta della New York Public Library. Scansione disponibile su The Menu Museum.';
const references={
plan1959:['Piano dei ponti della compagnia Italia','Opuscolo di ottobre, precedente all’entrata in servizio.'],
interiors1960:['Interiors, settembre 1960','Pagine 148–151 della rivista.'],
ansaldoCollection:['Fondazione Ansaldo · Leonardo da Vinci','Descrizione della raccolta. Interni e servizi nei primi anni di navigazione.'],
foyerPhoto:['Musei di Genova · Vestibolo d’ingresso',cresta],
portofinoDesign:['Musei di Genova · Veranda Portofino',cresta],
portofinoClass:['Musei di Genova · Portofino in classe cabina','Fotografia dei primi anni di navigazione. La scheda identifica la classe cabina.'],
salonePhoto:['Musei di Genova · Salone Atlantico',cresta],
capriPhoto:['Musei di Genova · Ristorante Capri','Fotografia dei primi anni della nave. La scheda indica il periodo 1958–1964.'],
mascheriniArchive:['Archivio Marcello Mascherini','Archivio dell’artista con le opere realizzate per il transatlantico.'],
barPhoto:['Musei di Genova · Il bar e le opere d’arte','Negativo di Cresta dei primi anni di navigazione. Attribuzioni delle decorazioni a cura del museo.'],
film1960s:['Encyclopaedia Britannica · Filmato sulla nave','Anni Sessanta. L’anno esatto delle riprese non è indicato.'],
ansaldino:['L’Ansaldino, rivista dei cantieri','Numeri del 1959 e del 1960 catalogati dalla Fondazione Ansaldo.'],
singleCabin:['Ansaldo · Cabina esterna singola','Fotografia MD.000170, senza data, attribuita agli anni Sessanta.'],
tivoliPhoto:['Ansaldo · Ristorante Tivoli','Fotografia MD.000168, senza data, attribuita agli anni Sessanta.'],
dantePhotos:['Ansaldo · Raccolta fotografica Dante','Schede delle singole fotografie della Leonardo da Vinci.'],
yardPlans:['Raccolta di disegni ANB 0756','Catalogo dell’ente che conserva i documenti originali del cantiere.'],
'menu-september-1960':['Pranzo del 3 settembre 1960',printed],
'menu-july-1961':['Cena di gala del 7 luglio 1961',printed],
'menu-november-1961':['Cena di commiato del 15 novembre 1961',printed],
'nypl-july-1963-a':['Pranzo del 1° luglio 1963',nypl],
'nypl-july-1963-b':['Pranzo del 2 luglio 1963',nypl]
};
const menuText={
'luncheon-1960-09-03':['Il pranzo della prima stagione','Pranzo','3 settembre 1960','Classe non accertata','La sigla stampata non basta per capire a quale classe o ristorante fosse destinato questo menù d’archivio.',[
['Stracciatella alla romana','Minestra della tradizione romana.'],
['Risotto al midollo e zafferano','Un risotto con midollo e zafferano.'],
['Omelette alle erbe fini','Omelette profumata alle erbe.'],
['Torta al limone','Il dolce consigliato.'],
['Tartellette Pompadour','Il menù non precisa il ripieno.'],
['Sorbetto di fragola','Un dolce freddo alla frutta.']]],
'gala-1961-07-07':['Una serata di gala','Cena di gala','7 luglio 1961','Classe non accertata','Nella fotografia del menù la dicitura della classe è tagliata. Non sappiamo a quale ristorante fosse destinato.',[
['Cocktail di gamberetti','Un antipasto di mare fra le prime portate.'],
['Vichyssoise fredda','Una delle zuppe proposte, da gustare fredda.'],
['Medaglioni d’aragosta alla Kentucky','Accompagnati da riso. Il menù non precisa la ricetta.'],
['Ponce allo champagne','Servito fra le prime portate e quelle di carne.'],
['Torta Amicizia','Una torta di festa verso la fine della cena.'],
['Sorbetto al limone','Uno dei dessert ghiacciati.']]],
'farewell-1961-11-15':['A tavola per l’arrivederci','Cena di commiato','15 novembre 1961','Classe non accertata','Questo menù d’archivio non indica la classe. Non sappiamo in quale ristorante fosse servita la cena.',[
['Tortellini','Pasta ripiena in brodo di cappone.'],
['Filetto di sogliola Caprice','Il nome della portata è riportato senza dettagli sulla salsa.'],
['Costolette d’agnello alla Maria Antonietta','Una delle portate di carne.'],
['Ponce alla romana','Una portata a sé prima dei piatti di carne.'],
['Baked Alaska','Un dolce che accosta il caldo al freddo.'],
['Cassata palermitana','Un dolce legato alla città di Palermo.']]],
'luncheon-1963-07-01':['Un pranzo di prima classe','Pranzo','1° luglio 1963','Prima classe','Il menù originale indica la prima classe, il pranzo e la data del 1° luglio 1963. È un esempio d’archivio scelto per questa visita.',[
['Risotto all’ambrosiana','L’alternativa ai vari tipi di pasta.'],
['Fusilli all’amatriciana','Una delle diverse salse proposte con i fusilli.'],
['Philadelphia Pepper Pot','Una delle zuppe, dal nome americano.'],
['Peperoni alla piemontese','Una specialità regionale fra i contorni.'],
['Torta Margherita','Il dolce consigliato dallo chef.'],
['Torta al cioccolato','Un altro dei dolci fra cui scegliere.']]],
'luncheon-1963-07-02':['Le ricette regionali del pranzo','Pranzo','2 luglio 1963','Prima classe','Menù di prima classe del 2 luglio 1963. Le descrizioni qui riportate riassumono le ricette regionali del documento originale.',[
['Cannelloni alla sorrentina','Il menù indica mozzarella, vitello, maiale e pomodoro per questi cannelloni al forno.'],
['Braciole alla napoletana','Involtini di manzo con frutta a guscio, uvetta, aromi e parmigiano, cotti nel sugo.'],
['Mozzarella in carrozza','Un piatto di formaggio fra le portate principali.'],
['Torta di mele','Il dolce del pranzo consigliato.'],
['Budino di tapioca','Un’altra possibilità per il dessert.'],
['Torta genovese','Un dolce dal nome regionale.']]]
};
export function translateArchive(facts,sources,menus){
  for(const f of facts){
    if(stories[f.id])[f.title,f.body]=stories[f.id];
    f.category=categories[f.category]||f.category;
    if(f.context)f.context=contexts[f.context]||f.context;
  }
  for(const [key,s] of Object.entries(sources))if(references[key])[s.title,s.context]=references[key];
  for(const menu of menus){
    const it=menuText[menu.id];if(!it)continue;
    const [title,meal,dateLabel,passengerClass,note,dishes]=it;
    Object.assign(menu,{title,meal,dateLabel,passengerClass,note});
    menu.dishes.forEach((dish,i)=>{if(dishes[i])[dish.name,dish.description]=dishes[i];});
  }
}
