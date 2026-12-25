import { counting } from '../count.js';
import { h, link } from '../ui.js';
import { t, getLang } from '../i18n.js';

const SRC = [
  ['Brysbaert, M. (2019). How many words do we read per minute? A review and meta-analysis of reading rate. Journal of Memory and Language 109'],
  ['Canivez, G. L. & Watkins, M. W. (2010). Investigation of the factor structure of the WAIS-IV: exploratory and higher order factor analyses. Psychological Assessment 22', 'https://www.ux1.eiu.edu/~glcanivez/Adobe%20pdf/Publications-Papers/Canivez%20&%20Watkins%20(2010)%20WAIS-IV%20H-EFA.pdf'],
  ['Carpenter, P. A., Just, M. A. & Shell, P. (1990). What one intelligence test measures. Psychological Review 97. 57% as cited in Little et al. (2014)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3968765'],
  ['Chierchia, G. et al. (2019). The matrix reasoning item bank (MaRs-IB). Royal Society Open Science', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6837216'],
  ['Condon, D. M. & Revelle, W. (2014). The International Cognitive Ability Resource. Intelligence 43', 'https://personality-project.org/revelle/publications/condon.icar.14.pdf'],
  ['Ekstrom, R. B. et al. (1976). Manual for Kit of Factor-Referenced Cognitive Tests. ETS'],
  ['Giofrè, D. et al. (2022). The impasse on gender differences in intelligence: a meta-analysis on WISC batteries. Educational Psychology Review', 'https://link.springer.com/article/10.1007/s10648-022-09705-1'],
  ['Haladyna, T. M., Downing, S. M. & Rodriguez, M. C. (2002). A review of multiple-choice item-writing guidelines. Applied Measurement in Education'],
  ['Hass, R. W., Rivera, M. & Silvia, P. J. (2018). On the dependability and feasibility of layperson ratings of divergent thinking. Frontiers in Psychology', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6099101'],
  ['Hirnstein, M. et al. (2023). Sex/gender differences in verbal fluency and verbal-episodic memory. Perspectives on Psychological Science', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9896545'],
  ['Hyde, J. S. & Linn, M. C. (1988). Gender differences in verbal ability: a meta-analysis. Psychological Bulletin 104'],
  ['International Personality Item Pool (IPIP), public domain', 'https://ipip.ori.org/'],
  ['Kane, M. J., Hambrick, D. Z. & Conway, A. R. A. (2005). Working memory capacity and fluid intelligence are strongly related constructs. Psychological Bulletin 131', 'https://pubmed.ncbi.nlm.nih.gov/15631552/'],
  ['Kessels, R. P. C. et al. (2000). The Corsi Block-Tapping Task: standardization and normative data. Applied Neuropsychology 7. As described by PsyToolkit', 'https://www.psytoolkit.org/experiment-library/corsi.html'],
  ['Monaco, M. et al. (2013). Forward and backward span for verbal and visuo-spatial data. Neurological Sciences 34, with the corrected tables of the erratum', 'https://link.springer.com/content/pdf/10.1007/s10072-014-2019-7.pdf'],
  ['OECD (2019). PISA 2018 Assessment and Analytical Framework, chapter on reading literacy'],
  ['Salthouse, T. A. (2019). Trajectories of normal cognitive aging. Psychology and Aging 34', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6367038'],
  ['Shepard, R. N. & Metzler, J. (1971). Mental rotation of three-dimensional objects. Science 171', 'https://plato.stanford.edu/archives/spr2012/entries/mental-imagery/mental-rotation.html'],
  ['Stevens, M. J. & Campion, M. A. (1994). The knowledge, skill, and ability requirements for teamwork. Journal of Management 20'],
  ['Sun, L., Liu, Y. & Luo, F. (2019). Automatic generation of number series reasoning items of high difficulty. Frontiers in Psychology', 'https://www.frontiersin.org/articles/10.3389/fpsyg.2019.00884'],
  ['Voyer, D., Voyer, S. & Bryden, M. P. (1995). Magnitude of sex differences in spatial abilities. Psychological Bulletin 117. d values as cited in Hirnstein et al. (2023)'],
  ['Young, S. R. & Keith, T. Z. (2020). An examination of the convergent validity of the ICAR16 and WAIS-IV. Journal of Psychoeducational Assessment', 'https://journals.sagepub.com/doi/10.1177/0734282920943455'],
  ['Yuan, L. et al. (2019). Gender differences in large-scale and small-scale spatial ability. Frontiers in Behavioral Neuroscience', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6591491'],
];

const METHOD = {
  de: {
    lead: 'Hier steht, woher die Aufgaben kommen, wie aus Antworten ein IQ-Bereich wird und welche Zahlen gemessen und welche nur angenommen sind.',
    src: 'Quellen', tags: { src: 'belegt', est: 'Annahme' }, cols: ['Baustein', 'Wert', 'Status'],
    parts: [
      ['Woher die Aufgaben kommen', [
        'Alle Denkaufgaben sind für diese Website neu erstellt. Aufgaben aus bestehenden Tests sind nicht enthalten: Sie gehören ihren Verlagen und wären wertlos, sobald viele sie kennen.',
        'Jede der 94 Aufgaben gibt es in vier Varianten: dieselbe Art von Regel, aber andere Formen, Zahlen oder Wörter. Das sind 376 Aufgaben pro Sprache. In vier Tests hintereinander kommt deshalb keine Aufgabe zweimal vor, solange du denselben Browser benutzt. Danach mischen sich ältere wieder darunter. Auch die Reihenfolge der Abschnitte, Aufgaben und Antworten ist jedes Mal anders.',
        'Die Matrizen folgen der Regel-Einteilung von Carpenter, Just und Shell (1990): feste Werte, schrittweise Veränderung, Verteilung von drei Werten, Addition und Löschen doppelter Elemente. In ihrer Analyse erklärte die Anzahl Regeln 57 % der Unterschiede zwischen den Lösungsquoten.',
        'Jede Matrix hat acht Antworten aus allen Kombinationen von drei Merkmalen. Jedes Merkmal kommt gleich oft vor, deshalb verraten die Antworten allein nichts.',
        'Die 3D-Figuren gehen auf Shepard und Metzler (1971) zurück, das Papierfalten auf Ekstrom und Kollegen (1976). Richtige und falsche Antworten sind geometrisch berechnet und nachgeprüft.',
        'Bei Zahlenreihen tippst du die Lösung selbst ein, damit Raten nichts bringt. Sprach- und Wissensfragen folgen den Regeln von Haladyna und Kollegen (2002): genau eine beste Antwort, keine Hinweise im Text. Der Wortschatz ist für Deutsch und Englisch getrennt entwickelt.',
      ]],
      ['Wie die Auswertung rechnet', [
        'Gezählt wird nicht nur, wie viele Aufgaben du löst, sondern auch welche. Eine schwere Aufgabe sagt mehr über hohe Werte aus als eine leichte. Das Verfahren heisst Item-Response-Theorie (3PL-Modell) und wird auch in professionellen Tests verwendet. Die Ratewahrscheinlichkeit ist eingerechnet.',
        'Jeder der vier Bereiche bekommt einen eigenen Wert. Der Gesamt-IQ fasst alle vier zusammen, wie es bei den üblichen IQ-Tests gemacht wird. Ist die Testsprache nicht deine Muttersprache, zählen nur fluides und räumliches Denken. Weil die Bereiche zusammenhängen, hilft jeder auch bei der Schätzung der anderen. Die Skala ist die übliche: Durchschnitt 100, Standardabweichung 15, verglichen mit Gleichaltrigen.',
        'Mit «Frage erklären» bekommst du einen Hinweis zur Aufgabe. Löst du sie danach, zählt sie nur halb. Löst du sie trotzdem nicht, zählt sie wie jede andere falsche Antwort. Sonst könnte man Fehler abschwächen, indem man vor jeder schweren Aufgabe um Hilfe bittet.',
        'Übersprungene Aufgaben und abgelaufene Zeit zählen als nicht gelöst. Sehr schnelle falsche Antworten werden erkannt und beim Ergebnis erwähnt.',
        'Der angezeigte Bereich enthält zwei Unsicherheiten: den Messfehler deiner Antworten und 5 IQ-Punkte dafür, dass die Schwierigkeiten noch nicht an einer Stichprobe gemessen sind. Typisch sind ±10 Punkte im Volltest und ±12 im Kurztest. Angezeigt werden Werte von 70 bis 145 im Volltest und bis 140 im Kurztest. Zählen nur die Bildaufgaben, endet die Anzeige je 5 Punkte früher, bei einzelnen Bereichen bei 135. Darüber fehlen schwere Aufgaben: Simulierte Personen werden dort um drei oder mehr Punkte unterschätzt. Diese Grenzen stammen aus einer Simulation, nicht aus Messungen an echten Personen. Dann steht oben nur die Grenze, der rechnerische Wert steht unter «Alle Werte».',
      ]],
      ['Wie genau das ist', [
        'In einer Simulation mit je 1500 künstlichen Personen, bei denen die Aufgaben absichtlich leichter oder schwerer waren als angenommen, lag der wahre Wert je nach Annahme in 90 bis 94 % der Fälle im angezeigten Bereich. Der typische Fehler betrug beim Volltest 5 bis 6 IQ-Punkte, beim Kurztest 6 bis 7. Der reine Messfehler ist beim Volltest rund 30 % kleiner.',
        'Die Werte folgen der üblichen IQ-Kurve. In einer Simulation mit je 3000 Personen lag der Durchschnitt bei 100 und die Standardabweichung bei 15, und etwa zwei Drittel lagen zwischen 85 und 115. Das gilt, solange die geschätzten Schwierigkeiten stimmen. Sind sie falsch, kann sich die ganze Kurve verschieben, in unserer Simulation meist um etwa 4 Punkte.',
        'Das zeigt, dass die Rechnung stimmt. Es ersetzt keine Studie mit echten Menschen, und für diesen Test gibt es noch keine. Ein anderer kurzer Test mit ähnlichen Aufgabentypen, der ICAR16, korrelierte in einer kleinen Studie mit 97 Studierenden mit r = 0,81 mit dem WAIS-IV (Young und Keith, 2020).',
        'Eine Metaanalyse mit Schulkindern fand beim fluiden Denken kaum Geschlechtsunterschiede, bei visuellen Aufgaben und beim Wissen einen Vorteil der Jungen (Giofrè et al., 2022). Beim Drehen von 3D-Figuren liegen Männer im Schnitt 0,56 Standardabweichungen höher (Voyer et al., 1995). Beim Wortschatz gibt es praktisch keinen Unterschied (Hyde und Linn, 1988).',
      ]],
      ['Gefühle, Umgang mit anderen, Widerstandskraft und Kreativität', [
        'Emotionale Kompetenz (EQ): Zehn Situationen. Die Lösungen folgen aus der Forschung dazu, wie Gefühle entstehen, wenn wir eine Situation bewerten (zum Beispiel: Jemand anderes verursacht unfair einen Schaden, also Ärger). Dazu Aussagen aus dem frei verfügbaren IPIP-Pool. Die deutsche Übersetzung ist unsere eigene und nicht separat geprüft.',
        'Soziale Kompetenz (SQ): Acht Situationen nach den Teamfähigkeiten von Stevens und Campion (1994), etwa aktives Zuhören und Lösungen, die beiden Seiten nützen. Teilweise gute Antworten geben halbe Punkte. Dazu IPIP-Aussagen.',
        'Widerstandskraft: Sechs Aussagen aus dem IPIP-Pool (dort heisst die Skala «Verletzlichkeit», wir zählen umgekehrt) dazu, wie gut du mit Druck und Rückschlägen umgehst. Einen Vergleich mit anderen gibt es hier nicht.',
        'Kreativität: Ideen zu einem Alltagsgegenstand in drei Minuten (gezählt wird die Anzahl, nicht die Originalität), Wörter verbinden und IPIP-Aussagen. Der Vergleichswert von 6,8 Ideen stammt aus einer Studie mit 80 Personen zu einem Ziegelstein (Hass et al., 2018). Für andere Gegenstände ist er nur grob.',
        'Selbsteinschätzungen zeigen, wie du dich siehst. Sie sind leicht zu beeinflussen und nicht mit einem IQ vergleichbar.',
      ]],
      ['Gedächtnis, Lesen und moralische Werte', [
        'Gedächtnis: Zahlen vorwärts, Zahlen rückwärts und neun Felder in Reihenfolge (Corsi-Aufgabe, Kessels et al., 2000), mit zwei Versuchen pro Länge. Gezählt wird die längste Reihe, die du richtig wiedergibst. Verglichen wird mit 362 gesunden Erwachsenen aus Italien in deinem Alter (Monaco et al., 2013). Dort wurden die Zahlen vorgelesen, hier siehst du sie. Der Vergleich ist deshalb nur grob. Unter 20 Jahren gilt die Gruppe der 20- bis 30-Jährigen. Bei der Wörterliste steht nur die Anzahl, weil es dafür keinen Vergleich gibt.',
        'Arbeitsgedächtnis und logisches Denken hängen eng zusammen (r etwa 0,72, wenn man Messfehler herausrechnet; Kane et al., 2005), und manche IQ-Tests zählen es mit. Hier bleibt es getrennt, weil der Teil freiwillig ist und der Vergleich zu grob wäre.',
        'Leseverständnis: Drei eigene Texte mit je vier Fragen, beim nächsten Mal drei andere. Die drei Bereiche (Informationen finden, Zusammenhänge verstehen, beurteilen und reflektieren) lehnen sich an die PISA-Studie 2018 an. Gezählt werden richtige Antworten, einen Vergleich mit anderen gibt es nicht. Das Lesetempo von 238 Wörtern pro Minute gilt für Erwachsene mit englischen Sachtexten (Brysbaert, 2019) und lässt sich nicht genau auf Deutsch übertragen.',
        'Moralische Werte: 24 Aussagen zu sechs Werten, 23 davon aus dem frei verfügbaren IPIP-Pool, eine ist selbst geschrieben. Die Einteilung in sechs Werte und die deutsche Übersetzung sind unsere eigenen und nicht separat geprüft. Das ist eine Selbstbeschreibung und kein Urteil. Deshalb gibt es keine Gesamtnote, keinen Vergleich und keine politische Einordnung.',
      ]],
    ],
    tableT: 'Was belegt ist und was Annahme',
    table: [
      ['Fluides Denken nach Alter, ab 25', '−0,25 Standardabweichungen pro Jahrzehnt, ab 60 stärker (Salthouse, 2019). Vergleich verschiedener Altersgruppen; wer dieselben Personen über Jahre begleitet, findet bis etwa 60 keinen Abfall.', 'src'],
      ['Wortschatz nach Alter, ab 25', 'fast stabil bis etwa 65 (Salthouse, 2019)', 'src'],
      ['Fluides Denken, 12 bis 18 Jahre', 'Verlauf nach MaRs-IB, abgeschwächt', 'est'],
      ['Wissen und Wortschatz unter 25', 'noch im Aufbau, grobe Schätzung', 'est'],
      ['Räumliches und verbales Denken nach Alter', 'aus den beiden Kurven oben abgeleitet', 'est'],
      ['Zusammenhang der Bereiche mit g', '0,80 (vergleichbare einzelne WAIS-IV-Untertests: 0,64 bis 0,71; Canivez und Watkins, 2010)', 'est'],
      ['Schwierigkeit jeder Aufgabe', 'aus Aufgabentyp und Anzahl Regeln geschätzt, grob an ICAR-Lösungsquoten orientiert', 'est'],
      ['Unsicherheit der Normen', '5 IQ-Punkte', 'est'],
      ['3D-Drehung nach Geschlecht', 'd = 0,56 (Voyer et al., 1995)', 'src'],
      ['Vier Varianten einer Aufgabe', 'als gleich schwer angenommen. Bei Bild- und Zahlenaufgaben ist die Regel dieselbe, bei Wortschatz und Wissen ist es eine Schätzung.', 'est'],
      ['Gewicht einer Aufgabe, die nach einer Erklärung gelöst wird', '0,5, unsere Festlegung', 'est'],
      ['Merkspanne nach Alter', '362 Personen aus Italien (Monaco et al., 2013)', 'src'],
      ['Übertragung der Merkspanne auf gezeigte statt vorgelesene Zahlen', 'als gleich angenommen', 'est'],
      ['Schwierigkeit der Lesefragen', 'selbst festgelegt, noch nicht an Personen gemessen. In einem Versuch mit KI-Modellen liess sich gut die Hälfte auch ohne Text erraten.', 'est'],
      ['Länder', 'kein Vergleich, weil verlässliche IQ-Daten fehlen', 'src'],
    ],
  },
  en: {
    lead: 'This page explains where the tasks come from, how answers become an IQ range, and which numbers are measured and which are only assumed.',
    src: 'Sources', tags: { src: 'sourced', est: 'assumption' }, cols: ['Component', 'Value', 'Status'],
    parts: [
      ['Where the tasks come from', [
        'All reasoning tasks were newly made for this website. Tasks from existing tests are not included: they belong to their publishers and would lose their value once many people know them.',
        'Each of the 94 tasks exists in four versions: the same kind of rule, but other shapes, numbers or words. That makes 376 tasks per language. So no task appears twice in four tests in a row, as long as you use the same browser. After that, older ones are mixed in again. The order of sections, tasks and answers also changes every time.',
        'The matrices follow the rule types described by Carpenter, Just and Shell (1990): constant values, stepwise change, distribution of three values, addition, and removal of doubles. In their analysis the number of rules explained 57% of the differences in accuracy rates.',
        'Each matrix has eight answers built from all combinations of three features. Every feature appears equally often, so the answers alone give nothing away.',
        'The 3D figures go back to Shepard and Metzler (1971), paper folding to Ekstrom and colleagues (1976). Right and wrong answers are computed geometrically and double-checked.',
        'In the number series you type the answer yourself, so guessing does not help. Language and knowledge questions follow the rules of Haladyna and colleagues (2002): exactly one best answer, no clues in the wording. Vocabulary was developed separately for German and English.',
      ]],
      ['How scoring works', [
        'What counts is not only how many tasks you solve but also which ones. A hard task says more about high scores than an easy one. The approach is called item response theory (3PL model) and is also used in professional tests. The chance of guessing is taken into account.',
        'Each of the four areas gets its own value. The total IQ combines all four, as the usual IQ tests do. If the test language is not your first language, only fluid and spatial reasoning count. Because the areas are related, each one also helps to estimate the others. The scale is the usual one: average 100, standard deviation 15, compared with people of your age.',
        '“Explain the question” gives you a hint about the task. If you solve it after that, it counts half. If you still do not solve it, it counts like any other wrong answer. Otherwise you could soften mistakes by asking for help before every hard task.',
        'Skipped tasks and tasks that run out of time count as not solved. Very fast wrong answers are detected and mentioned with your result.',
        'The range you see contains two uncertainties: the measurement error of your answers, and 5 IQ points because the difficulties have not yet been measured in a sample. Typical values are ±10 points in the full test and ±12 in the short test. Values are shown from 70 to 145 in the full test and up to 140 in the short test. If only the picture tasks count, the display ends 5 points earlier in each case, and for single areas it ends at 135. Beyond that there are too few hard tasks: simulated people are underestimated there by three or more points. These limits come from a simulation, not from measurements with real people. In that case only the limit is shown at the top, and the calculated value appears under “All values”.',
      ]],
      ['How accurate it is', [
        'In a simulation with 1500 artificial people per condition, in which tasks were deliberately easier or harder than assumed, the true value was inside the displayed range in 90 to 94% of cases, depending on the assumptions. The typical error was 5 to 6 IQ points in the full test and 6 to 7 in the short test. Pure measurement error is about 30% smaller in the full test.',
        'The values follow the usual IQ curve. In a simulation with 3000 people per condition the average was 100 and the standard deviation 15, and about two thirds were between 85 and 115. This holds as long as the estimated difficulties are right. If they are wrong, the whole curve can shift, in our simulation usually by about 4 points.',
        'This shows that the calculation works. It does not replace a study with real people, and there is none for this test yet. Another short test with similar kinds of task, the ICAR16, correlated r = .81 with the WAIS-IV in a small study with 97 students (Young and Keith, 2020).',
        'A meta-analysis with schoolchildren found hardly any gender difference in fluid reasoning, but an advantage for boys in visual tasks and knowledge (Giofrè et al., 2022). In rotating 3D figures men score 0.56 standard deviations higher on average (Voyer et al., 1995). Vocabulary shows practically no difference (Hyde and Linn, 1988).',
      ]],
      ['Emotions, dealing with others, resilience and creativity', [
        'Emotional competence (EQ): ten situations. The answers follow from research on how emotions arise when we judge a situation (for example, somebody else unfairly causes harm, so anger). Plus statements from the public-domain IPIP pool.',
        'Social competence (SQ): eight situations based on the teamwork skills of Stevens and Campion (1994), such as active listening and solutions that benefit both sides. Partly good answers earn half a point. Plus IPIP statements.',
        'Resilience: six statements from the IPIP pool (the scale is called “Vulnerability” there, we score it the other way round) about how well you cope with pressure and setbacks. There is no comparison with other people here.',
        'Creativity: ideas for an everyday object in three minutes (we count the number, not the originality), linking words, and IPIP statements. The comparison value of 6.8 ideas comes from a study with 80 people about a brick (Hass et al., 2018). For other objects it is only rough.',
        'Self-ratings show how you see yourself. They are easy to influence and cannot be compared with an IQ.',
      ]],
      ['Memory, reading and moral values', [
        'Memory: digits forward, digits backward and nine squares in order (Corsi task, Kessels et al., 2000), with two trials per length. What counts is the longest row you repeat correctly. You are compared with 362 healthy adults of your age from Italy (Monaco et al., 2013). There the digits were read aloud, here you see them, so the comparison is only rough. Under 20, the group aged 20 to 30 is used. For the word list we only show the number, because there is no comparison for it.',
        'Working memory and reasoning are closely related (r about .72 once measurement error is taken out; Kane et al., 2005), and some IQ tests include it in the total. Here it stays separate because the part is optional and the comparison would be too rough.',
        'Reading comprehension: three texts of our own with four questions each, and three others next time. The three areas (finding information, understanding connections, evaluating and reflecting) are based on the PISA 2018 study. Correct answers are counted; there is no comparison with other people. The reading speed of 238 words per minute applies to adults reading English non-fiction (Brysbaert, 2019).',
        'Moral values: 24 statements about six values, 23 of them from the public-domain IPIP pool, one written by us. The grouping into six values is our own and has not been tested separately, and neither has the German translation. This is a self-description and not a judgement. That is why there is no overall score, no comparison and no political label.',
      ]],
    ],
    tableT: 'What is sourced and what is assumed',
    table: [
      ['Fluid reasoning by age, from 25', '−0.25 standard deviations per decade, faster after 60 (Salthouse, 2019). Compares different age groups; following the same people shows no decline until about 60.', 'src'],
      ['Vocabulary by age, from 25', 'almost stable until about 65 (Salthouse, 2019)', 'src'],
      ['Fluid reasoning, ages 12 to 18', 'course as in MaRs-IB, damped', 'est'],
      ['Knowledge and vocabulary under 25', 'still growing, rough estimate', 'est'],
      ['Spatial and verbal reasoning by age', 'derived from the two curves above', 'est'],
      ['Link between the areas and g', '.80 (comparable single WAIS-IV subtests: .64 to .71; Canivez and Watkins, 2010)', 'est'],
      ['Difficulty of each task', 'estimated from task type and number of rules, roughly guided by ICAR solution rates', 'est'],
      ['Uncertainty of the norms', '5 IQ points', 'est'],
      ['3D rotation by gender', 'd = 0.56 (Voyer et al., 1995)', 'src'],
      ['Four versions of a task', 'assumed to be equally hard. Picture and number tasks share the same rule; for vocabulary and knowledge it is an estimate.', 'est'],
      ['Weight of a task solved after an explanation', '0.5, set by us', 'est'],
      ['Memory span by age', '362 people from Italy (Monaco et al., 2013)', 'src'],
      ['Using these spans for digits that are shown instead of read aloud', 'assumed to be equal', 'est'],
      ['Difficulty of the reading questions', 'set by us, not yet measured with people. In a trial with AI models, a good half could be guessed without the text.', 'est'],
      ['Countries', 'no comparison because reliable IQ data are missing', 'src'],
    ],
  },
};
const PRIVACY = {
  de: { lead: 'Kurz gesagt: Deine Antworten bleiben in deinem Browser. Erst wenn du dir das Ergebnis per E-Mail schickst, werden Ergebnisdaten übertragen.',
    contact: 'Kontakt', parts: [
      ['Im Browser', ['Alter, Geschlecht, Land, Antworten und Ergebnis liegen nur im Sitzungsspeicher dieses Tabs. Sie verschwinden, wenn du den Tab schliesst oder auf «Ergebnis löschen» klickst.', 'Deine moralischen Werte sind besonders persönlich. Sie stehen nur auf der Ergebnisseite und im PDF, das du selbst herunterlädst, nie in einer E-Mail.', 'Dauerhaft merkt sich dein Browser nur drei Dinge: deine Sprache, dass du den Test schon einmal gemacht hast, und die Nummern der Aufgaben, die du schon gesehen hast. So bekommst du beim nächsten Mal neue. Deine Antworten sind nicht dabei.', 'Es gibt keine Cookies von uns, keine Werbung, keine Besucherstatistik und keine Konten.']],
      ['Wenn du dir das Ergebnis per E-Mail schickst', ['Übertragen werden deine E-Mail-Adresse, die Sprache und deine Ergebniswerte. Alter, Geschlecht, Land und einzelne Antworten gehören nicht dazu.', 'Unser Server prüft die Angaben, verschickt die E-Mail und speichert weder Adresse noch Ergebnis. Für das Tageslimit bleibt bis zum nächsten Versandtag ein verkürzter Prüfwert der Adresse (Hash) im Versandskript bei Google. Eine Kopie der E-Mail liegt im Ordner «Gesendet» des Versandkontos bei Google, bis sie dort gelöscht wird.', 'Damit niemand das Formular missbraucht, prüft Cloudflare Turnstile, ob ein Mensch es benutzt. Der Dienst wird erst geladen, wenn du ins E-Mail-Formular klickst.']],
      ['Beteiligte Dienste', ['Cloudflare liefert die Website aus und sieht dabei technisch bedingt deine IP-Adresse. Google (Gmail) verschickt die E-Mail. Beide können Daten ausserhalb der Schweiz und der EU verarbeiten, auch in den USA.']],
      ['Deine Rechte', ['Du kannst Auskunft über Daten zu deiner Person und deren Löschung verlangen. Grundlage für den Versand ist deine Einwilligung, die du vor dem Absenden gibst.']],
    ] },
  en: { lead: 'In short: your answers stay in your browser. Result data is only transmitted if you send yourself the result by e-mail.',
    contact: 'Contact', parts: [
      ['In your browser', ['Age, gender, country, answers and result are kept only in this tab’s session storage. They disappear when you close the tab or click “Delete result”.', 'Your moral values are especially personal. They only appear on the result page and in the PDF you download yourself, never in an e-mail.', 'Your browser permanently remembers only three things: your language, that you have taken the test before, and the numbers of the tasks you have already seen. That way you get new ones next time. Your answers are not included.', 'We set no cookies and there are no ads, no visitor statistics and no accounts.']],
      ['If you send yourself the result by e-mail', ['We transmit your e-mail address, the language and your result values. Age, gender, country and individual answers are not included.', 'Our server checks the data, sends the e-mail and stores neither the address nor the result. For the daily limit, a shortened check value of the address (hash) stays in the sending script at Google until the next day on which mails are sent. A copy of the e-mail stays in the “Sent” folder of the sending account at Google until it is deleted there.', 'To prevent abuse of the form, Cloudflare Turnstile checks that a human is using it. The service is only loaded once you click into the e-mail form.']],
      ['Services involved', ['Cloudflare delivers the website and, for technical reasons, sees your IP address. Google (Gmail) sends the e-mail. Both may process data outside Switzerland and the EU, including in the USA.']],
      ['Your rights', ['You can ask for information about data relating to you and for its deletion. Sending is based on the consent you give before you submit the form.']],
    ] },
};
// Served by GitHub Pages (tools/build-pages.sh sets this) there is no mail server and no
// Cloudflare, so the privacy text has to say something else there.
// With the visitor counter (js/count.js) this replaces the line that there are no statistics.
const COUNT = {
  de: { no: 'Es gibt keine Cookies von uns, keine Werbung und keine Konten.', part: ['Besucherzählung', ['Damit wir wissen, wie viele Leute die Website nutzen, zählen wir Besuche sowie begonnene und fertige Tests. Dafür lädt dein Browser ein winziges Bild vom Dienst GoatCounter (Betreiber in Irland, Server in Deutschland und Finnland).', 'GoatCounter erhält dabei technisch bedingt deine IP-Adresse und die Angaben, die dein Browser immer mitschickt. Daraus entstehen nur Summen: Land, Sprache, Browser, Betriebssystem, Bildschirmgrösse und über welche Website du kamst. Laut GoatCounter wird die IP-Adresse nicht gespeichert. Damit du nicht doppelt gezählt wirst, behält der Dienst höchstens 8 Stunden lang im Arbeitsspeicher, welche zufällige Nummer zu deiner IP-Adresse und deinem Browser gehört.', 'Es werden keine Cookies gesetzt. Deine Antworten, dein Ergebnis, dein Alter und dein Geschlecht werden nie mitgeschickt. Ein Werbeblocker verhindert die Zählung, der Test funktioniert trotzdem.']] },
  en: { no: 'We set no cookies and there are no ads and no accounts.', part: ['Counting visits', ['To know how many people use the website, we count visits as well as started and finished tests. For this your browser loads a tiny picture from the service GoatCounter (operator in Ireland, servers in Germany and Finland).', 'For technical reasons GoatCounter receives your IP address and the details your browser always sends. Only totals are made from them: country, language, browser, operating system, screen size and which website you came from. According to GoatCounter the IP address is not stored. So that you are not counted twice, the service remembers for up to 8 hours, in memory only, which random number belongs to your IP address and browser.', 'No cookies are set. Your answers, your result, your age and your gender are never sent. An ad blocker prevents the counting, the test still works.']] },
};
const HOST = document.querySelector('meta[name="iq-host"]')?.content || '';
const STATIC = {
  de: { mail: ['Wenn du dir das Ergebnis per E-Mail schickst', ['Die Website verschickt selbst keine E-Mails, und an uns geht nichts. Klickst du auf Gmail oder Outlook, kopiert dein Browser die gestaltete E-Mail in deine Zwischenablage und öffnet dort eine leere Nachricht. Erst wenn du sie einfügst, erhält Google oder Microsoft dein Ergebnis. Die Textversion geht direkt an das Mailprogramm auf deinem Gerät.']],
    serv: ['Beteiligte Dienste', ['GitHub (GitHub Pages) liefert die Website aus und sieht dabei technisch bedingt deine IP-Adresse. GitHub kann Daten ausserhalb der Schweiz und der EU verarbeiten, auch in den USA.']],
    right: ['Deine Rechte', ['Wir speichern keine Daten, die sich dir zuordnen lassen. Fragen kannst du über die Projektseite auf GitHub stellen. Schreib dort nichts Persönliches hinein, denn die Beiträge sind öffentlich.']] },
  en: { mail: ['If you send yourself the result by e-mail', ['The website does not send e-mails itself, and nothing is sent to us. If you click Gmail or Outlook, your browser copies the designed e-mail to your clipboard and opens an empty message there. Google or Microsoft only receives your result when you paste it. The text version goes straight to the mail program on your device.']],
    serv: ['Services involved', ['GitHub (GitHub Pages) delivers the website and, for technical reasons, sees your IP address. GitHub may process data outside Switzerland and the EU, including in the USA.']],
    right: ['Your rights', ['We store no data that can be linked to you. You can ask questions on the project page on GitHub. Do not post anything personal there, because posts are public.']] },
};
const page = (title, lead, ...kids) => h('div', { class: 'wrap' }, h('section', {}, h('div', { class: 'head' }, h('h1', { class: 'small', tabindex: '-1' }, title), h('p', { class: 'lead' }, lead)), h('div', { class: 'prose' }, kids)));
const block = ([title, ps]) => h('section', {}, h('h2', {}, title), ps.map((p) => h('p', {}, p)));

const RIGHTS = {
  de: ['Rechte und Lizenzen', ['Aufgaben, Texte, Bilder und Programmcode sind für diese Website erstellt. Die Aussagen zur Selbsteinschätzung stammen aus dem gemeinfreien International Personality Item Pool, bis auf eine eigene.', 'Schriften: «IQ Dots», eine angepasste und umbenannte Fassung von Doto (© The Doto Project Authors), und Geist (© The Geist Project Authors, Vercel). Beide stehen unter der SIL Open Font License 1.1. Das PDF entsteht mit jsPDF und den darin enthaltenen Bausteinen (MIT und ähnliche freie Lizenzen). Die Lizenztexte liegen bei den Dateien.', 'Namen von Tests und Marken in den Quellen gehören ihren Inhabern. Diese Website ist mit keinem davon verbunden.']],
  en: ['Rights and licences', ['Tasks, texts, pictures and code were made for this website. The self-rating statements come from the public-domain International Personality Item Pool, except for one of our own.', 'Fonts: “IQ Dots”, a modified and renamed version of Doto (© The Doto Project Authors), and Geist (© The Geist Project Authors, Vercel). Both are under the SIL Open Font License 1.1. The PDF is made with jsPDF and the components it contains (MIT and similar free licences). The licence texts are stored next to the files.', 'Names of tests and brands in the sources belong to their owners. This website is not connected with any of them.']],
};
export function methodView() {
  const m = METHOD[getLang()];
  return page(t('method.title'), m.lead, m.parts.map(block),
    h('section', {}, h('h2', {}, m.tableT), h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, m.cols.map((c) => h('th', { scope: 'col' }, c)))), h('tbody', {}, m.table.map(([a, b, s]) => h('tr', {}, h('td', {}, a), h('td', {}, b), h('td', {}, h('span', { class: `tagx ${s}` }, m.tags[s])))))))),
    h('section', {}, h('h2', {}, m.src), h('ul', { class: 'bullets' }, SRC.map(([s, u]) => h('li', { class: 'small' }, u ? link(s, u) : s)))), block(RIGHTS[getLang()]));
}
export function privacyView() {
  const p = PRIVACY[getLang()], contact = h('section', { hidden: true });
  if (HOST) { const x = STATIC[getLang()]; return page(t('privacy.title'), p.lead, [counting ? [p.parts[0][0], [...p.parts[0][1].slice(0, -1), COUNT[getLang()].no]] : p.parts[0], x.mail, ...(counting ? [COUNT[getLang()].part] : []), x.serv, x.right].map(block), h('section', {}, h('p', {}, link(`${p.contact}: GitHub`, HOST)))); }
  fetch('api/config').then((r) => (r.ok ? r.json() : null)).then((c) => { if (c?.contact) { contact.hidden = false; contact.append(h('h2', {}, p.contact), h('p', {}, c.contact)); } }).catch(() => {});
  return page(t('privacy.title'), p.lead, p.parts.map(block), contact);
}
