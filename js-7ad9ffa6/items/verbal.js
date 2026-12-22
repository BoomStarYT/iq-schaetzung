// Verbal reasoning and crystallized items. German and English lists are written
// separately (not translated word for word) because vocabulary difficulty does not
// survive translation. The first option in "o" is always the correct one; the
// display order is shuffled deterministically below.
import { seeded, shuffle, TAG } from './draw.js';
import * as de from './verbal-de.js';
import * as en from './verbal-en.js';

const analogies = {
  de: [
    ['A01', -2.4, 'Ärztin : Krankenhaus = Lehrerin : ?', ['Schule', 'Unterricht', 'Klasse', 'Buch', 'Ferien']],
    ['A02', -2.0, 'Durst : trinken = Müdigkeit : ?', ['schlafen', 'gähnen', 'Bett', 'Nacht', 'wach']],
    ['A03', -1.6, 'Thermometer : Temperatur = Waage : ?', ['Gewicht', 'Kilogramm', 'Küche', 'Metall', 'Preis']],
    ['A04', -1.2, 'Autor : Roman = Komponist : ?', ['Sinfonie', 'Orchester', 'Dirigent', 'Klavier', 'Konzertsaal']],
    ['A05', -0.9, 'Quadrat : Würfel = Kreis : ?', ['Kugel', 'Oval', 'Kegel', 'Ring', 'Radius']],
    ['A06', -0.4, 'Symptom : Krankheit = Rauch : ?', ['Feuer', 'Asche', 'Schornstein', 'Luft', 'Feuerwehr']],
    ['A07', 0.0, 'Archipel : Insel = Galaxie : ?', ['Stern', 'Weltall', 'Umlaufbahn', 'Teleskop', 'Schwerkraft']],
    ['A08', 0.4, 'vorsichtig : ängstlich = sparsam : ?', ['geizig', 'arm', 'reich', 'grosszügig', 'verschwenderisch']],
    ['A09', 0.8, 'Prolog : Epilog = Ouvertüre : ?', ['Finale', 'Arie', 'Pause', 'Bühne', 'Oper']],
    ['A10', 1.2, 'Hypothese : Experiment = Anklage : ?', ['Gerichtsverfahren', 'Urteil', 'Richter', 'Straftat', 'Gefängnis']],
    ['A11', 1.6, 'Euphemismus : beschönigen = Hyperbel : ?', ['übertreiben', 'vergleichen', 'verschweigen', 'wiederholen', 'verspotten']],
    ['A12', 2.0, 'altruistisch : Egoist = asketisch : ?', ['Geniesser', 'Mönch', 'Verzicht', 'Einsiedler', 'Hunger']],
  ],
  en: [
    ['A01', -2.4, 'doctor : hospital = teacher : ?', ['school', 'lesson', 'pupil', 'book', 'holiday']],
    ['A02', -2.0, 'thirst : drink = tiredness : ?', ['sleep', 'yawn', 'bed', 'night', 'awake']],
    ['A03', -1.6, 'thermometer : temperature = scales : ?', ['weight', 'kilogram', 'kitchen', 'metal', 'price']],
    ['A04', -1.2, 'author : novel = composer : ?', ['symphony', 'orchestra', 'conductor', 'piano', 'concert hall']],
    ['A05', -0.9, 'square : cube = circle : ?', ['sphere', 'oval', 'cone', 'ring', 'radius']],
    ['A06', -0.4, 'symptom : disease = smoke : ?', ['fire', 'ash', 'chimney', 'air', 'firefighter']],
    ['A07', 0.0, 'archipelago : island = galaxy : ?', ['star', 'universe', 'orbit', 'telescope', 'gravity']],
    ['A08', 0.4, 'cautious : fearful = thrifty : ?', ['stingy', 'poor', 'rich', 'generous', 'wasteful']],
    ['A09', 0.8, 'prologue : epilogue = overture : ?', ['finale', 'aria', 'interval', 'stage', 'opera']],
    ['A10', 1.2, 'hypothesis : experiment = accusation : ?', ['trial', 'verdict', 'judge', 'crime', 'prison']],
    ['A11', 1.6, 'euphemism : soften = hyperbole : ?', ['exaggerate', 'compare', 'conceal', 'repeat', 'mock']],
    ['A12', 2.0, 'altruistic : egoist = ascetic : ?', ['hedonist', 'monk', 'sacrifice', 'hermit', 'hunger']],
  ],
};

// [id, b, premises, question, options]; same logical form in both languages
const logic = {
  de: [
    ['L01', -1.8, 'Anna ist grösser als Ben. Ben ist grösser als Clara.', 'Wer ist am kleinsten?', ['Clara', 'Anna', 'Ben', 'Alle sind gleich gross.', 'Das lässt sich nicht bestimmen.']],
    ['L02', -0.7, 'Alle Mirks sind Talen. Kein Tale ist ein Fosch.', 'Welche Aussage folgt zwingend?', ['Kein Mirk ist ein Fosch.', 'Alle Talen sind Mirks.', 'Einige Mirks sind Foschs.', 'Alle Foschs sind Mirks.', 'Keine dieser Aussagen folgt zwingend.']],
    ['L03', -0.5, 'Wenn es regnet, ist die Strasse nass. Die Strasse ist nicht nass.', 'Was folgt zwingend?', ['Es regnet nicht.', 'Es regnet.', 'Es hat vorher geregnet.', 'Es wird bald regnen.', 'Es lässt sich nichts über den Regen sagen.']],
    ['L04', -0.1, 'Lea, Mia, Noah, Paul und Tim stehen in einer Reihe. Mia steht direkt vor Noah. Lea steht ganz hinten. Paul steht irgendwo vor Mia, aber nicht ganz vorne.', 'Wer steht ganz vorne?', ['Tim', 'Paul', 'Mia', 'Noah', 'Das lässt sich nicht bestimmen.']],
    ['L05', 0.2, 'Wenn die Lampe leuchtet, ist der Schalter an. Der Schalter ist an.', 'Was folgt zwingend für die Lampe?', ['Es lässt sich nicht sagen, ob sie leuchtet.', 'Sie leuchtet.', 'Sie leuchtet nicht.', 'Sie ist kaputt.', 'Sie leuchtet nur manchmal.']],
    ['L06', 0.4, 'Einige Dorps sind Lams. Alle Lams sind Kesse.', 'Welche Aussage folgt zwingend?', ['Einige Dorps sind Kesse.', 'Alle Dorps sind Kesse.', 'Kein Dorp ist ein Kess.', 'Alle Kesse sind Lams.', 'Keine dieser Aussagen folgt zwingend.']],
    ['L07', 0.9, 'Ein Preis liegt in genau einer von drei Kisten.\nKiste A: «Der Preis ist in dieser Kiste.»\nKiste B: «Der Preis ist nicht in dieser Kiste.»\nKiste C: «Der Preis ist nicht in Kiste A.»\nGenau eine der drei Aufschriften ist wahr.', 'Wo liegt der Preis?', ['in Kiste B', 'in Kiste A', 'in Kiste C', 'in Kiste A oder C, beides ist möglich', 'Das lässt sich nicht bestimmen.']],
    ['L08', 1.2, 'Eine von vier Personen hat die Vase zerbrochen.\nAli: «Ben war es.»\nBen: «Dana war es.»\nCem: «Ich war es nicht.»\nDana: «Was Ben sagt, stimmt nicht.»\nGenau eine der vier Aussagen ist falsch.', 'Wer war es?', ['Ben', 'Ali', 'Cem', 'Dana', 'Das lässt sich nicht bestimmen.']],
    ['L09', 1.5, 'Kein Ven ist ein Rak. Einige Raks sind Tolme.', 'Welche Aussage folgt zwingend?', ['Einige Tolme sind keine Vens.', 'Einige Vens sind keine Tolme.', 'Kein Ven ist ein Tolm.', 'Einige Vens sind Tolme.', 'Keine dieser Aussagen folgt zwingend.']],
  ],
  en: [
    ['L01', -1.8, 'Anna is taller than Ben. Ben is taller than Clara.', 'Who is the shortest?', ['Clara', 'Anna', 'Ben', 'They are all the same height.', 'It cannot be determined.']],
    ['L02', -0.7, 'All mirks are talens. No talen is a fosh.', 'Which statement must be true?', ['No mirk is a fosh.', 'All talens are mirks.', 'Some mirks are foshes.', 'All foshes are mirks.', 'None of these must be true.']],
    ['L03', -0.5, 'If it is raining, the street is wet. The street is not wet.', 'What must be true?', ['It is not raining.', 'It is raining.', 'It rained earlier.', 'It will rain soon.', 'Nothing can be said about the rain.']],
    ['L04', -0.1, 'Lea, Mia, Noah, Paul and Tim stand in a queue. Mia is directly in front of Noah. Lea is at the very back. Paul is somewhere in front of Mia, but not at the very front.', 'Who is at the very front?', ['Tim', 'Paul', 'Mia', 'Noah', 'It cannot be determined.']],
    ['L05', 0.2, 'If the lamp is lit, the switch is on. The switch is on.', 'What must be true about the lamp?', ['It cannot be said whether it is lit.', 'It is lit.', 'It is not lit.', 'It is broken.', 'It is only lit sometimes.']],
    ['L06', 0.4, 'Some dorps are lams. All lams are kesses.', 'Which statement must be true?', ['Some dorps are kesses.', 'All dorps are kesses.', 'No dorp is a kess.', 'All kesses are lams.', 'None of these must be true.']],
    ['L07', 0.9, 'A prize is in exactly one of three boxes.\nBox A: “The prize is in this box.”\nBox B: “The prize is not in this box.”\nBox C: “The prize is not in box A.”\nExactly one of the three labels is true.', 'Where is the prize?', ['in box B', 'in box A', 'in box C', 'in box A or C, both are possible', 'It cannot be determined.']],
    ['L08', 1.2, 'One of four people broke the vase.\nAli: “It was Ben.”\nBen: “It was Dana.”\nCem: “It was not me.”\nDana: “What Ben says is not true.”\nExactly one of the four statements is false.', 'Who did it?', ['Ben', 'Ali', 'Cem', 'Dana', 'It cannot be determined.']],
    ['L09', 1.5, 'No ven is a rak. Some raks are tolms.', 'Which statement must be true?', ['Some tolms are not vens.', 'Some vens are not tolms.', 'No ven is a tolm.', 'Some vens are tolms.', 'None of these must be true.']],
  ],
};

const vocabulary = {
  de: [
    ['V01', -2.8, 'beginnen', ['anfangen', 'beenden', 'warten', 'suchen', 'ändern']],
    ['V02', -2.2, 'mutig', ['tapfer', 'müde', 'höflich', 'stark', 'laut']],
    ['V03', -1.8, 'Zorn', ['Wut', 'Angst', 'Trauer', 'Neid', 'Freude']],
    ['V04', -0.9, 'dubios', ['zweifelhaft', 'doppelt', 'dumpf', 'lustig', 'sicher']],
    ['V05', -0.6, 'penibel', ['übergenau', 'peinlich', 'beweglich', 'schmerzhaft', 'gemein']],
    ['V06', -0.3, 'Diskrepanz', ['Unstimmigkeit', 'Verschwiegenheit', 'Streitgespräch', 'Benachteiligung', 'Scheibe']],
    ['V07', 0.0, 'eloquent', ['redegewandt', 'elegant', 'wohlhabend', 'gehorsam', 'schweigsam']],
    ['V08', 0.1, 'obsolet', ['veraltet', 'geheim', 'verboten', 'dunkel', 'vollständig']],
    ['V09', 0.4, 'sukzessiv', ['schrittweise', 'erfolgreich', 'saugfähig', 'plötzlich', 'gemeinsam']],
    ['V10', 0.6, 'Affront', ['Beleidigung', 'Vorderseite', 'Zuneigung', 'Grenze', 'Auftrag']],
    ['V11', 1.0, 'lapidar', ['kurz und knapp', 'lächerlich', 'träge', 'unverständlich', 'zerbrechlich']],
    ['V12', 1.3, 'prätentiös', ['anmassend', 'kostbar', 'vorbeugend', 'vorläufig', 'ursprünglich']],
    ['V13', 1.6, 'kolportieren', ['weitererzählen', 'transportieren', 'mitarbeiten', 'verkleinern', 'abbrechen']],
    ['V14', 1.9, 'ephemer', ['flüchtig', 'weiblich', 'ansteckend', 'erhaben', 'giftig']],
    ['V15', 2.2, 'insinuieren', ['unterstellen', 'versichern', 'auslöschen', 'einspritzen', 'beschleunigen']],
  ],
  en: [
    ['V01', -2.8, 'begin', ['start', 'end', 'wait', 'search', 'change']],
    ['V02', -2.2, 'huge', ['enormous', 'narrow', 'heavy', 'ancient', 'bright']],
    ['V03', -1.8, 'brave', ['courageous', 'tired', 'polite', 'strong', 'loud']],
    ['V04', -0.9, 'reluctant', ['unwilling', 'eager', 'careless', 'relaxed', 'related']],
    ['V05', -0.6, 'dubious', ['doubtful', 'double', 'funny', 'certain', 'gloomy']],
    ['V06', -0.3, 'obsolete', ['outdated', 'secret', 'forbidden', 'absolute', 'complete']],
    ['V07', 0.0, 'candid', ['frank', 'sweet', 'hidden', 'cautious', 'bright']],
    ['V08', 0.1, 'eloquent', ['articulate', 'elegant', 'wealthy', 'obedient', 'silent']],
    ['V09', 0.4, 'mitigate', ['lessen', 'argue', 'relocate', 'copy', 'worsen']],
    ['V10', 0.6, 'affront', ['insult', 'surface', 'affection', 'border', 'task']],
    ['V11', 1.0, 'ephemeral', ['short-lived', 'feminine', 'contagious', 'sublime', 'poisonous']],
    ['V12', 1.3, 'laconic', ['terse', 'lazy', 'milky', 'tearful', 'unclear']],
    ['V13', 1.6, 'obfuscate', ['make unclear', 'block', 'refuse', 'clarify', 'offend']],
    ['V14', 1.9, 'perspicacious', ['shrewd', 'stubborn', 'sweaty', 'doubtful', 'fragrant']],
    ['V15', 2.2, 'pusillanimous', ['cowardly', 'generous', 'sickly', 'youthful', 'cruel']],
  ],
};

const knowledge = {
  de: [
    ['K01', -2.8, 'Welches Organ pumpt das Blut durch den Körper?', ['Herz', 'Lunge', 'Leber', 'Niere', 'Magen']],
    ['K02', -2.0, 'Auf welchem Kontinent liegt Kenia?', ['Afrika', 'Asien', 'Südamerika', 'Europa', 'Australien']],
    ['K03', -1.7, 'Wer schrieb «Romeo und Julia»?', ['William Shakespeare', 'Charles Dickens', 'Johann Wolfgang von Goethe', 'Jane Austen', 'Homer']],
    ['K04', -1.1, 'Welches Gas nehmen Pflanzen bei der Fotosynthese aus der Luft auf?', ['Kohlendioxid', 'Sauerstoff', 'Stickstoff', 'Wasserstoff', 'Helium']],
    ['K05', -0.7, 'Welcher Planet ist der Sonne am nächsten?', ['Merkur', 'Venus', 'Mars', 'Erde', 'Jupiter']],
    ['K06', -0.3, 'Für welches Element steht das chemische Symbol Au?', ['Gold', 'Silber', 'Aluminium', 'Kupfer', 'Argon']],
    ['K07', 0.0, 'Was ist die Hauptstadt von Australien?', ['Canberra', 'Sydney', 'Melbourne', 'Perth', 'Wellington']],
    ['K08', 0.3, 'In welchem Organ wird Insulin gebildet?', ['Bauchspeicheldrüse', 'Leber', 'Niere', 'Milz', 'Schilddrüse']],
    ['K09', 0.6, 'Wer malte das Bild «Guernica»?', ['Pablo Picasso', 'Salvador Dalí', 'Joan Miró', 'Francisco de Goya', 'Henri Matisse']],
    ['K10', 0.8, 'Welche Schrift konnte dank des Steins von Rosette entziffert werden?', ['ägyptische Hieroglyphen', 'Keilschrift', 'Maya-Schrift', 'Runen', 'Linear B']],
    ['K11', 1.1, 'Wer schrieb die «Kritik der reinen Vernunft»?', ['Immanuel Kant', 'Friedrich Nietzsche', 'Georg Wilhelm Friedrich Hegel', 'René Descartes', 'David Hume']],
    ['K12', 1.5, 'Was besagt der zweite Hauptsatz der Thermodynamik über die Entropie eines abgeschlossenen Systems?', ['Sie nimmt nie ab.', 'Sie nimmt nie zu.', 'Sie bleibt immer gleich.', 'Sie ist immer null.', 'Sie entspricht der Temperatur.']],
    ['K13', 1.8, 'In welcher Einheit wird die elektrische Kapazität angegeben?', ['Farad', 'Henry', 'Tesla', 'Weber', 'Siemens']],
  ],
  en: [
    ['K01', -2.8, 'Which organ pumps blood through the body?', ['heart', 'lungs', 'liver', 'kidney', 'stomach']],
    ['K02', -2.0, 'On which continent is Kenya?', ['Africa', 'Asia', 'South America', 'Europe', 'Australia']],
    ['K03', -1.7, 'Who wrote “Romeo and Juliet”?', ['William Shakespeare', 'Charles Dickens', 'Johann Wolfgang von Goethe', 'Jane Austen', 'Homer']],
    ['K04', -1.1, 'Which gas do plants take from the air for photosynthesis?', ['carbon dioxide', 'oxygen', 'nitrogen', 'hydrogen', 'helium']],
    ['K05', -0.7, 'Which planet is closest to the Sun?', ['Mercury', 'Venus', 'Mars', 'Earth', 'Jupiter']],
    ['K06', -0.3, 'Which element has the chemical symbol Au?', ['gold', 'silver', 'aluminium', 'copper', 'argon']],
    ['K07', 0.0, 'What is the capital of Australia?', ['Canberra', 'Sydney', 'Melbourne', 'Perth', 'Wellington']],
    ['K08', 0.3, 'Which organ produces insulin?', ['pancreas', 'liver', 'kidney', 'spleen', 'thyroid']],
    ['K09', 0.6, 'Who painted “Guernica”?', ['Pablo Picasso', 'Salvador Dalí', 'Joan Miró', 'Francisco de Goya', 'Henri Matisse']],
    ['K10', 0.8, 'Which script was deciphered with the help of the Rosetta Stone?', ['Egyptian hieroglyphs', 'cuneiform', 'Maya script', 'runes', 'Linear B']],
    ['K11', 1.1, 'Who wrote the “Critique of Pure Reason”?', ['Immanuel Kant', 'Friedrich Nietzsche', 'Georg Wilhelm Friedrich Hegel', 'René Descartes', 'David Hume']],
    ['K12', 1.5, 'What does the second law of thermodynamics say about the entropy of an isolated system?', ['It never decreases.', 'It never increases.', 'It always stays the same.', 'It is always zero.', 'It equals the temperature.']],
    ['K13', 1.8, 'In which unit is electrical capacitance measured?', ['farad', 'henry', 'tesla', 'weber', 'siemens']],
  ],
};

function mix(id, opts, keepLast) {
  // options such as "cannot be determined" stay at the end, as is usual in tests
  const n = [...id].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7);
  const idx = opts.map((_, i) => i), free = keepLast ? idx.slice(0, -1) : idx;
  const order = [...shuffle(free, seeded(n)), ...(keepLast ? [opts.length - 1] : [])];
  return { options: order.map((i) => opts[i]), key: order.indexOf(0) };
}
const simple = (type, a) => (list) => list.map(([id, b, stem, o, hint], i) => ({ id, slot: id.slice(0, 3), type, a, b, c: 1 / o.length, stem, hint, ...mix(id, o, false) }));
const L = (list) => list.map(([id, b, text, stem, o, hint]) => ({ id, slot: id.slice(0, 3), type: 'logic', a: 1.2, b, c: 1 / o.length, text, stem, hint, last: true, ...mix(id, o, true) }));
// Every task has four versions of about the same difficulty: the first one stands above, the
// others and the explanations are in verbal-de.js and verbal-en.js.
const MORE = { de, en };
const four = (src, type, fn) => Object.fromEntries(['de', 'en'].map((lang) => [lang, fn(src[lang].flatMap((row) => {
  const [hint, ...rest] = MORE[lang][type][row[0]];
  return [[...row, hint], ...rest.map((x, i) => (type === 'logic' ? [row[0] + TAG[i + 1], row[1], ...x, hint] : [row[0] + TAG[i + 1], row[1], ...x]))];
})).map((it) => ({ ...it, v: Math.max(0, TAG.indexOf(it.id.slice(3))) }))]));

export const analogyItems = four(analogies, 'analogy', simple('analogy', 1.2));
export const logicItems = four(logic, 'logic', L);
export const vocabularyItems = four(vocabulary, 'vocabulary', simple('vocabulary', 1.3));
export const knowledgeItems = four(knowledge, 'knowledge', simple('knowledge', 1.1));

export const verbalWarmup = {
  de: {
    analogy: simple('analogy', 1)([['AW1', 0, 'Vogel : Luft = Fisch : ?', ['Wasser', 'Schuppe', 'Angel', 'Netz', 'Hai']], ['AW2', 0, 'heiss : kalt = hell : ?', ['dunkel', 'Licht', 'Lampe', 'warm', 'Sonne']]]),
    logic: L([['LW1', 0, 'Alle Katzen sind Tiere. Minka ist eine Katze.', 'Was folgt zwingend?', ['Minka ist ein Tier.', 'Alle Tiere sind Katzen.', 'Minka ist kein Tier.', 'Minka ist das einzige Tier.', 'Keine dieser Aussagen folgt zwingend.']]]),
    vocabulary: simple('vocabulary', 1)([['VW1', 0, 'schnell', ['rasch', 'langsam', 'gross', 'leise', 'schwer']]]),
    knowledge: simple('knowledge', 1)([['KW1', 0, 'Wie viele Tage hat ein Schaltjahr?', ['366', '365', '364', '360', '367']]]),
  },
  en: {
    analogy: simple('analogy', 1)([['AW1', 0, 'bird : air = fish : ?', ['water', 'scale', 'fishing rod', 'net', 'shark']], ['AW2', 0, 'hot : cold = bright : ?', ['dark', 'light', 'lamp', 'warm', 'sun']]]),
    logic: L([['LW1', 0, 'All cats are animals. Minka is a cat.', 'What must be true?', ['Minka is an animal.', 'All animals are cats.', 'Minka is not an animal.', 'Minka is the only animal.', 'None of these must be true.']]]),
    vocabulary: simple('vocabulary', 1)([['VW1', 0, 'fast', ['quick', 'slow', 'big', 'quiet', 'heavy']]]),
    knowledge: simple('knowledge', 1)([['KW1', 0, 'How many days are there in a leap year?', ['366', '365', '364', '360', '367']]]),
  },
};
