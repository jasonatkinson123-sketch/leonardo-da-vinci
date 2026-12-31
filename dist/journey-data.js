import { localizedStops } from './locale.js';
import { FACTS, MENUS } from './facts-data.js';

// These keepsakes are newly designed game objects, not replicas of original
// passenger possessions. All historical reading comes from facts-data.js.
const fact = id => {
  const value = FACTS.find(item => item.id === id);
  if (!value) throw new Error(`Missing journey fact: ${id}`);
  return value;
};
const farewell = MENUS.find(item => item.id === 'farewell-1961-11-15');
if (!farewell) throw new Error('Missing verified farewell menu');

const question = (id, prompt, choices, correctId, hint, explanation, sourceIds) => ({
  id, prompt, choices: choices.map(([choiceId, text]) => ({ id: choiceId, text })),
  correctId, hint, explanation, sourceIds,
});

const stops = [
  {
    id: 'welcome-foyer', title: 'A warm welcome', destinationId: 'foyer',
    zoneIds: ['foyer'], anchor: { x: 2.7, y: 8, z: -43 }, artifactType: 'ticket',
    souvenir: { name: 'A welcome ticket', description: 'A cream-and-gold keepsake made for this journey.' },
    intro: "Pause beneath the soft light and look around the entrance hall. The original first-class foyer had rosewood walls, and its purser’s department helped with everyday passenger business. A shop was here too. Let your eyes follow the warm surfaces. Your ticket is a new keepsake made especially for this voyage.",
    lookFor: 'Look for the large cream ticket on the brass display beside the central passage.',
    reading: {
      title: 'An entrance made for living',
      context: 'Details recorded in contemporary design coverage.',
    },
    factIds: ['foyer-materials', 'purser-shop'], sourceIds: ['interiors1960'], estimatedMinutes: 2.3,
    questions: [
      question('foyer-wood', 'Which wood lined the first-class foyer?', [['a', 'Oak'], ['b', 'Rosewood'], ['c', 'Ash']], 'b', 'Think of a wood whose name begins with a flower: rose.', 'The foyer walls were rosewood, paired with mustard-coloured flooring.', ['interiors1960']),
      question('foyer-service', 'Which passenger service was found in the foyer?', [['a', 'The purser’s department'], ['b', 'The engine-control room'], ['c', 'The swimming pool']], 'a', 'Think of the office that looked after passenger business.', 'The purser’s department and the ship’s shop were both in this arrival space.', ['interiors1960']),
    ],
  },
  {
    id: 'table-at-capri', title: 'A table at Capri', destinationId: 'dining',
    zoneIds: ['dining'], anchor: { x: 2.6, y: 8, z: -5 }, artifactType: 'menu',
    souvenir: { name: 'A dining-room menu card', description: 'A new keepsake recalling the ship’s dining traditions.' },
    intro: "The tables and open aisle invite a leisurely meal. The first-class restaurant was called Ristorante Capri. For a taste of shipboard dining, a surviving farewell menu from November 1961 includes Baked Alaska. That menu does not identify its passenger class; it provides a separate archival glimpse of dining aboard.",
    lookFor: 'Look for the large folded menu on a brass display in the central aisle.',
    reading: {
      title: 'Dining aboard Leonardo da Vinci',
      context: 'The restaurant name is documented. The farewell menu is a separate, dated archival example; its class is unconfirmed.',
    },
    factIds: ['capri-name', 'menu-farewell'], menuId: farewell.id,
    sourceIds: ['capriPhoto', 'menu-november-1961'], estimatedMinutes: 3,
    questions: [
      question('capri-name', 'What was the first-class restaurant called?', [['a', 'Portofino'], ['b', 'Tivoli'], ['c', 'Capri']], 'c', 'The restaurant’s name has five letters and begins with C.', 'The first-class dining room was Ristorante Capri.', ['capriPhoto']),
      question('capri-dessert', 'Which dessert appears on the farewell menu described here?', [['a', 'Apple crumble'], ['b', 'Baked Alaska'], ['c', 'Crème caramel']], 'b', 'Think of the dessert named after a cold American state.', 'Baked Alaska appears on the surviving farewell menu dated 15 November 1961.', ['menu-november-1961']),
    ],
  },
  {
    id: 'art-and-ash', title: 'The art of a lounge', destinationId: 'firstbar',
    zoneIds: ['firstbar'], anchor: { x: 2.6, y: 11.6, z: 12.5 }, artifactType: 'program',
    souvenir: { name: 'A design programme', description: 'An illustrated keepsake celebrating the liner’s interiors.' },
    intro: "Let your gaze travel from the sitting areas to the ceiling. The first-class bar used pale ash overhead, with glass lights set into it. Interior commissions were awarded through a competition. This programme is a new keepsake of that care for design. Take a moment to enjoy the room’s colours and proportions.",
    lookFor: 'Look for the large illustrated programme beside the open central route.',
    reading: {
      title: 'Thoughtful design, from floor to ceiling',
      context: 'The interior details and design commissions are documented in the cited sources.',
    },
    factIds: ['first-bar-ash', 'design-competition'], sourceIds: ['interiors1960', 'ansaldoCollection'], estimatedMinutes: 2.2,
    questions: [
      question('bar-ceiling', 'Which timber was used in the first-class bar’s ceiling?', [['a', 'Ash'], ['b', 'Rosewood'], ['c', 'Oak']], 'a', 'It is a three-letter wood name beginning with A.', 'The first-class bar had an ash ceiling with flush glass lighting.', ['interiors1960']),
      question('design-commissions', 'How were the interior commissions awarded?', [['a', 'By a passenger vote'], ['b', 'By drawing lots'], ['c', 'Through a competition']], 'c', 'The designers competed for the commissions.', 'A competition was used to award the interior commissions.', ['ansaldoCollection']),
    ],
  },
  {
    id: 'news-at-sea', title: 'A quiet page at sea', destinationId: 'library',
    zoneIds: ['library'], anchor: { x: -5.6, y: 11.6, z: 24.5 }, artifactType: 'postcard',
    souvenir: { name: 'A reading-room postcard', description: 'A new postcard showing an ocean liner at sea.' },
    intro: "Settle your gaze on the books and writing tables. A teleprinter brought a transmitted newspaper to the ship. A period film also records an onboard print shop producing menus and a newspaper. Your reading-room postcard recalls that quiet connection between an ocean crossing and the world ashore.",
    lookFor: 'Look for the large postcard showing an ocean liner, beside the writing tables in the reading room.',
    reading: {
      title: 'The world still reached the ship',
      context: 'The print shop is described in a period film; its exact filming year is unconfirmed.',
    },
    factIds: ['news-by-teletype', 'ship-printshop'], sourceIds: ['ansaldoCollection', 'film1960s'], estimatedMinutes: 2.5,
    questions: [
      question('news-arrival', 'How did the transmitted newspaper reach the ship?', [['a', 'Only at the next port'], ['b', 'By teleprinter'], ['c', 'Through passenger diaries']], 'b', 'It was a printing machine with a name beginning “tele”.', 'A teleprinter supplied a transmitted edition of Corriere della Sera.', ['ansaldoCollection']),
      question('printshop-work', 'What did the onboard print shop produce?', [['a', 'Menus and a newspaper'], ['b', 'Railway tickets'], ['c', 'Hotel booking forms']], 'a', 'Think of the pages for choosing a meal and catching up on the news.', 'The period film records menus and a newspaper being produced aboard ship.', ['film1960s']),
    ],
  },
  {
    id: 'small-comforts', title: 'The comforts of a cabin', destinationId: 'cabin',
    zoneIds: ['cabins'], anchor: { x: 5.4, y: 4.4, z: -53.5 }, artifactType: 'key',
    souvenir: { name: 'A decorative cabin key', description: 'A display keepsake for this journey, not a passenger’s personal possession.' },
    intro: "Pause by the openly displayed keepsake in this representative stateroom. Contemporary coverage described the liner as air-conditioned. Documented amenities also included three barber shops, so everyday comforts continued at sea. Look at the simple furnishings. Your decorative cabin key is a new keepsake made for this journey.",
    lookFor: 'Look for the large brass key on its own display near the cabin entrance.',
    reading: {
      title: 'Everyday comforts on an ocean crossing',
      context: 'These are documented shipboard amenities. The stateroom is a representative reconstruction.',
    },
    factIds: ['air-conditioning', 'barber-shops'], sourceIds: ['interiors1960', 'ansaldoCollection'], estimatedMinutes: 2.1,
    questions: [
      question('cabin-comfort', 'What helped keep the ship’s interiors comfortable?', [['a', 'Open doors alone'], ['b', 'Heating alone'], ['c', 'Air conditioning']], 'c', 'It was the system that kept the indoor air cool and comfortable.', 'Contemporary coverage described Leonardo da Vinci as an air-conditioned liner.', ['interiors1960']),
      question('daily-service', 'Which everyday service was provided aboard?', [['a', 'A railway station'], ['b', 'Barber shops'], ['c', 'A car-rental desk']], 'b', 'Passengers could have their hair cut aboard.', 'Three barber shops were among the ship’s documented passenger services.', ['ansaldoCollection']),
    ],
  },
  {
    id: 'portofino-pause', title: 'A pause at Portofino', destinationId: 'portofino',
    zoneIds: ['portofino'], anchor: { x: 2.7, y: 15.2, z: 74.5 }, artifactType: 'postcard',
    souvenir: { name: 'A Portofino postcard', description: 'A keepsake of a sheltered room beside the pool terrace.' },
    intro: "Stand where you can see the sheltered room and the open terrace beyond. Portofino was the name of a sheltered veranda for cabin-class passengers. Its documented designer was Matteo Longoni. Your postcard marks a pleasant pause between the ship’s interiors and the air outside. Take a moment to enjoy the view.",
    lookFor: 'Look for the large blue-and-cream postcard near the veranda’s central passage.',
    reading: {
      title: 'A sheltered room with a Riviera name',
      context: 'The room’s name, class and designer are identified by Genoa’s photographic archive.',
    },
    factIds: ['portofino-name', 'portofino-architect'], sourceIds: ['portofinoClass', 'portofinoDesign'], estimatedMinutes: 2.6,
    questions: [
      question('portofino-class', 'Which passenger class used Veranda Portofino?', [['a', 'Cabin class'], ['b', 'First class'], ['c', 'Tourist class']], 'a', 'The class name is also the word for a passenger’s room.', 'Portofino was the cabin-class veranda.', ['portofinoClass']),
      question('portofino-room', 'What kind of place was Portofino aboard this ship?', [['a', 'The navigation bridge'], ['b', 'The main restaurant'], ['c', 'A sheltered veranda']], 'c', 'Think of a sheltered place to sit beside the open deck.', 'Veranda Portofino was a sheltered passenger room associated with the cabin-class pool terrace.', ['portofinoClass']),
    ],
  },
  {
    id: 'a-view-from-the-bridge', title: 'A view from the bridge', destinationId: 'bridge',
    zoneIds: ['bridge'], anchor: { x: -2.5, y: 22.4, z: -60 }, artifactType: 'compass',
    souvenir: { name: 'A compass keepsake', description: 'A decorative reminder of the ship’s navigation spaces.' },
    intro: "Look ahead through the bridge windows, then return your gaze to the instruments. A period film shows the captain using a sextant. It also demonstrates the engine-order telegraph, which sent power requests to the machinery spaces. Your compass keepsake remembers this part of the ship, while the broad view offers a quiet moment of its own.",
    lookFor: 'Look for the large round compass keepsake on a display behind the wheel.',
    reading: {
      title: 'Keeping the ship on her way',
      context: 'These scenes are documented in a period film whose exact filming year is unconfirmed.',
    },
    factIds: ['sextant-navigation', 'engine-telegraph'], sourceIds: ['film1960s'], estimatedMinutes: 2.7,
    questions: [
      question('bridge-sight', 'Which instrument does the captain use in the period film?', [['a', 'A typewriter'], ['b', 'A sextant'], ['c', 'A barometer']], 'b', 'Its name begins with S; it is the navigation instrument among the choices.', 'The film shows the captain using a sextant.', ['film1960s']),
      question('bridge-orders', 'What did the engine-order telegraph communicate?', [['a', 'Power requests'], ['b', 'Dinner reservations'], ['c', 'Passenger greetings']], 'a', 'The message concerned the engines and how much power was needed.', 'It communicated power requests from the bridge to the machinery spaces.', ['film1960s']),
    ],
  },
  {
    id: 'open-sea-finale', title: 'The open sea', destinationId: 'pool',
    zoneIds: ['pool'], anchor: { x: 2.5, y: 18.8, z: 43.2 }, artifactType: 'pennant',
    souvenir: { name: 'An ocean pennant', description: 'The final keepsake of your unhurried journey around the ship.' },
    intro: "Take a comfortable place by the pool approach and look towards the open water. The passenger plan shows three principal aft pool terraces, one for each class. In all, the ship had five pools, including two for children. With your final pennant collected, you can linger over the changing light and the ocean for as long as you like.",
    lookFor: 'Look for the large blue pennant just ahead of the pool, beside the clear central approach.',
    reading: {
      title: 'Terraces facing the ocean',
      context: 'The terrace arrangement follows the October 1959 pre-service plan; the total pool count comes from the archival collection description.',
    },
    factIds: ['stepped-pools', 'children-pools'], sourceIds: ['plan1959', 'ansaldoCollection'], estimatedMinutes: 2.6,
    questions: [
      question('pool-terraces', 'How many principal aft pool terraces served the three passenger classes?', [['a', 'One'], ['b', 'Four'], ['c', 'Three']], 'c', 'Count one terrace for first class, one for cabin class and one for tourist class.', 'The principal pools were arranged on three stepped aft terraces.', ['plan1959']),
      question('smaller-pools', 'Two of the ship’s five pools were intended for whom?', [['a', 'Officers'], ['b', 'Children'], ['c', 'Diving instructors']], 'b', 'They were for the youngest passengers.', 'Two of the five swimming pools were for children.', ['ansaldoCollection']),
    ],
  },
];

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

// Coordinates are floor heights. Ship geometry supplies the display's height.
// The ship builder checked all eight anchors for clearance and visibility.
export const JOURNEY_STOPS = deepFreeze(localizedStops(stops).map(stop => ({
  ...stop,
  // Keep factual provenance attached even though the gentle reading is shorter
  // than the complete historical cards used elsewhere in the walkthrough.
  factIds: stop.factIds.map(id => fact(id).id),
  reading: { ...stop.reading, paragraphs: [stop.intro], body: stop.intro },
  collectionRadius: 3.2,
})));

export const JOURNEY_INFO = deepFreeze({
  id: 'leonardo-discovery', version: 1, title: 'An Afternoon at Sea',
  description: 'Eight places, eight keepsakes, and small stories from life aboard. Take your time; you can pause, read an answer, or return to wandering whenever you wish.',
  estimatedMinutes: { min: 18, max: 25 },
  estimatedMinutesNote: 'A suggested length, with no clock or deadline.',
  souvenirNote: 'The collectible keepsakes are designed for this game. They are not original historic artifacts.',
});

export const JOURNEY_CONCLUSION = deepFreeze({
  title: 'Your time at sea',
  body: 'Your eight keepsakes now recall a journey from the welcoming foyer to the open decks. There is nothing more you need to do. Stay with the ocean, enjoy the changing light, or wander back to a favourite room.',
  collectionTitle: 'Your shipboard keepsakes',
  continueLabel: 'Enjoy the ocean',
  wanderLabel: 'Keep wandering',
});
