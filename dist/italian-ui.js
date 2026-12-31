// Display strings only. A line maps one English label to its Italian equivalent.
// The bilingual signage painted on the ship is intentionally left bilingual.
const labels=new Map(`
Wander the quiet decks of Leonardo da Vinci on the open Atlantic. A peaceful first-person voyage from afternoon to a starry, moonlit night.|Passeggia sui ponti della Leonardo da Vinci in mezzo all’Atlantico, dal pomeriggio alla notte stellata.
First-person view aboard Leonardo da Vinci|Vista in prima persona a bordo della Leonardo da Vinci
Italian Line · On the open Atlantic|Italia Navigazione · In mezzo all’Atlantico
An ocean to yourself.|L’oceano tutto per te.
Flowers, quiet rooms, and the open sea. Collect eight keepsakes on a gentle voyage of discovery.|Fiori, sale silenziose e il mare aperto. Scopri la nave con calma e raccogli otto ricordi.
Eight places · Simple questions · About 20 minutes|Otto tappe · Domande facili · Circa 20 minuti
Preparing your voyage…|Prepariamo il viaggio…
Explore freely|Esplora liberamente
Continue your walk|Riprendi la passeggiata
Take your time. Your place is saved.|Fai con calma. Abbiamo salvato la tua posizione.
A peaceful first-person voyage|Una tranquilla traversata
About this ship|La storia della nave
The promenade|La passeggiata
A quiet passage beside the Atlantic|Un angolo tranquillo sull’Atlantico
Voyage controls|Comandi di bordo
My voyage|Il mio viaggio
My voyage (J)|Il mio viaggio (J)
Deck guide|Guida ai ponti
Deck guide (M)|Guida ai ponti (M)
Ship stories & menus (N)|Storie e menù (N)
Ship stories and menus|Storie e menù di bordo
Stories & menus|Storie e menù
Time & sound|Luce e suoni
Time and sound (P)|Luce e suoni (P)
Atlantic afternoon|Pomeriggio sull’Atlantico
The light moves slowly|La luce cambia lentamente
Golden afternoon|La luce dorata del pomeriggio
Sunset at sea|Tramonto sul mare
The blue hour|L’ora blu
Moonlit Atlantic|L’Atlantico al chiaro di luna
The night lingers|La notte continua
A moment held|La luce resta così
walk|cammina
drag to look|trascina per guardarti intorno
mouse look|guarda con il mouse
deck guide|guida ai ponti
Drag to walk|Trascina per camminare
Drag to look around|Trascina per guardarti intorno
Show controls|Mostra comandi
Your next discovery|La prossima scoperta
My album|Il mio album
A story from the ship|Una storia di bordo
Life aboard|Vita di bordo
Dismiss this fact|Chiudi questa scheda
Keep open|Lascia aperta
Let it fade|Lascia sfumare
Read & sources|Leggi e vedi le fonti
Turn your phone sideways for a wider view.|Per una vista più ampia, gira il telefono in orizzontale.
Dismiss orientation suggestion|Nascondi il suggerimento
Your voyage|Il tuo viaggio
Close panel|Chiudi
Stay for the slow change of light, or find your favorite moment.|Guarda la luce che cambia o scegli il momento che preferisci.
The Atlantic sky|Il cielo sull’Atlantico
Afternoon|Pomeriggio
Daylight|Giorno
Sunset|Tramonto
Moonlight|Chiaro di luna
Let the light change|Lascia che la luce cambi
Afternoon to night|Dal pomeriggio alla notte
8 minutes|8 minuti
24 minutes|24 minuti
One hour|Un’ora
Night lingers until you choose another time.|La notte continua finché non scegli un altro momento.
Ocean & room ambience|Suoni del mare e della nave
Quiet mode|Silenzioso
Ocean wash outside; soft turbine and ventilation sounds within.|Fuori, lo sciabordio del mare. Dentro, il lieve ronzio delle turbine e della ventilazione.
Facts as you explore|Curiosità durante la visita
Time to read|Tempo per leggere
Comfortable|Normale
Extra time|Più tempo
Cards fade in one at a time. Hover, focus, or choose Keep open to linger. Every story stays in Stories & menus.|Le schede appaiono una alla volta. Per leggere con calma, passa il mouse sulla scheda, selezionala o scegli «Lascia aperta». Puoi ritrovarle tutte in «Storie e menù».
Show encountered facts again|Mostra di nuovo le schede già lette
Picture quality|Qualità delle immagini
Automatic|Automatica
High|Alta
Gentle on battery|Risparmio energetico
Walking pace|Passo
Unhurried|Lento
Brisk|Svelto
Full screen|Schermo intero
Hide controls|Nascondi comandi
Title screen|Schermata iniziale
Your location and preferences are saved on this device. The camera stays steady while you walk.|Questo dispositivo conserva la posizione e le preferenze. Mentre cammini, la visuale rimane stabile.
Seven decks to wander. Follow the stairs, or choose a place to begin.|Sette ponti da esplorare. Segui le scale o scegli da dove iniziare.
Schematic ship deck guide|Schema dei ponti della nave
Bow is forward; the three pool terraces step down toward the stern. Room names appear as you enter. The diagram shows the deck order, not exact proportions.|La prua è la parte anteriore della nave. Le tre piscine scendono a gradoni verso poppa. Entrando in una sala ne vedrai il nome. Lo schema indica l’ordine dei ponti e non è in scala.
Story collection|Raccolta di storie
Nearby|Qui vicino
Menus|Menù
Encountered|Già viste
All stories|Tutte le storie
Search stories and menus|Cerca fra le storie e i menù
Find a room, dish, or detail…|Cerca una sala, un piatto, una curiosità…
The cards summarize period sources. Menu selections carry their original dates; they do not claim to be the menu for this imagined voyage. New wayfinding signs are designed for this walkthrough.|Le schede riassumono fonti d’epoca. I menù riportano le date originali e offrono esempi della cucina di bordo in diverse traversate. La segnaletica è stata creata per questa visita.
Read to me|Leggi ad alta voce
Larger text|Testo più grande
Save & explore freely|Salva ed esplora
Your place is saved. Come back whenever you like.|Abbiamo salvato la tua posizione. Torna quando vuoi.
An empty ship, a wide horizon, and time to look around.|La nave tutta per te, l’orizzonte aperto e il tempo per guardarti intorno.
This walkthrough takes its visual direction from|Per questa visita ci siamo ispirati alla
in her early Italian Line years: the dark hull, white decks, broad funnel, warm modern interiors, and quiet ocean promenades.|nei primi anni di servizio, con lo scafo scuro, i ponti bianchi, l’ampio fumaiolo, gli interni moderni e accoglienti e le tranquille passeggiate sul mare.
The deck order and broad room arrangement follow an original Italian Line passenger plan dated October 1959: forward theatre and separate first- and cabin-class public rooms on the Promenade, dining rooms below, and three stepped pool terraces aft.|L’ordine dei ponti e la disposizione generale delle sale seguono un piano originale della compagnia di navigazione dell’ottobre 1959. Sul ponte Passeggiata si trovano il teatro a prua e le sale separate per la prima classe e la classe cabina. Più in basso ci sono i ristoranti e verso poppa le tre terrazze a gradoni con le piscine.
This is a simplified, walkable interpretation of that plan. Room proportions, stairs, selected cabins, furniture, and fittings remain approximate. The lower accommodation and service decks are not modeled. The brochure predates service; it does not establish every detail of the ship as she later sailed.|La ricostruzione semplifica il piano per permettere di camminare a bordo. Le dimensioni degli ambienti, le scale, le cabine visitabili e gli arredi sono indicativi. Mancano i ponti inferiori con gli alloggi e i locali di servizio. L’opuscolo precede l’entrata in servizio e non documenta ogni particolare della nave finita.
Contemporary interior descriptions and museum photographs guide the materials and room names. Original full-resolution shipyard drawings have not yet been obtained. Passages between the historical passenger classes are open so you can explore freely.|I materiali e i nomi delle sale si basano su descrizioni d’epoca e fotografie dei musei. Non abbiamo ancora a disposizione i disegni originali del cantiere ad alta risoluzione. I passaggi fra le classi sono aperti per consentire la visita libera.
Original passenger plan · October 1959|Piano originale dei ponti · Ottobre 1959
Shipyard drawing catalog · ANB|Catalogo dei disegni del cantiere · ANB
Historical archive · Fondazione Ansaldo|Archivio storico · Fondazione Ansaldo
Contemporary interiors · Interiors magazine|Gli interni dell’epoca · Rivista Interiors
A little voyage:|Un piccolo viaggio.
visit eight places, collect eight keepsakes, and enjoy two short questions at each stop. Choose “Take me there” for easy travel, or walk yourself. Hints, revealed answers, larger text, and optional reading aloud are available. Allow about 20 minutes, with no time limit.|Visita otto luoghi, raccogli otto ricordi e rispondi a due brevi domande per tappa. Scegli «Portami lì» per spostarti direttamente o vai a piedi. Puoi chiedere un aiuto, vedere la risposta, ingrandire il testo o ascoltarne la lettura. Calcola circa 20 minuti, senza limiti di tempo.
On a computer:|Dal computer
Walk with W A S D or the arrow keys. Drag to look around, or press F for mouse look and Esc to release. M opens the deck guide, N opens stories and menus, and P opens time and sound. During the quiz, J opens your voyage.|Cammina con W A S D o con i tasti freccia. Trascina per guardarti intorno o premi F per orientarti con il mouse ed Esc per liberare il puntatore. M apre la guida ai ponti, N le storie e i menù e P le impostazioni di luce e suoni. Durante il quiz, J apre il tuo viaggio.
On a phone or tablet:|Dal telefono o dal tablet
use the left thumbstick to walk and drag anywhere else on the scene to look around. A landscape view gives you more of the horizon.|usa il comando a sinistra per camminare. Trascina il dito sul resto della scena per guardarti intorno. In orizzontale vedrai meglio l’orizzonte.
Back to the sea|Torna al mare
A little trouble coming aboard|C’è stato un problema all’imbarco
Try again|Riprova
The walkable deck could not be prepared.|Non è stato possibile preparare il ponte.
Between the decks|Tra i ponti
Aboard Leonardo da Vinci|A bordo della Leonardo da Vinci
Take the passage at your own pace|Cammina al tuo passo
Sound could not load. Try turning Quiet mode on and off to retry.|L’audio non si è caricato. Per riprovare, attiva e disattiva la modalità silenziosa.
Some ambience could not load. Available sounds will continue.|Alcuni suoni non si sono caricati. Gli altri rimangono attivi.
Around the ship|Guida ai ponti
A peaceful passage|Una tranquilla traversata
From the ship’s archive|Dall’archivio della nave
Eight keepsakes from the sea|Otto ricordi di mare
Return|Indietro
Sound could not load. You can still explore the ship.|Non è stato possibile caricare l’audio. Puoi comunque esplorare la nave.
Welcome back to the revised ship. Your time and sound preferences are kept.|Eccoti di nuovo a bordo. Abbiamo conservato le tue preferenze per la luce e i suoni.
Left thumb to walk. Drag the view to look around.|Cammina con il pollice sinistro. Trascina la scena per guardarti intorno.
W A S D to walk. Drag to look around. M opens the deck guide.|Cammina con W A S D. Trascina per guardarti intorno. Premi M per la guida ai ponti.
Aboard|A bordo
Go here and explore at your own pace|Vieni qui ed esplora con calma
Schematic deck order, from Belvedere above to Upper below. Three pools step down toward the stern.|Schema dei ponti, dal Belvedere in alto al Superiore in basso. Le tre piscine scendono verso poppa.
BOW|PRUA
STERN|POPPA
Pool terraces aft|Piscine a poppa
Belvedere · Sun · Lido · Boat · Promenade · Foyer · Upper|Belvedere · Sole · Lido · Lance · Passeggiata · Vestiboli · Superiore
Use landscape orientation for the widest view on this device.|Gira il dispositivo in orizzontale per una vista più ampia.
Full screen is unavailable here. Landscape orientation gives a wider view.|Schermo intero non disponibile. Gira il dispositivo in orizzontale per una vista più ampia.
Drag the scene to look around.|Trascina la scena per guardarti intorno.
FIRST CLASS|PRIMA CLASSE
CLASS UNCONFIRMED|CLASSE NON ACCERTATA
First class|Prima classe
The cards will appear again as you explore.|Le schede ricompariranno durante la visita.
NYPL archive record|Scheda della biblioteca di New York
Dining aboard|A tavola
Selected dishes from this surviving menu; not the full bill of fare.|Una selezione di piatti dal menù originale.
Read this menu|Leggi il menù
Selected dishes from surviving ship menus. Dates and passenger classes are shown where the printed source establishes them.|Una selezione dai menù originali della nave. La data e la classe sono indicate quando figurano sul documento.
The stories you have encountered, kept here to read at your own pace.|Qui puoi rileggere con calma le storie che hai scoperto.
Browse the ship’s history, rooms, engineering, and life aboard.|Scopri la storia della nave, le sue sale, la tecnica e la vita di bordo.
No matching stories. Try a room, dish, or another word.|Nessun risultato. Prova il nome di una sala, di un piatto o un’altra parola.
Your discoveries will collect here as you explore.|Qui troverai le storie scoperte durante la visita.
Try All stories or Menus to keep browsing.|Scegli «Tutte le storie» o «Menù» per continuare.
Historical sources|Fonti storiche
Stop reading|Interrompi la lettura
Reading aloud is unavailable here. You can read everything on this card.|La lettura ad alta voce non è disponibile. Trovi tutto il testo sulla scheda.
Your voyage album is complete|Il tuo album è completo
Your keepsake album|Il tuo album dei ricordi
Eight places, eight keepsakes, and a little more of the ship’s story. Stay beside the ocean for as long as you like.|Otto tappe, otto ricordi e tante storie della nave. Resta a guardare il mare quanto vuoi.
Collected|Nell’album
To discover|Da scoprire
Enjoy the sunset|Guarda il tramonto
Stay by the sea|Resta sul mare
Begin a fresh voyage? Your walking and sound preferences will stay as they are.|Vuoi iniziare un altro viaggio? Conserverai le tue preferenze per il passo e i suoni.
Yes, begin a new voyage|Sì, ricomincia
Keep my album|Conserva l’album
Begin a new voyage|Inizia un nuovo viaggio
Back to my visit|Riprendi la visita
A little voyage of discovery|Alla scoperta della nave
Visit eight beautiful places, collect a keepsake in each, and enjoy two short questions at every stop. Allow about 20 minutes, or take longer.|Visita otto luoghi. A ogni tappa ti aspettano un ricordo da raccogliere e due brevi domande. Calcola circa 20 minuti, ma puoi prenderti tutto il tempo che vuoi.
Choose “Take me there” to reach each place. You can also walk yourself.|Scegli «Portami lì» per arrivare a ogni tappa. Puoi anche andare a piedi.
Use the large Collect button when your keepsake is nearby.|Quando il ricordo è vicino, premi il pulsante «Raccogli».
Read the short story, then choose an answer. Hints are always available.|Leggi il breve racconto e scegli una risposta. Puoi sempre chiedere un aiuto.
Everything waits for you. You can leave and continue another time.|Non c’è fretta. Puoi interrompere la visita e riprenderla quando vuoi.
Everything waits for you. Keep this page open to continue your voyage.|Non c’è fretta. Tieni aperta la pagina per proseguire il viaggio.
Continue my voyage|Riprendi il viaggio
Begin my voyage|Inizia il viaggio
Standard text|Testo normale
A memory of the Atlantic|Un ricordo dell’Atlantico
At each place, collect a keepsake and enjoy two short questions. Everything waits for you.|A ogni tappa raccogli un ricordo e rispondi a due brevi domande. Fai con calma.
Your keepsake is close by. Use the button below to add it to your album.|Il ricordo è vicino. Premi il pulsante qui sotto per aggiungerlo all’album.
Take me there|Portami lì
Or close this card and explore your way there. The signs and deck guide can help.|Se preferisci, chiudi la scheda e vai a piedi. Segui i cartelli o consulta la guida ai ponti.
Try the two questions|Rispondi alle due domande
Try another choice|Prova ancora
A little hint|Un aiuto
Show me the answer|Mostra la risposta
Read the clue again|Rileggi il racconto
That’s right.|Esatto!
Here is the answer.|Ecco la risposta.
Next question|Domanda successiva
Finish this visit|Concludi la tappa
A memory for your album|Un ricordo per l’album
Open my completed album|Apri l’album completo
Next place|Prossima tappa
Look around a little longer|Resta ancora un po’
Open my voyage album|Apri l’album del viaggio
Begin the little voyage|Inizia il viaggio
Your eight keepsakes are waiting in your album.|I tuoi otto ricordi sono nell’album.
Take your time. Keep this page open to continue your voyage.|Fai con calma. Tieni aperta questa pagina per proseguire il viaggio.
Pause & explore freely|Pausa e visita libera
Saving is unavailable in this browser. Progress stays while this page is open.|Questo browser non può salvare i tuoi progressi. Se chiudi la pagina li perderai.
Your story and questions are ready. Take your time.|Il racconto e le domande ti aspettano. Fai con calma.
Collect my keepsake|Raccogli il ricordo
Continue this visit|Continua la visita
Upper Deck|Ponte Superiore
Foyer Deck|Ponte Vestiboli
Promenade Deck|Ponte Passeggiata
Boat Deck|Ponte Lance
Lido Deck|Ponte Lido
Sun Deck|Ponte Sole
Belvedere Deck|Ponte Belvedere
Upper Deck accommodation|Alloggi del ponte Superiore
Cabins and passages below the public rooms|Cabine e corridoi sotto le sale comuni
Tourist dining room|Ristorante di classe turistica
The tourist restaurant occupies the aft Upper Deck|Il ristorante di classe turistica si trova a poppa sul ponte Superiore
Passenger stateroom|Cabina passeggeri
A representative cabin within the documented accommodation deck.|Una cabina di esempio sul ponte degli alloggi.
Upper Deck passage|Corridoio del ponte Superiore
Accommodation and linked stair cores.|Alloggi e collegamenti con le scale.
The aft dining room, below the tourist public rooms.|La sala da pranzo di poppa, sotto le sale di classe turistica.
Chapel|Cappella
A quiet chapel forward of the first-class foyer|Una cappella raccolta, verso prua rispetto al vestibolo di prima classe
The centreline chapel shown on the original passenger plan.|La cappella lungo l’asse centrale della nave, come nel piano originale.
First-class foyer|Vestibolo di prima classe
Rosewood, mustard flooring, and the Golden Staircase|Il palissandro, il pavimento color senape e la Scala d’Oro
First-class dining on the deck below the promenade|Il ristorante di prima classe sotto la Passeggiata
Cabin-class dining room|Ristorante di classe cabina
A separate restaurant aft of the central service spaces|Un ristorante a sé, verso poppa oltre i locali di servizio
Tourist ballroom and lounge|Salone delle feste di classe turistica
The aft public saloon above the tourist restaurant|Il salone di poppa sopra il ristorante di classe turistica
Golden Staircase & foyer|Scala d’Oro e vestibolo
The first-class entrance hall and connected principal stair core.|L’ingresso di prima classe con lo scalone principale.
First-class dining one deck below the Promenade.|Il ristorante di prima classe, un ponte sotto la Passeggiata.
Aft of the service and galley spaces.|Verso poppa oltre i locali di servizio e le cucine.
Tourist ballroom & lounge|Salone delle feste di classe turistica
The aft tourist public room.|Il salone di poppa della classe turistica.
Enclosed ocean promenade|Passeggiata coperta
A sheltered passage beside the Atlantic|Un passaggio riparato con vista sull’Atlantico
Cinema and theater|Cinema e teatro
The auditorium at the forward end of the public deck|La sala degli spettacoli verso prua
First-class ballroom|Sala delle feste di prima classe
A separate ballroom ahead of the main stair core|Una sala da ballo verso prua, oltre lo scalone
Golden Staircase|Scala d’Oro
The principal stair and lift group|Lo scalone principale e gli ascensori
First-class lounge|Salone di prima classe
The lounge aft of the main stair core|Il salone oltre lo scalone, verso poppa
First-class cocktail lounge|Grande Bar di prima classe
Pale ash and flush glass lighting|Frassino chiaro e luci di vetro incassate
Reading and writing room|Sala di lettura e scrittura
A small room beside the middle stair core|Una saletta accanto alle scale di centro nave
Card room|Sala da gioco
Quiet tables beside the central core|Tavolini tranquilli accanto alle scale centrali
Cabin-class ballroom and lounge|Salone delle feste di classe cabina
The combined saloon shown aft of the first-class rooms|Il salone oltre le sale di prima classe, verso poppa
Cabin-class cocktail lounge|Grande Bar di classe cabina
Blue upholstery and a ribbed timber bar|Rivestimenti blu e bancone di legno a coste
Tourist pool veranda|Veranda di classe turistica
The sheltered room ahead of the lowest pool terrace|Una sala riparata davanti alla terrazza della piscina più bassa
Tourist pool terrace|Piscina di classe turistica
The lowest and furthest-aft of the three pools|La più bassa delle tre piscine, all’estrema poppa
The long glazed passage beside the first-class public rooms.|Il lungo passaggio a vetrate accanto alle sale di prima classe.
Cinema & theater|Cinema e teatro
The forward auditorium is separate from the ballroom.|La sala degli spettacoli a prua è separata dalla sala da ballo.
Forward of the main stair and lift core.|Verso prua oltre lo scalone e gli ascensori.
Quiet seating aft of the Golden Staircase.|Un salotto tranquillo verso poppa, oltre la Scala d’Oro.
The small Grande Bar beside the first-class lounge.|Il Grande Bar accanto al salone di prima classe.
Reading & writing room|Sala di lettura e scrittura
The reading room adjoining the midship core.|La sala di lettura accanto alle scale di centro nave.
The companion room beside the central core.|La saletta di fronte alla sala di lettura.
Cabin-class ballroom & lounge|Salone delle feste di classe cabina
The larger combined saloon farther aft.|L’ampio salone per il ballo e il soggiorno, verso poppa.
A second Grande Bar with a ribbed curved counter.|Il secondo Grande Bar, con il bancone curvo a coste.
The veranda leading to the aft tourist lido.|La veranda che porta alla piscina di poppa della classe turistica.
Boat Deck cabins|Cabine del ponte Lance
Accommodation with open passages along the ship’s sides|Alloggi e passeggiate all’aperto lungo i fianchi della nave
The cabin-class pool veranda on Boat Deck|La veranda della piscina di classe cabina sul ponte Lance
Cabin-class pool terrace|Piscina di classe cabina
The middle terrace, aft of the upper Lido deck|La terrazza intermedia verso poppa, sotto il ponte Lido
Open Boat Deck promenade|Passeggiata all’aperto sul ponte Lance
Cabins line this deck; the lifeboats hang alongside Lido above.|Le cabine si affacciano sulla passeggiata. In alto, ai lati del ponte Lido, sono sospese le lance di salvataggio.
The sheltered cabin-class veranda beside its pool terrace.|La veranda di classe cabina, accanto alla terrazza della piscina.
First-class accommodation|Alloggi di prima classe
Cabins and quiet passages on Lido Deck|Cabine e corridoi tranquilli sul ponte Lido
First-class pool veranda|Veranda della piscina di prima classe
The sheltered room ahead of the upper pool terrace|La sala riparata davanti alla terrazza della piscina più alta
First-class pool terrace|Piscina di prima classe
The highest of the three stepped aft lidos|La più alta delle tre terrazze a poppa
Cabins forward, open-air pool terrace aft.|Cabine verso prua e terrazza con piscina scoperta verso poppa.
Open water, deck chairs, and an uninterrupted ocean horizon.|Mare aperto, sedie a sdraio e vista sull’oceano fino all’orizzonte.
Navigation bridge|Plancia di comando
The forward bridge on Sun Deck|La plancia a prua sul ponte Sole
Sun Deck passages|Corridoi del ponte Sole
Officers’ rooms and the upper stair cores|Alloggi degli ufficiali e scale dei ponti alti
Forward sea views from the wheel and engine telegraphs.|La vista verso prua dal timone e dai telegrafi di macchina.
Sun Deck terrace|Terrazza del ponte Sole
An open terrace overlooking the upper Lido.|Una terrazza all’aperto che domina la piscina del ponte Lido.
Belvedere sports deck|Area sportiva del Belvedere
The uppermost games terrace and forward tennis area|La terrazza più alta con il campo da tennis verso prua
A separate upper deck for games, above Sun Deck.|Un ponte dedicato ai giochi sopra il ponte Sole.
Belvedere aft terrace|Terrazza di poppa del Belvedere
Open air behind the single funnel.|All’aperto dietro il fumaiolo.
Forward open deck|Ponte di prua
The open foredeck ahead of the auditorium.|Il ponte scoperto verso prua oltre la sala degli spettacoli.
Aft ocean rail|Ringhiera di poppa
The stern beyond the tourist pool terrace.|La poppa oltre la piscina della classe turistica.
Accommodation deck passages|Corridoi del ponte degli alloggi
The quiet Atlantic beyond the ship|Attorno alla nave, la quiete dell’Atlantico
your next stop|la prossima tappa
An Afternoon at Sea|Un pomeriggio in mare
Eight places, eight keepsakes, and small stories from life aboard. Take your time; you can pause, read an answer, or return to wandering whenever you wish.|Otto tappe, otto ricordi e piccoli racconti di vita a bordo. Fermati, leggi una risposta o riprendi la passeggiata quando vuoi.
A suggested length, with no clock or deadline.|La durata è indicativa. Non ci sono limiti di tempo.
The collectible keepsakes are designed for this game. They are not original historic artifacts.|I ricordi che raccogli sono stati creati per il gioco e non sono oggetti d’epoca.
Your time at sea|Il tuo viaggio per mare
Your eight keepsakes now recall a journey from the welcoming foyer to the open decks. There is nothing more you need to do. Stay with the ocean, enjoy the changing light, or wander back to a favourite room.|I tuoi otto ricordi raccontano il viaggio dal vestibolo ai ponti all’aperto. Ora puoi fermarti a guardare il mare e la luce che cambia oppure tornare a passeggiare nelle sale che preferisci.
Your shipboard keepsakes|I tuoi ricordi di bordo
Enjoy the ocean|Guarda il mare
Keep wandering|Continua la passeggiata
`.trim().split('\n').map(s=>s.split('|')));
function phrase(s){
  const label=labels.get(s);
  if(label!==undefined)return label;
  let m;
  if((m=s.match(/^Place (\d+) of (\d+)(?: · (\d+) keepsakes? collected)?$/))){
    return 'Tappa '+m[1]+' di '+m[2]+(m[3]?' · '+m[3]+(m[3]==='1'?' ricordo raccolto':' ricordi raccolti'):'');
  }
  if((m=s.match(/^Question (\d+) of (\d+)$/)))return 'Domanda '+m[1]+' di '+m[2];
  if((m=s.match(/^(.+) is yours to keep\. You have visited (\d+) of (\d+) places\.$/)))return 'Nuovo ricordo nell’album · '+m[1]+'. Tappe completate: '+m[2]+' su '+m[3]+'.';
  if((m=s.match(/^(\d+) of (\d+) keepsakes collected\./)))return 'Ricordi raccolti: '+m[1]+' su '+m[2]+'. Ciascuno ti ricorda un luogo della nave.';
  if((m=s.match(/^(Your place is saved|Current visit) · Visit (\d+) of (\d+)$/)))return (m[1]==='Current visit'?'Visita in corso':'Posizione salvata')+' · Tappa '+m[2]+' di '+m[3];
  if(s.startsWith('Have another look. '))return 'Guarda ancora. '+s.slice(19);
  if(s.endsWith(' is nearby.'))return 'Qui vicino · '+s.slice(0,-11);
  if(s.startsWith('Collect '))return 'Raccogli il ricordo';
  if((m=s.match(/^(\d+) of (\d+) stories encountered$/)))return 'Storie scoperte: '+m[1]+' su '+m[2];
  if((m=s.match(/^Ship stories & menus \(N\) · (\d+) found$/)))return 'Storie e menù (N) · Storie scoperte: '+m[1];
  if((m=s.match(/^Stories for (.+)\. More will appear as you wander\.$/)))return 'Qui vicino · '+phrase(m[1])+'. Troverai altre storie lungo il cammino.';
  if(s.endsWith(' · Encountered'))return phrase(s.slice(0,-14))+' · Già vista';
  if((m=s.match(/^(\d+) places$/)))return m[1]+(m[1]==='1'?' luogo':' luoghi');
  if(s.startsWith('The scene could not finish loading.')||s.startsWith('The ship could not finish loading.'))return 'Non è stato possibile caricare la nave. Riprova con un browser aggiornato che supporti WebGL.';
  return s;
}
export function translateUI(value){
  const s=value.trim();
  if(!s)return value;
  const next=phrase(s);
  return s===next?value:value.replace(s,()=>next);
}
