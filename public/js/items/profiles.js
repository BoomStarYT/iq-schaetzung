// Profile modules. Deliberately NOT part of the IQ estimate.
// Sources: IPIP items (public domain, ipip.ori.org; German wording: own translation),
// scenarios and word triads: own items. Parts with several sets give a new set every time.
// First option in "o" is the best answer.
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

const emotion2 = [
  mc('E11', T('Ben hat den ganzen Sommer geübt und schafft zum ersten Mal zehn Klimmzüge. Was fühlt er am ehesten?', 'Ben has trained all summer and manages ten pull-ups for the first time. What is he most likely to feel?'),
    [T('Stolz', 'Pride'), T('Erleichterung', 'Relief'), T('Mitgefühl', 'Compassion'), T('Neid', 'Envy'), T('Reue', 'Remorse')]),
  mc('E12', T('Ines hat ihren Platz im Zug reserviert. Jemand sitzt dort und weigert sich trotz ihrer Reservation aufzustehen. Was fühlt sie am ehesten?', 'Ines has reserved her seat on the train. Somebody is sitting there and refuses to get up despite her booking. What is she most likely to feel?'),
    [T('Ärger', 'Anger'), T('Schuld', 'Guilt'), T('Traurigkeit', 'Sadness'), T('Hoffnung', 'Hope'), T('Scham', 'Shame')]),
  mc('E13', T('Beim Wandern zieht plötzlich ein Gewitter auf, und Milo findet den Weg nicht mehr. Was fühlt er am ehesten?', 'While Milo is hiking, a thunderstorm suddenly comes up and he can no longer find the path. What is he most likely to feel?'),
    [T('Angst', 'Fear'), T('Verachtung', 'Contempt'), T('Neid', 'Envy'), T('Schuld', 'Guilt'), T('Traurigkeit', 'Sadness')]),
  mc('E14', T('Sara dachte, sie habe die wichtige Datei gelöscht. Nach einer Stunde findet sie eine Sicherungskopie. Was fühlt sie am ehesten?', 'Sara thought she had deleted the important file. After an hour she finds a backup copy. What is she most likely to feel?'),
    [T('Erleichterung', 'Relief'), T('Stolz', 'Pride'), T('Verachtung', 'Contempt'), T('Mitgefühl', 'Compassion'), T('Neid', 'Envy')]),
  mc('E15', T('Luca hat versprochen, die Katze der Nachbarin zu füttern, und es vergessen. Die Katze hatte einen Tag lang nichts zu fressen. Was fühlt er am ehesten?', 'Luca promised to feed his neighbour’s cat and forgot. The cat had nothing to eat for a day. What is he most likely to feel?'),
    [T('Schuld', 'Guilt'), T('Ärger auf die Nachbarin', 'Anger at the neighbour'), T('Neid', 'Envy'), T('Hoffnung', 'Hope'), T('Verachtung', 'Contempt')]),
  mc('E16', T('Der alte Kirschbaum, unter dem Fatma als Kind gespielt hat, ist im Sturm umgestürzt. Was fühlt sie am ehesten?', 'The old cherry tree under which Fatma played as a child has come down in a storm. What is she most likely to feel?'),
    [T('Traurigkeit', 'Sadness'), T('Schuld', 'Guilt'), T('Verachtung', 'Contempt'), T('Scham', 'Shame'), T('Neid', 'Envy')]),
  mc('E17', T('Pascal winkt auf der Strasse einer Freundin zu. Dann merkt er, dass es eine fremde Person ist, und mehrere Leute schauen ihn an. Was fühlt er am ehesten?', 'Pascal waves to a friend in the street. Then he realises that it is a stranger, and several people are looking at him. What is he most likely to feel?'),
    [T('Verlegenheit', 'Embarrassment'), T('Traurigkeit', 'Sadness'), T('Dankbarkeit', 'Gratitude'), T('Neid', 'Envy'), T('Mitgefühl', 'Compassion')]),
  mc('E18', T('Nach einer Knieverletzung sagt der Arzt zu Yuna: «Wenn es weiter so gut heilt, kannst du im Frühling wieder spielen.» Was fühlt sie am ehesten?', 'After a knee injury the doctor tells Yuna: “If it keeps healing this well, you can play again in spring.” What is she most likely to feel?'),
    [T('Hoffnung', 'Hope'), T('Schuld', 'Guilt'), T('Bedauern', 'Regret'), T('Verlegenheit', 'Embarrassment'), T('Verachtung', 'Contempt')]),
  mc('E19', T('Während Noel krank war, hat ihm eine Mitschülerin jeden Tag die Notizen gebracht, ohne dass er darum gebeten hat. Was fühlt er ihr gegenüber?', 'While Noel was ill, a classmate brought him her notes every day without being asked. What does he feel towards her?'),
    [T('Dankbarkeit', 'Gratitude'), T('Neid', 'Envy'), T('Stolz', 'Pride'), T('Mitgefühl', 'Compassion'), T('Enttäuschung', 'Disappointment')]),
  mc('E20', T('Carla hat den Ausflug abgesagt, weil sie keine Lust hatte. Am Abend sieht sie die Fotos und denkt: «Wäre ich doch mitgegangen.» Was fühlt sie am ehesten?', 'Carla cancelled the trip because she did not feel like it. In the evening she sees the photos and thinks: “I should have gone along.” What is she most likely to feel?'),
    [T('Bedauern', 'Regret'), T('Verachtung', 'Contempt'), T('Angst', 'Fear'), T('Dankbarkeit', 'Gratitude'), T('Erleichterung', 'Relief')]),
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

const social2 = [
  mc('S09', T('In deiner Gruppe reden immer dieselben zwei Personen. Andere Ideen gehen unter. Was hilft am meisten?', 'In your group the same two people do all the talking. Other ideas get lost. What helps most?'),
    [T('Vorschlagen, dass reihum alle kurz ihre Idee sagen', 'Suggest going round so that everybody briefly shares an idea'), T('Den beiden nach dem Treffen sagen, dass sie viel reden', 'Tell the two after the meeting that they talk a lot'), T('Lauter reden als die beiden', 'Talk louder than the two of them'), T('Nichts sagen und später klagen', 'Say nothing and complain later')], P),
  mc('S10', T('Eine Kollegin übernimmt kurzfristig deine Schicht. Danach wirkt sie erschöpft. Was machst du am besten?', 'A colleague takes over your shift at short notice. Afterwards she seems exhausted. What is best?'),
    [T('Dich bedanken, nachfragen, wie es war, und ihr anbieten, auch einmal einzuspringen', 'Thank her, ask how it went and offer to step in for her some time'), T('Dich kurz bedanken', 'Thank her briefly'), T('Ihr sagen, dass du auch oft müde bist', 'Tell her that you are often tired too'), T('Nichts sagen, sie hat ja freiwillig zugesagt', 'Say nothing, she agreed of her own free will')], P),
  mc('S11', T('Dein Team soll sich zwischen zwei Plänen entscheiden, und die Stimmen sind genau geteilt. Was ist der beste nächste Schritt?', 'Your team has to choose between two plans, and the votes are evenly split. What is the best next step?'),
    [T('Gemeinsam aufschreiben, was der Plan leisten muss, und beide daran messen', 'Write down together what the plan has to achieve and measure both against it'), T('Beide Pläne zur Hälfte umsetzen', 'Carry out half of each plan'), T('Die lauteste Person entscheiden lassen', 'Let the loudest person decide'), T('Die Entscheidung immer wieder verschieben', 'Keep putting off the decision')], P),
  mc('S12', T('Ein neuer Mitschüler steht in der Pause allein. Was hilft ihm am meisten?', 'A new classmate is standing alone at break time. What helps him most?'),
    [T('Hingehen, dich vorstellen und ihn fragen, ob er mitkommen will', 'Go over, introduce yourself and ask whether he wants to join you'), T('Ihm aus der Ferne zulächeln', 'Smile at him from a distance'), T('Warten, bis er selbst auf euch zukommt', 'Wait until he comes over himself'), T('Die anderen fragen, warum er allein ist', 'Ask the others why he is alone')], P),
  mc('S13', T('Du hast einer Freundin im Streit etwas Verletzendes gesagt. Was ist am besten?', 'You said something hurtful to a friend during an argument. What is best?'),
    [T('Sagen, was genau falsch war, dich entschuldigen und zuhören', 'Say what exactly was wrong, apologise and listen'), T('Schreiben, dass es dir leidtut, falls sie verletzt ist', 'Write that you are sorry if she is hurt'), T('Ein paar Tage warten, bis sie es vergessen hat', 'Wait a few days until she has forgotten it'), T('Erklären, warum sie dich dazu gebracht hat', 'Explain why she made you do it')], P),
  mc('S14', T('Du sollst einer Person sagen, dass ihr Vortrag zu lang war. Wie geht das am besten?', 'You have to tell somebody that their talk was too long. What is the best way?'),
    [T('Sagen, was gut war, und eine Stelle nennen, die sie kürzen könnte', 'Say what was good and name one part they could shorten'), T('Sagen, dass der Vortrag zu lang war', 'Say that the talk was too long'), T('Es anderen erzählen, damit sie es erfährt', 'Tell others so that they hear about it'), T('Sagen, dass alles perfekt war', 'Say that everything was perfect')], P),
  mc('S15', T('Zwei Freunde haben sich zerstritten, und beide wollen, dass du auf ihrer Seite stehst. Was machst du am besten?', 'Two friends have fallen out, and both want you to take their side. What is best?'),
    [T('Beiden zuhören und sagen, dass du nicht Partei ergreifst', 'Listen to both and say that you are not taking sides'), T('Das Thema mit beiden vermeiden', 'Avoid the topic with both'), T('Der Person recht geben, die du länger kennst', 'Agree with the one you have known longer'), T('Weitererzählen, was der andere gesagt hat', 'Pass on what the other one said')], P),
  mc('S16', T('In einem Gruppenprojekt ist unklar, wer was macht, und der Termin rückt näher. Was hilft am meisten?', 'In a group project it is unclear who does what, and the deadline is getting closer. What helps most?'),
    [T('Kurz zusammensitzen und für jede Aufgabe eine Person und ein Datum festlegen', 'Sit down briefly and set a person and a date for every task'), T('Alle in einer Nachricht an den Termin erinnern', 'Remind everybody of the deadline in a message'), T('Alles selbst fertig machen', 'Finish everything yourself'), T('Hoffen, dass sich die anderen melden', 'Hope that the others get in touch')], P),
];

// three words that all combine with the same fourth word (principle of remote associates)
const triads = {
  de: [
    [['Regen', 'Sonnen', 'Fall'], ['schirm', 'schirme']], [['Haus', 'Hand', 'Tanz'], ['schuh', 'schuhe']], [['Armband', 'Sand', 'Wand'], ['uhr', 'uhren']],
    [['Brief', 'Reise', 'Geld'], ['tasche', 'taschen']], [['Schreib', 'Ess', 'Nacht'], ['tisch', 'tische']], [['Kirsch', 'Obst', 'Stamm'], ['baum']],
    [['Kleider', 'Haar', 'Schuh'], ['bürste', 'bürsten']], [['Arbeits', 'Park', 'Sitz'], ['platz']],
    [['Riesen', 'Zahn', 'Lenk'], ['rad']], [['Eis', 'Wasch', 'Teddy'], ['bär']], [['Land', 'Post', 'Spiel'], ['karte', 'karten']],
    [['Apfel', 'Holunder', 'Trauben'], ['saft', 'wein', 'beere', 'beeren']], [['Flaschen', 'Luft', 'Feld'], ['post']], [['Geburts', 'Feier', 'Werk'], ['tag', 'tage']],
    [['Nasen', 'Schlüssel', 'Ehe'], ['ring', 'ringe']], [['Bilder', 'Fenster', 'Tür'], ['rahmen']],
  ],
  en: [
    [['rain', 'over', 'sugar'], ['coat']], [['lamp', 'sign', 'goal'], ['post']], [['wrist', 'stop', 'night'], ['watch']],
    [['hand', 'school', 'sand'], ['bag']], [['apple', 'cherry', 'family'], ['tree']], [['work', 'birth', 'fire'], ['place']],
    [['finger', 'thumb', 'hob'], ['nail']], [['candle', 'moon', 'flash'], ['light']],
    [['steering', 'water', 'cart'], ['wheel']], [['post', 'score', 'birthday'], ['card']], [['polar', 'teddy', 'brown'], ['bear']],
    [['orange', 'tomato', 'grape'], ['juice', 'seed', 'seeds']], [['ear', 'wedding', 'key'], ['ring']], [['pay', 'birth', 'week'], ['day']],
    [['picture', 'window', 'door'], ['frame']], [['sea', 'egg', 'nut'], ['shell']],
  ],
};
export const triadExample = { de: { words: ['Haus', 'Auto', 'Kühlschrank'], answer: 'Tür' }, en: { words: ['arm', 'high', 'wheel'], answer: 'chair' } };
const triadItems = triads.de.map((_, i) => ({ id: `T${String(i + 1).padStart(2, '0')}`, kind: 'triad', words: { de: triads.de[i][0], en: triads.en[i][0] }, accept: { de: triads.de[i][1], en: triads.en[i][1] } }));

// order on all pages, with the rough duration in minutes
export const MODULES = ['mem', 'read', 'eq', 'sq', 'cope', 'crea', 'moral'];
export const MOD_MIN = { mem: 10, read: 10, eq: 5, sq: 5, cope: 1, crea: 8, moral: 3 };

// minutes of the IQ test alone, and of a whole session with the chosen parts
export const TEST_MIN = { short: [20, 30], full: [40, 60] };
export const partsMin = (list) => list.reduce((s, m) => s + MOD_MIN[m], 0);
export const range = (mode, extra = []) => TEST_MIN[mode].map((x) => x + partsMin(extra)).join('–');

const feelings = [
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
];
const contact = [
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
];
const original = [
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
];
// the noun is left out of the count, the phrase is what the page asks
const objects = [[T('Ziegelstein', 'brick'), T('einem Ziegelstein', 'a brick')], [T('Büroklammer', 'paper clip'), T('einer Büroklammer', 'a paper clip')], [T('Zeitung', 'newspaper'), T('einer alten Zeitung', 'an old newspaper')], [T('Konservendose', 'tin can'), T('einer leeren Konservendose', 'an empty tin can')]];
const creative = (k) => ({ parts: [
  { id: 'ideas', items: [{ id: 'U01', kind: 'uses', seconds: 180, object: objects[k][0], phrase: objects[k][1] }] },
  { id: 'links', items: triadItems.slice(8 * (k % 2), 8 * (k % 2) + 8) },
  ...original,
] });

// Every part is a list of sets with new tasks. Statements about yourself stay the same,
// because only the same statements can be compared from one time to the next.
const SETS = {
  ...extra,
  eq: [emotion, emotion2].map((items) => ({ parts: [{ id: 'understand', items }, ...feelings] })),
  sq: [social, social2].map((items) => ({ parts: [{ id: 'situations', items }, ...contact] })),
  // IPIP items (facet "Vulnerability"), public domain
  cope: [{ parts: [{ id: 'resilience', items: likert('RC', [
    [1, 'Ich überwinde Rückschläge schnell.', 'I readily overcome setbacks.'],
    [-1, 'Ereignisse überfordern mich leicht.', 'I become overwhelmed by events.'],
    [1, 'Ich weiss, wie ich mit Schwierigkeiten umgehen kann.', 'I know how to cope.'],
    [-1, 'Ich gerate leicht in Panik.', 'I panic easily.'],
    [1, 'Ich bleibe unter Druck ruhig.', 'I remain calm under pressure.'],
    [-1, 'Ich habe das Gefühl, dass ich mit den Dingen nicht fertigwerde.', 'I feel that I’m unable to deal with things.'],
  ]) }] }],
  crea: [0, 1, 2, 3].map(creative),
};
export const setCount = (m) => SETS[m].length;
export const moduleSet = (m, k = 0) => SETS[m][k % SETS[m].length];
// first set of every part, for lists, tests and simulations
export const modules = Object.fromEntries(MODULES.map((m) => [m, moduleSet(m, 0)]));
