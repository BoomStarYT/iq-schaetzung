// Three optional parts that were added later: memory, reading, moral values.
//  memory : digit span and Corsi span, procedure as usual (one item per second, two trials
//           per length, stop after two misses), age norms from Monaco et al. (2013/2015)
//  reading: own texts and questions; processes named as in the PISA 2018 framework
//  moral  : IPIP items (public domain); German wording is our own translation. The item
//           marked "own" was written for this site. No total and no right or wrong.
import { seeded, shuffle } from './draw.js';
const T = (de, en) => ({ de, en });

export const WORDS = {
  de: ['Lampe', 'Fluss', 'Nagel', 'Kuchen', 'Zebra', 'Mantel', 'Brücke', 'Wolke', 'Gitarre', 'Teppich', 'Löffel', 'Vulkan'],
  en: ['lamp', 'river', 'nail', 'cake', 'zebra', 'coat', 'bridge', 'cloud', 'guitar', 'carpet', 'spoon', 'volcano'],
};
const memory = [
  { id: 'words', kind: 'wordshow' },
  { id: 'forward', kind: 'digits', back: false, from: 3, to: 9 },
  { id: 'backward', kind: 'digits', back: true, from: 2, to: 8 },
  { id: 'corsi', kind: 'corsi', from: 2, to: 9 },
  { id: 'recall', kind: 'wordrecall', seconds: 90 },
];

export const TEXTS = [
  T({ title: 'Gemeinschaftsgarten Lindenhof', body: [
    'Der Gemeinschaftsgarten Lindenhof ist vom 1. April bis zum 31. Oktober geöffnet. Wer ein Beet hat, bekommt einen Schlüssel für das Gartentor. Der Schlüssel darf nicht weitergegeben werden. Besuch ist willkommen, solange jemand mit einem Beet dabei ist.',
    'Gegossen wird nur vor 10 Uhr und nach 18 Uhr, weil mittags zu viel Wasser verdunstet. Das Wasser kommt aus zwei Regentonnen. Sind beide leer, darf der Hahn am Schuppen benutzt werden, aber nur mit der Giesskanne und nicht mit dem Schlauch.',
    'Jedes Beet muss bis Ende Mai bepflanzt sein. Liegt es danach noch brach, geht es an die nächste Person auf der Warteliste. Diese Regel gibt es erst seit letztem Jahr: Im Sommer davor blieben sieben von vierzig Beeten leer, während zwölf Leute auf einen Platz warteten.'] },
  { title: 'Lindenhof community garden', body: [
    'The Lindenhof community garden is open from 1 April to 31 October. Everyone who has a plot gets a key to the garden gate. The key must not be passed on. Visitors are welcome as long as somebody with a plot is with them.',
    'Watering is only allowed before 10 a.m. and after 6 p.m., because too much water evaporates around midday. The water comes from two rain barrels. If both are empty, the tap by the shed may be used, but only with a watering can and not with the hose.',
    'Every plot has to be planted by the end of May. If it is still bare after that, it goes to the next person on the waiting list. This rule has only existed since last year: the summer before, seven of the forty plots stayed empty while twelve people were waiting for a place.'] }),
  T({ title: 'Langsamer über den Sund', body: [
    'Die Fähre zwischen der Insel Norva und dem Festland braucht seit dem Frühling 52 statt 40 Minuten. Die Reederei hat das Tempo gesenkt, weil ein Schiff bei hoher Geschwindigkeit unverhältnismässig viel Treibstoff verbrennt. Im ersten halben Jahr sank der Verbrauch um fast ein Drittel, obwohl gleich viele Fahrten stattfanden.',
    'Auf der Insel war der Ärger zuerst gross. Vor allem die Handwerksbetriebe befürchteten, dass ihre Leute weniger Aufträge schaffen. Eine Umfrage im Herbst ergab jedoch ein anderes Bild: Von den 210 Befragten, die regelmässig pendeln, fanden 124 die längere Fahrt inzwischen angenehm, weil sie die Zeit zum Lesen oder Arbeiten nutzen. Wer im Herbst nicht mehr pendelte, wurde allerdings nicht befragt.',
    'Die Reederei will das langsame Tempo deshalb beibehalten. Der Inselrat stimmt zu, stellt aber eine Bedingung: Abends soll ein zusätzliches Schiff fahren, denn die letzte Fähre verlässt das Festland nun so früh, dass man nach einer Theatervorstellung nicht mehr nach Hause kommt. Ob in diesem Fall noch Treibstoff gespart wird, hat bisher niemand ausgerechnet.'] },
  { title: 'Slower across the sound', body: [
    'Since spring, the ferry between the island of Norva and the mainland has taken 52 minutes instead of 40. The shipping company reduced the speed because a ship burns disproportionately more fuel when it goes fast. In the first six months consumption fell by almost a third, although the number of crossings stayed the same.',
    'At first there was a lot of anger on the island. Craft businesses in particular feared that their people would get fewer jobs done. A survey in autumn, however, painted a different picture: of the 210 regular commuters who were asked, 124 had come to find the longer crossing pleasant because they use the time to read or work. People who no longer commuted by autumn were not asked, though.',
    'The company therefore wants to keep the slower speed. The island council agrees but sets one condition: an additional ship should run in the evening, because the last ferry now leaves the mainland so early that you can no longer get home after a theatre performance. Whether any fuel would still be saved in that case has not been worked out by anyone so far.'] }),
  T({ title: 'Über das Vergessen', body: [
    'Wir behandeln das Vergessen gern als Panne. Ein Name fällt uns nicht ein, und schon sprechen wir von einem schlechten Gedächtnis. Dabei wäre ein Kopf, der alles behält, keineswegs ein besserer Kopf. Wer sich an jede einzelne Tür erinnert, durch die er je gegangen ist, weiss noch nicht, was eine Tür ist. Dafür muss er absehen können von Farbe, Klinke und Kratzern.',
    'Man wende nicht ein, das sei ein Lob der Nachlässigkeit. Eine Bibliothekarin, die veraltete Bücher aussortiert, ist nicht nachlässig; sie sorgt dafür, dass man die übrigen findet. Ähnlich scheint unser Gedächtnis zu verfahren, nur dass es uns nicht um Erlaubnis fragt. Gerade das macht es uns verdächtig: Wir bemerken das Aussortieren erst, wenn ausnahmsweise das Falsche fehlt. Von den tausend Malen, in denen es uns entlastet hat, erfahren wir nichts.',
    'Daraus folgt freilich nicht, dass jedes Vergessen nützlich wäre. Wer einen Termin oder ein Versprechen vergisst, dem hilft der Hinweis auf die Bibliothekarin wenig. Es folgt nur, dass die Klage über das Vergessen eine schlechte Buchhaltung führt: Sie verzeichnet die Verluste und verschweigt die Gewinne.'] },
  { title: 'On forgetting', body: [
    'We like to treat forgetting as a malfunction. A name escapes us, and at once we speak of a bad memory. Yet a mind that kept everything would by no means be a better mind. Someone who remembers every single door they have ever walked through does not yet know what a door is. For that, they must be able to disregard colour, handle and scratches.',
    'Let nobody object that this is praise of carelessness. A librarian who removes outdated books is not careless; she makes sure that the remaining ones can be found. Our memory seems to proceed in a similar way, except that it does not ask our permission. This is precisely what makes it suspicious to us: we only notice the sorting out when, for once, the wrong thing is missing. Of the thousand times it has relieved us, we learn nothing.',
    'It does not follow, of course, that all forgetting is useful. If you forget an appointment or a promise, the reference to the librarian is of little help. It only follows that the complaint about forgetting keeps poor accounts: it records the losses and is silent about the gains.'] }),
];
const q = (id, text, facet, stem, o) => {
  const order = shuffle(o.map((_, i) => i), seeded([...id].reduce((s, c) => s * 37 + c.charCodeAt(0), 11)));
  return { id, kind: 'readq', text, facet, stem, options: order.map((i) => o[i]), points: order.map((i) => (i === 0 ? 1 : 0)) };
};
const reading = [
  { id: 'X1', kind: 'read', text: 0 },
  q('RQ1', 0, 'locate', T('Wann darf man das Wasser vom Hahn am Schuppen benutzen?', 'When may the tap by the shed be used?'), [T('wenn beide Regentonnen leer sind', 'when both rain barrels are empty'), T('wenn eine der beiden Regentonnen leer ist', 'when one of the two rain barrels is empty'), T('wenn es mehrere Tage nicht geregnet hat', 'when it has not rained for several days'), T('wenn es vor 10 Uhr oder nach 18 Uhr ist', 'when it is before 10 a.m. or after 6 p.m.')]),
  q('RQ2', 0, 'infer', T('Eine Frau ohne Beet möchte sich den Garten im Juli ansehen. Was braucht sie dafür?', 'A woman without a plot would like to look at the garden in July. What does she need?'), [T('eine Begleitung, die ein Beet hat', 'the company of somebody who has a plot'), T('einen Schlüssel, den ihr jemand ausleiht', 'a key that somebody lends her'), T('einen Platz auf der Warteliste', 'a place on the waiting list'), T('nichts, weil der Garten dann offen ist', 'nothing, because the garden is open then')]),
  q('RQ3', 0, 'infer', T('In jenem Sommer hätten alle leeren Beete an Wartende gehen können. Wie viele Leute hätten dann trotzdem noch keines gehabt?', 'That summer, all empty plots could have gone to people on the list. How many people would still have been without one?'), [T('fünf', 'five'), T('sieben', 'seven'), T('zwölf', 'twelve'), T('niemand', 'nobody')]),
  q('RQ4', 0, 'evaluate', T('Welche dieser Fragen bleibt im Text offen?', 'Which of these questions does the text leave open?'), [T('ob die neue Regel etwas gebracht hat', 'whether the new rule has made a difference'), T('warum mittags nicht gegossen werden soll', 'why there should be no watering around midday'), T('was mit Beeten passiert, die leer bleiben', 'what happens to plots that stay empty'), T('ob man auch ohne Beet in den Garten darf', 'whether people without a plot may enter the garden')]),
  { id: 'X2', kind: 'read', text: 1 },
  q('RQ5', 1, 'locate', T('Um wie viele Minuten dauert die Überfahrt jetzt länger?', 'By how many minutes has the crossing become longer?'), [T('12', '12'), T('10', '10'), T('15', '15'), T('22', '22')]),
  q('RQ6', 1, 'infer', T('Was zeigt die Umfrage im Herbst?', 'What does the autumn survey show?'), [T('Mehr als die Hälfte der Befragten findet die längere Fahrt angenehm.', 'More than half of those asked find the longer crossing pleasant.'), T('Etwas weniger als die Hälfte der Befragten findet die längere Fahrt angenehm.', 'Slightly less than half of those asked find the longer crossing pleasant.'), T('Die Handwerksbetriebe schaffen wegen der längeren Fahrt weniger Aufträge.', 'The craft businesses get fewer jobs done because of the longer crossing.'), T('Wegen der längeren Fahrt pendeln weniger Leute als im Frühling.', 'Because of the longer crossing, fewer people commute than in spring.')]),
  q('RQ7', 1, 'evaluate', T('Welcher Umstand macht das Ergebnis der Umfrage laut Text unsicher?', 'According to the text, what makes the result of the survey uncertain?'), [T('Wer nicht mehr pendelt, wurde nicht befragt.', 'People who no longer commute were not asked.'), T('Die Reederei hat die Umfrage selbst durchgeführt.', 'The shipping company carried out the survey itself.'), T('Viele der Befragten haben nicht geantwortet.', 'Many of those asked did not answer.'), T('Die Umfrage fand vor der Umstellung statt.', 'The survey took place before the change.')]),
  q('RQ8', 1, 'infer', T('Der letzte Satz spricht von «diesem Fall». Welcher ist gemeint?', 'The last sentence says “in that case”. Which case is meant?'), [T('dass abends ein zusätzliches Schiff fährt', 'an additional ship running in the evening'), T('dass die Fähre wieder schneller fährt', 'the ferry going faster again'), T('dass die letzte Fähre später ablegt', 'the last ferry leaving later'), T('dass weniger Leute regelmässig pendeln', 'fewer people commuting regularly')]),
  { id: 'X3', kind: 'read', text: 2 },
  q('RQ9', 2, 'infer', T('Was ist die Hauptaussage des Textes?', 'What is the main point of the text?'), [T('Vergessen hat Vorteile, die wir meistens übersehen.', 'Forgetting has benefits that we mostly overlook.'), T('Vergessen ist in jedem Fall nützlich.', 'Forgetting is useful in every case.'), T('Vergessen lässt sich mit etwas Ordnung vermeiden.', 'Forgetting can be avoided with a little order.'), T('Vergessen fällt uns stärker auf, je älter wir werden.', 'We notice forgetting more the older we get.')]),
  q('RQ10', 2, 'infer', T('Wer weiss laut Text noch nicht, was eine Tür ist?', 'According to the text, who does not yet know what a door is?'), [T('wer sich an jede einzelne Tür erinnert', 'someone who remembers every single door'), T('wer Farbe und Klinke nicht beachtet', 'someone who disregards colour and handle'), T('wer erst wenige Türen gesehen hat', 'someone who has only seen a few doors'), T('wer Türen sofort wieder vergisst', 'someone who forgets doors straight away')]),
  q('RQ11', 2, 'locate', T('Warum kommt uns das Vergessen laut Text verdächtig vor?', 'According to the text, why does forgetting seem suspicious to us?'), [T('weil es uns nur auffällt, wenn das Falsche fehlt', 'because we only notice it when the wrong thing is missing'), T('weil wir es für ein Zeichen des Alters halten', 'because we take it for a sign of ageing'), T('weil es das Wichtige zuerst trifft', 'because it affects the important things first'), T('weil wir nicht verstehen, wie es funktioniert', 'because we do not understand how it works')]),
  q('RQ12', 2, 'evaluate', T('Welchen Einwand gegen das Lob des Vergessens lässt der Text gelten?', 'Which objection to praising forgetting does the text accept?'), [T('Manches Vergessen schadet, etwa bei einem Versprechen.', 'Some forgetting does harm, for example with a promise.'), T('Wer das Vergessen lobt, lobt die Nachlässigkeit.', 'Whoever praises forgetting praises carelessness.'), T('Das Gedächtnis fragt uns nicht um Erlaubnis.', 'Memory does not ask our permission.'), T('Ohne Erinnerung kann man keine Begriffe bilden.', 'Without memory you cannot form concepts.')]),
];

const M = {
  care: [[1, 'Ich mache andere Menschen gerne glücklich.', 'I love to make other people happy.'], [1, 'Ich gebe mir besondere Mühe, Menschen aufzumuntern, die bedrückt wirken.', 'I go out of my way to cheer up people who appear down.'], [-1, 'Ich versuche, anderen keine Gefallen zu tun.', 'I try not to do favors for others.'], [-1, 'Ich bin nur nett zu anderen, wenn sie es auch zu mir waren.', 'I am only kind to others if they have been kind to me.']],
  fair: [[1, 'Ich behandle alle Menschen gleich.', 'I treat all people equally.'], [1, 'Ich finde, dass die Rechte aller Menschen gleich wichtig sind.', 'I believe that everyone’s rights are equally important.'], [-1, 'Ich nutze andere aus.', 'I take advantage of others.'], [-1, 'Ich behandle Menschen anders, wenn ich sie nicht mag.', 'I treat others differently if I don’t like them.']],
  honest: [[1, 'Ich halte meine Versprechen.', 'I keep my promises.'], [1, 'Ich finde, dass Ehrlichkeit die Grundlage für Vertrauen ist.', 'I believe that honesty is the basis for trust.'], [-1, 'Ich lüge, um mich aus Schwierigkeiten zu befreien.', 'I lie to get myself out of trouble.'], [-1, 'Ich stelle Tatsachen falsch dar.', 'I misrepresent the facts.']],
  forgive: [[1, 'Ich lasse Vergangenes ruhen.', 'I let bygones be bygones.'], [1, 'Ich lasse andere neu anfangen.', 'I allow others to make a fresh start.'], [-1, 'Ich bin nachtragend.', 'I hold grudges.'], [-1, 'Ich gebe niemandem eine zweite Chance, mich zu verletzen.', 'I do not give anyone a second chance to hurt me.']],
  loyal: [[1, 'Ich bin ein äusserst loyaler Mensch.', 'I am an extremely loyal person.'], [1, 'Ich rede vor Aussenstehenden nicht schlecht über meine eigene Gruppe.', 'I don’t talk badly to outsiders about my own group.'], [1, 'Ich finde, ich muss die Entscheidungen meiner Gruppe respektieren.', 'I feel I must respect the decisions made by my group.'], [-1, 'Wenn ich mich über meine Gruppe ärgere, beschwere ich mich bei anderen über sie.', 'When I am annoyed with my group, I complain about it to other people.', 'own']],
  duty: [[1, 'Ich versuche, mich an die Regeln zu halten.', 'I try to follow the rules.'], [1, 'Ich höre auf mein Gewissen.', 'I listen to my conscience.'], [-1, 'Ich breche Regeln.', 'I break rules.'], [-1, 'Ich mache das Gegenteil von dem, was verlangt wird.', 'I do the opposite of what is asked.']],
};
const moralParts = Object.entries(M).map(([id, list]) => ({ id, items: list.map(([sign, de, en], i) => ({ id: `MV_${id}${i + 1}`, kind: 'likert', sign, stem: T(de, en) })) }));
// asked in rounds so that the six areas alternate
const moralOrder = [0, 2, 1, 3].flatMap((r) => moralParts.map((p) => p.items[r]));

export const extra = {
  mem: { items: memory, parts: [] },
  read: { items: reading, parts: ['locate', 'infer', 'evaluate'].map((f) => ({ id: f, items: reading.filter((x) => x.facet === f) })) },
  moral: { items: moralOrder, parts: moralParts },
};
