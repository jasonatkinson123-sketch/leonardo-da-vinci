// A small, source-linked paper. Each item identifies its own period and,
// where relevant, distinguishes other ships from Leonardo da Vinci.
import {FACTS,FACT_SOURCES} from './facts-data.js';

export function passengerNews(t){
  const fromArchive=id=>{
    const f=FACTS.find(entry=>entry.id===id),source=FACT_SOURCES[f.sourceIds[0]];
    return {title:f.title,body:f.body,label:source.title,url:source.url};
  };
  return [
    fromArchive('news-by-teletype'),
    {
      title:t('Dressed for the deck','Una foto sul ponte'),
      body:t('In a 1965 snapshot aboard Leonardo da Vinci, Mrs Frasca wears a dark patterned dress and carries a pale handbag. Beside her, her little boy faces the camera in sunglasses.',
        'In una foto del 1965 sulla Leonardo da Vinci, la signora Frasca indossa un abito scuro a fantasia e porta una borsa chiara. Accanto a lei, il figlio guarda verso l’obiettivo con gli occhiali da sole.'),
      label:t('Pier 21 · Frasca family photograph','Pier 21 · Foto della famiglia Frasca'),
      url:'https://pier21.ca/photographs-travelling-ship'
    },
    {
      title:t('A ticket to a new home','Un biglietto per una nuova vita'),
      body:t('The Italian Line’s 1966 North America fare booklet listed Leonardo da Vinci among its ships. Alongside fares for three classes, the company offered reduced tourist rates to emigrants.',
        'Nell’opuscolo delle tariffe per il Nord America del 1966, la Società Italia elencava anche la Leonardo da Vinci. Accanto ai prezzi delle tre classi, la compagnia proponeva tariffe ridotte in classe turistica per gli emigranti.'),
      label:'Italian Liners Historical Society · A.11',
      url:'https://www.italianliners.com/_files/ugd/d789d1_18526372215f48ad8e97478ebdefcd17.pdf#page=11'
    },
    {
      title:t('From a birthday to an anniversary','Da un compleanno a un anniversario'),
      body:t('Tino Masecchia turned ten on the day his family left their Italian village in 1965. They crossed on another liner, Queen Frederica, and reached Halifax on his parents’ twentieth wedding anniversary.',
        'Tino Masecchia compiva dieci anni il giorno in cui la famiglia lasciò il paese nel Lazio, nel 1965. Viaggiarono su un altro transatlantico, la Queen Frederica, e arrivarono ad Halifax il giorno del ventesimo anniversario di matrimonio dei genitori.'),
      label:t('Pier 21 · Tino’s own account','Pier 21 · Il racconto di Tino'),
      url:'https://pier21.ca/culture-trunks/italy/stories/tino-masecchia'
    },
    {
      title:t('Which bag stays with you?','Quale valigia porti con te?'),
      body:t('Long before Leonardo da Vinci sailed, an Italian Line luggage label had a removable strip. A passenger could tear it off to signal that the bag would be unnecessary at sea. What would you keep close at hand?',
        'Già prima del varo della Leonardo da Vinci, un’etichetta per bagagli della compagnia aveva una striscia da staccare se la valigia non serviva durante la traversata. Che cosa avresti tenuto a portata di mano?'),
      label:t('Sotheran’s · Label from around 1930, p. 54','Sotheran’s · Etichetta del 1930 circa, p. 54'),
      url:'https://media.sotherans.co.uk/PDF/posters25.pdf#page=54'
    },
    {
      title:t('The price of a crossing','Il costo della traversata'),
      body:t('Looking back at the mid-sixties, travel specialist Rosario Mariani put the cost of a crossing in a four-berth tourist cabin at just under $600. His estimate covers the period in general. The price for this particular ship remains uncertain.',
        'Ripensando alla metà degli anni Sessanta, l’esperto di viaggi Rosario Mariani stimava in poco meno di 600 dollari una traversata in cabina a quattro posti, in classe turistica. È una stima generale dell’epoca. Il prezzo preciso su questa nave resta incerto.'),
      label:'National Italian American Foundation · 2016',
      url:'https://niafblog.wordpress.com/2016/03/10/un-minuto-con-55/'
    },
    fromArchive('ship-printshop'),
    fromArchive('barber-shops')
  ];
}
