// Profile modules. Deliberately NOT part of the IQ estimate.
// Sources: IPIP items (public domain, ipip.ori.org; German wording: own translation),
// Brief Resilience Scale (Smith et al. 2008; German: Chmitorz et al. 2018, CC BY),
// scenarios and word triads: own items. First option in "o" is the best answer.
import { seeded, shuffle } from './draw.js';
import { extra } from './extra.js';

const T = (de, en) => ({ de, en });
const mc = (id, stem, o, pts) => {
  const order = shuffle(o.map((_, i) => i), seeded([...id].reduce((s, c) => s * 33 + c.charCodeAt(0), 5)));
  return { id, kind: 'mc', stem, options: order.map((i) => o[i]), points: order.map((i) => (pts ? pts[i] : i === 0 ? 1 : 0)) };
};
const likert = (prefix, list) => list.map(([sign, de, en], i) => ({ id: `${prefix}${i + 1}`, kind: 'likert', sign, stem: T(de, en) }));

const emotion = [
  mc('E01', T('Nora hat wochenlang für eine Prüfung geübt. Heute erfährt sie, dass sie dank dieser Arbeit das beste Resultat hat. Was fühlt sie am ehesten?', 'Nora practised for an exam for weeks. Today she learns that this work has earned her the best result. What is she most likely to feel?'),
    [T('Stolz', 'Pride'), T('Mitgefühl', 'Compassion'), T('Schuld', 'Guilt'), T('Hoffnung', 'Hope'), T('Neid', 'Envy')]),
  mc('E02', T('Ein Kollege stellt Samirs Idee im Meeting als seine eigene vor. Samir bemerkt es. Was fühlt er am ehesten?', 'In a meeting, a colleague presents Samir’s idea as his own. Samir notices. What is he most likely to feel?'),
    [T('Ärger', 'Anger'), T('Angst', 'Fear'), T('Scham', 'Shame'), T('Erleichterung', 'Relief'), T('Bedauern', 'Regret')]),
  mc('E03', T('Lena ist allein zu Hause und hört nachts Schritte im Flur. Sie weiss nicht, wer es ist. Was fühlt sie am ehesten?', 'Lena is home alone and hears footsteps in the hall at night. She does not know who it is. What is she most likely to feel?'),
    [T('Angst', 'Fear'), T('Ärger', 'Anger'), T('Traurigkeit', 'Sadness'), T('Scham', 'Shame'), T('Neid', 'Envy')]),
  mc('E04', T('Tobias hat den Zug verpasst und denkt, dass er zu spät zum Vorstellungsgespräch kommt. Dann erfährt er, dass es um eine Stunde verschoben wurde. Was fühlt er am ehesten?', 'Tobias missed his train and thinks he will be late for a job interview. Then he learns that it has been moved back by an hour. What is he most likely to feel?'),
    [T('Erleichterung', 'Relief'), T('Stolz', 'Pride'), T('Mitgefühl', 'Compassion'), T('Schuld', 'Guilt'), T('Verachtung', 'Contempt')]),
  mc('E05', T('Aylin hat ihre Freundin im Streit verletzt. Sie weiss, dass das unfair war. Was fühlt sie am ehesten?', 'Aylin hurt her friend during an argument. She knows it was unfair. What is she most likely to feel?'),
    [T('Schuld', 'Guilt'), T('Neid', 'Envy'), T('Angst', 'Fear'), T('Stolz', 'Pride'), T('Verachtung', 'Contempt')]),
  mc('E06', T('Der beste Freund von Jonas zieht in ein anderes Land. Niemand ist daran schuld, und es steht fest. Was fühlt Jonas am ehesten?', 'Jonas’s best friend is moving to another country. Nobody is to blame, and it is certain. What is Jonas most likely to feel?'),
    [T('Traurigkeit', 'Sadness'), T('Ärger', 'Anger'), T('Schuld', 'Guilt'), T('Verachtung', 'Contempt'), T('Erleichterung', 'Relief')]),
  mc('E07', T('Mara stolpert auf der Bühne vor dem ganzen Publikum. Was fühlt sie am ehesten?', 'Mara trips on stage in front of the whole audience. What is she most likely to feel?'),
    [T('Verlegenheit', 'Embarrassment'), T('Neid', 'Envy'), T('Mitgefühl', 'Compassion'), T('Hoffnung', 'Hope'), T('Dankbarkeit', 'Gratitude')]),
  mc('E08', T('David hatte ein gutes Gespräch für seine Traumstelle. Die Entscheidung ist noch offen und fällt nächste Woche. Was fühlt er am ehesten?', 'David had a good interview for his dream job. The decision is still open and will be made next week. What is he most likely to feel?'),
    [T('Hoffnung', 'Hope'), T('Erleichterung', 'Relief'), T('Enttäuschung', 'Disappointment'), T('Schuld', 'Guilt'), T('Langeweile', 'Boredom')]),
  mc('E09', T('Eine fremde Person bringt Elif ihr verlorenes Portemonnaie zurück, und nichts fehlt. Was fühlt Elif gegenüber dieser Person?', 'A stranger returns Elif’s lost wallet with nothing missing. What does Elif feel towards this person?'),
    [T('Dankbarkeit', 'Gratitude'), T('Stolz', 'Pride'), T('Mitgefühl', 'Compassion'), T('Neid', 'Envy'), T('Schuld', 'Guilt')]),
  mc('E10', T('Rico hat sein Fahrrad günstig verkauft. Am nächsten Tag bietet ihm jemand das Doppelte. Er denkt: «Hätte ich doch gewartet.» Was fühlt er am ehesten?', 'Rico sold his bike cheaply. The next day somebody offers him twice as much. He thinks: “If only I had waited.” What is he most likely to feel?'),
    [T('Bedauern', 'Regret'), T('Angst', 'Fear'), T('Verachtung', 'Contempt'), T('Mitgefühl', 'Compassion'), T('Erleichterung', 'Relief')]),
];

const P = [1, 0.5, 0, 0];
const social = [
  mc('S01', T('Zwei Leute aus deinem Team streiten darüber, wer welche Aufgabe übernimmt. Was hilft am meisten?', 'Two people in your team argue about who takes which task. What helps most?'),
    [T('Beide erklären lassen, was ihnen wichtig ist, und zusammen eine Aufteilung suchen', 'Let both explain what matters to them and look for a split together'), T('Die Aufgaben genau halb und halb verteilen', 'Split the tasks exactly half and half'), T('Selbst entscheiden, damit Ruhe ist', 'Decide yourself so that there is peace'), T('Abwarten, bis sich der Streit von allein legt', 'Wait until the argument dies down')], P),
  mc('S02', T('Eine Freundin erzählt aufgewühlt von einem Problem mit ihrer Chefin. Was hilft ihr zuerst am meisten?', 'A friend, clearly upset, tells you about a problem with her boss. What helps her most at first?'),
    [T('Nachfragen und in eigenen Worten wiederholen, was du verstanden hast', 'Ask questions and repeat in your own words what you understood'), T('Ihr sagen, was du an ihrer Stelle tun würdest', 'Tell her what you would do in her place'), T('Von einem ähnlichen Problem bei dir erzählen', 'Tell her about a similar problem of your own'), T('Sagen, dass andere es schwerer haben', 'Say that others have it worse')], P),
  mc('S03', T('Ein Kollege liefert seinen Teil zum zweiten Mal zu spät. Was ist der beste erste Schritt?', 'A colleague delivers his part late for the second time. What is the best first step?'),
    [T('Unter vier Augen fragen, woran es liegt, und einen neuen Plan abmachen', 'Ask him in private what is causing it and agree on a new plan'), T('Ihn sachlich an den Termin erinnern', 'Remind him of the deadline in a matter-of-fact way'), T('Seinen Teil in Zukunft still selbst machen', 'Quietly do his part yourself from now on'), T('Vor der Gruppe sagen, dass man sich nicht auf ihn verlassen kann', 'Say in front of the group that he cannot be relied on')], P),
  mc('S04', T('Jemand kritisiert deine Arbeit, bleibt dabei aber unklar. Was bringt am meisten?', 'Somebody criticises your work but stays vague. What is most useful?'),
    [T('Nach einem konkreten Beispiel fragen', 'Ask for a concrete example'), T('Dich bedanken und das Thema beenden', 'Say thank you and end the topic'), T('Erklären, warum die Kritik nicht stimmt', 'Explain why the criticism is wrong'), T('Auf Fehler der anderen Person hinweisen', 'Point out the other person’s mistakes')], P),
  mc('S05', T('In einer Besprechung sagt eine Person lange nichts, obwohl sie das Thema gut kennt. Was machst du am besten?', 'In a meeting, one person has said nothing for a long time although they know the topic well. What is best?'),
    [T('Sie freundlich nach ihrer Einschätzung fragen und ihr Zeit lassen', 'Kindly ask for their view and give them time'), T('Sie nach der Besprechung darauf ansprechen', 'Talk to them after the meeting'), T('Weitermachen, sie wird sich schon melden', 'Carry on, they will speak up'), T('Sagen, dass alle etwas beitragen müssen', 'Say that everybody has to contribute')], P),
  mc('S06', T('Du merkst, dass dir ein Fehler passiert ist, der das ganze Team betrifft. Was tust du am besten?', 'You notice that you made a mistake that affects the whole team. What is best?'),
    [T('Das Team sofort informieren und eine Lösung vorschlagen', 'Tell the team at once and suggest a fix'), T('Den Fehler zuerst beheben und später davon erzählen', 'Fix the mistake first and mention it later'), T('Abwarten, ob es jemand bemerkt', 'Wait to see whether anyone notices'), T('Darauf hinweisen, dass die Anleitung unklar war', 'Point out that the instructions were unclear')], P),
  mc('S07', T('Du und eine andere Gruppe braucht am selben Tag denselben Raum. Was führt am ehesten zu einer guten Lösung?', 'You and another group need the same room on the same day. What is most likely to lead to a good solution?'),
    [T('Klären, wofür ihn beide genau brauchen, und eine Lösung suchen, die für beide passt', 'Find out what each side needs it for and look for a solution that suits both'), T('Losen', 'Draw lots'), T('Auf deiner Reservierung bestehen', 'Insist on your booking'), T('Nachgeben und dich später darüber ärgern', 'Give in and be annoyed about it later')], P),
  mc('S08', T('In der Gruppe macht jemand Witze über eine Person, der das sichtbar unangenehm ist. Was hilft am meisten?', 'In a group, somebody makes jokes about a person who is visibly uncomfortable. What helps most?'),
    [T('Ruhig sagen, dass es reicht, und die Person später fragen, wie es ihr geht', 'Calmly say that it is enough and later ask the person how they are'), T('Das Thema wechseln', 'Change the subject'), T('Mitlachen, damit die Stimmung gut bleibt', 'Laugh along to keep the mood up'), T('Weggehen', 'Leave')], P),
];

const triads = {
  de: [
    [['Tage', 'Koch', 'Wörter'], ['buch']], [['Küchen', 'Kleider', 'Kühl'], ['schrank']], [['Flug', 'Fahr', 'Werk'], ['zeug']],
    [['Schnee', 'Fuss', 'Spiel'], ['ball']], [['Eisen', 'Auto', 'Kegel'], ['bahn']], [['Wasser', 'Un', 'Durch'], ['fall']],
    [['Blut', 'Frucht', 'Würfel'], ['zucker']], [['Sonnen', 'Topf', 'Strauss'], ['blume', 'blumen']],
  ],
  en: [
    [['note', 'cook', 'shelf'], ['book']], [['tooth', 'hair', 'paint'], ['brush']], [['key', 'surf', 'black'], ['board']],
    [['snow', 'foot', 'room'], ['ball']], [['water', 'free', 'night'], ['fall']], [['butter', 'fire', 'house'], ['fly']],
    [['sun', 'pot', 'bed'], ['flower']], [['block', 'side', 'rail'], ['road']],
  ],
};
export const triadExample = { de: { words: ['Haus', 'Auto', 'Kühlschrank'], answer: 'Tür' }, en: { words: ['arm', 'high', 'wheel'], answer: 'chair' } };
const triadItems = triads.de.map((_, i) => ({ id: `T0${i + 1}`, kind: 'triad', words: { de: triads.de[i][0], en: triads.en[i][0] }, accept: { de: triads.de[i][1], en: triads.en[i][1] } }));

// order on all pages, with the rough duration in minutes
export const MODULES = ['mem', 'read', 'eq', 'sq', 'aq', 'cq', 'moral'];
export const MOD_MIN = { mem: 10, read: 10, eq: 5, sq: 5, aq: 1, cq: 8, moral: 3 };

// minutes of the IQ test alone, and of a whole session with the chosen parts
export const TEST_MIN = { short: [20, 30], full: [40, 60] };
export const partsMin = (list) => list.reduce((s, m) => s + MOD_MIN[m], 0);
export const range = (mode, extra = []) => TEST_MIN[mode].map((x) => x + partsMin(extra)).join('–');

export const modules = {
  ...extra,
  eq: {
    parts: [
      { id: 'understand', items: emotion },
      { id: 'attend', items: likert('EA', [
        [1, 'Ich denke über die Ursachen meiner Gefühle nach.', 'I think about the causes of my emotions.'],
        [1, 'Ich achte stark auf meine Gefühle.', 'I pay a lot of attention to my feelings.'],
        [1, 'Ich bin mir meistens bewusst, wie ich mich fühle.', 'I am usually aware of the way that I’m feeling.'],
        [-1, 'Ich denke selten darüber nach, wie ich mich fühle.', 'I rarely think about how I feel.'],
        [1, 'Ich bemerke meine Emotionen.', 'I notice my emotions.'],
        [-1, 'Ich ignoriere meine Gefühle oft.', 'I often ignore my feelings.'],
        [-1, 'Ich habe keinen guten Zugang zu meinen Gefühlen.', 'I am not in touch with my feelings.'],
        [-1, 'Ich bemerke meine emotionalen Reaktionen selten.', 'I rarely notice my emotional reactions.'],
      ]) },
      { id: 'empathy', items: likert('EE', [
        [1, 'Mir liegt das Wohl anderer am Herzen.', 'I am concerned about others.'],
        [-1, 'Andere kümmern mich wenig.', 'I feel little concern for others.'],
        [1, 'Ich fühle mit Menschen mit, denen es schlechter geht als mir.', 'I feel sympathy for those who are worse off than myself.'],
        [-1, 'Ich schaue auf jede Schwäche herab.', 'I look down on any weakness.'],
        [-1, 'Ich lasse mich ungern in die Probleme anderer hineinziehen.', 'I don’t like to get involved in other people’s problems.'],
      ]) },
    ],
  },
  sq: {
    parts: [
      { id: 'situations', items: social },
      { id: 'people', items: likert('SP', [
        [1, 'Ich kann mich in jede Situation einfügen.', 'I am able to fit into any situation.'],
        [1, 'Ich kann anderen das Gefühl geben, interessant zu sein.', 'I have the ability to make others feel interesting.'],
        [1, 'Ich weiss, was andere Menschen antreibt.', 'I know what makes others tick.'],
        [-1, 'In neuen sozialen Situationen weiss ich nicht, wie ich mich verhalten soll.', 'I don’t know how to handle myself in a new social situation.'],
        [1, 'Ich verstehe mich gut mit Menschen, die ich gerade erst kennengelernt habe.', 'I get along well with people I have just met.'],
        [1, 'Ich spüre gut, was andere fühlen.', 'I am good at sensing what others are feeling.'],
        [1, 'Ich weiss, was ich sagen muss, damit sich andere gut fühlen.', 'I know what to say to make people feel good.'],
      ]) },
      { id: 'team', items: likert('ST', [
        [1, 'Ich bin gerne Teil einer Gruppe.', 'I enjoy being part of a group.'],
        [-1, 'Ich mache am liebsten alles allein.', 'I prefer to do everything alone.'],
        [1, 'Ich unterstütze die Mitglieder meines Teams.', 'I support my teammates or fellow group members.'],
        [-1, 'Ich kann nicht gut mit einer Gruppe arbeiten.', 'I am not good at working with a group.'],
        [-1, 'Ich arbeite am besten, wenn ich allein bin.', 'I work best when I am alone.'],
      ]) },
    ],
  },
  aq: {
    parts: [
      { id: 'resilience', items: likert('RB', [
        [1, 'Ich neige dazu, mich nach schwierigen Zeiten schnell zu erholen.', 'I tend to bounce back quickly after hard times.'],
        [-1, 'Es fällt mir schwer, stressige Situationen durchzustehen.', 'I have a hard time making it through stressful events.'],
        [1, 'Ich brauche nicht viel Zeit, um mich von einem stressigen Ereignis zu erholen.', 'It does not take me long to recover from a stressful event.'],
        [-1, 'Es fällt mir schwer, zur Normalität zurückzukehren, wenn etwas Schlimmes passiert ist.', 'It is hard for me to snap back when something bad happens.'],
        [1, 'Normalerweise überstehe ich schwierige Zeiten ohne grössere Probleme.', 'I usually come through difficult times with little trouble.'],
        [-1, 'Ich brauche tendenziell lange, um über Rückschläge in meinem Leben hinwegzukommen.', 'I tend to take a long time to get over set-backs in my life.'],
      ]) },
    ],
  },
  cq: {
    parts: [
      { id: 'ideas', items: [{ id: 'U01', kind: 'uses', seconds: 180, object: T('Ziegelstein', 'brick') }] },
      { id: 'links', items: triadItems },
      { id: 'original', items: likert('CO', [
        [1, 'Ich komme auf neue und andere Ideen.', 'I am able to come up with new and different ideas.'],
        [1, 'Ich denke mir gerne neue Wege aus, etwas zu tun.', 'I like to think of new ways to do things.'],
        [-1, 'Ich habe keinen besonderen Drang, etwas Originelles zu machen.', 'I have no special urge to do something original.'],
        [1, 'Ich finde neue Wege, Dinge zu tun.', 'I come up with new ways to do things.'],
        [-1, 'Ich gelte nicht als jemand mit neuen und anderen Ideen.', 'I am not considered to have new and different ideas.'],
        [1, 'Ich denke eigenständig und originell.', 'I am an original thinker.'],
        [-1, 'Ich bilde mir nichts darauf ein, originell zu sein.', 'I don’t pride myself on being original.'],
        [1, 'Meine Vorstellungskraft reicht weiter als die meiner Freunde.', 'I have an imagination that stretches beyond that of my friends.'],
      ]) },
    ],
  },
};
