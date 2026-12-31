// The narrated route uses its own progress record. It never advances the quiz.
export const route=[
  ['dawn',6,'sunrise','The first light','Le prime luci','Dawn on the Atlantic. Watch the sun come up beyond the wake.','L’alba sull’Atlantico. Guarda il sole sorgere oltre la scia.'],
  ['cabin',7,'cabin','The key to 353','La chiave della 353'],
  ['breakfast',8,'cabin','Breakfast in bed','Colazione a letto'],
  ['wildlife',9,'dolphins','Alongside the bow','A fianco della prua'],
  ['archive',10,'foyer','The real ship','Com’era veramente?'],
  ['shuffle',11,'pool','Shuffleboard','Shuffleboard'],
  ['lunch',12.5,'dining','A table by the sea','Un tavolo sul mare'],
  ['scopa',13.5,'bar','A hand of Scopa','Una mano di scopa'],
  ['weather',14,'promenade','An Atlantic shower','Un acquazzone sull’Atlantico'],
  ['cinema',14.5,'theater','Italy in colour','Viaggio in Italia a colori'],
  ['ricordi',15,'reading','Memories of Italy','Ricordi d’Italia'],
  ['bologna',16,'reading','A letter from home','Una lettera da Bologna'],
  ['hunt',17,'foyer','The five brooches','Le cinque spille'],
  ['crossword',18,'portofino','The daily crossword','Il cruciverba di bordo'],
  ['sunset',19.2,'sunset','The golden hour','L’ora d’oro','Watch the last light leave the water. Dinner is waiting whenever you’re ready.','L’ultima luce sull’acqua. La cena può aspettare.'],
  ['dinner',20.5,'dining','Dinner by candlelight','Cena a lume di candela'],
  ['tombola',21.25,'bar','An evening of Tombola','Una serata di tombola'],
  ['dance',22,'ballroom','The last dance','L’ultimo ballo'],
  ['night',0,'moon','Under the stars','Sotto le stelle','Moonlight on the water. Tomorrow morning, New York.','Il mare al chiaro di luna. Domattina, New York.'],
  ['arrival',6.5,'cabin','New York at dawn','Arrivo a New York']
];
export const photoRecords=[
 ['GE','Cristoforo Colombo in porto di Genova - Erdos foto','KuTeDo','by-sa/4.0','harbor',
 'Genoa · early 1960s','Genova · primi anni Sessanta',
 'The Cristoforo Colombo prepares for a tow. Find the tug beside this other Italian liner, then look for one when we enter New York.',
 'La Cristoforo Colombo è pronta per il rimorchio. Cerca il rimorchiatore accanto a questo altro transatlantico italiano. Ne vedrai uno anche a New York.'],
 ['59','IT Naples departing on the Leonardo da Vinci - 1961 (EU61-K41-07) (51585848340)','Charles Edward Hablutzel','by/2.0','promenade',
 'Leaving Naples · 1961','Partenza da Napoli · 1961',
 'Looking back at the terminal from Leonardo da Vinci. Can you see the line of people on the quay?',
 'Il porto visto dalla Leonardo da Vinci. Riesci a distinguere la fila di persone sulla banchina?'],
 ['71','Leonardo da Vinci Cruise Ship Feb 1975 crop','Family photos of Infrogmation','by-sa/4.0','ships',
 'Leonardo da Vinci · 1975','Leonardo da Vinci · 1975',
 'One funnel, a long dark hull. Compare her silhouette with the other liner passing in our game.',
 'Un solo fumaiolo e un lungo scafo scuro. Confronta il profilo della nave con quello dell’altro transatlantico del gioco.'],
 ['65','Leonardo da Vinci Cruise Ship Feb 1975 06','Family photos of Infrogmation','by-sa/4.0','cabin',
 'Stateroom 131 · 1975','Cabina 131 · 1975',
 'Look at the paired portholes and patterned curtains. Cabin 353 in our game is an imagined room elsewhere on the ship.',
 'Guarda i due oblò e le tende a fantasia. La cabina 353 del gioco è una stanza immaginaria in un’altra parte della nave.'],
 ['68','Leonardo da Vinci Cruise Ship Feb 1975 09','Family photos of Infrogmation','by-sa/4.0','pool',
 'A swimming pool · 1975','Una piscina · 1975',
 'A family snapshot on board. Notice the ladder. Our three terraces follow the brochure’s deck order. Which pool was photographed here is uncertain.',
 'Una foto di famiglia a bordo. Guarda la scaletta. Le tre terrazze del gioco seguono la pianta dell’opuscolo. Non sappiamo con certezza quale piscina sia nella foto.'],
 ['NY','New York Skyline 1960 1','Harold Egeberg · Alex Dawson','by-sa/2.0','skyline',
 'Manhattan · July 1960','Manhattan · luglio 1960',
 'Look for the sharp peaks above the flat roofs. The game reimagines an arrival in this era from a different angle.',
 'Cerca le guglie che spuntano sopra i tetti piatti. Il gioco immagina un arrivo in quegli anni da un punto di vista diverso.']
];
export const sourceFor=rec=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(rec[1].replaceAll(' ','_')+'.jpg');
export const licenseFor=rec=>'https://creativecommons.org/licenses/'+rec[3]+'/';
export const ccName=rec=>'CC '+rec[3].toUpperCase().replace('/',' ');

