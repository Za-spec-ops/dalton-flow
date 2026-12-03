# DALTON FLOW – Pädagogische Grundlagen

> Dieses Dokument begründet die pädagogischen Entscheidungen. Es nennt nur real existierende, überprüfbare Quellen
> (vollständiges Verzeichnis am Ende; dieselben Einträge stehen in `src/lib/sources.ts` und werden in der App angezeigt).
> Es unterscheidet bewusst zwischen **empirisch gut belegten Befunden**, **Befunden mit Einschränkungen**,
> **wenig erforschten Praxisempfehlungen** und **Gestaltungsentscheidungen**, die aus Modellen abgeleitet,
> aber für diese App nicht eigens empirisch geprüft wurden.

## 1. Ausgangslage: Freiheit im Daltonunterricht braucht Selbstregulation

Der Daltonplan (Parkhurst, 1922) beruht auf Freiheit, Selbstständigkeit und Zusammenarbeit. Freiheit in der Wahl von Aufgabe,
Tempo und Vorgehen setzt voraus, dass Lernende ihr Lernen planen, überwachen und bewerten können – genau das beschreibt die
Forschung zum **selbstregulierten Lernen (SRL)** (Zimmerman, 1990, 2002; Panadero, 2017).

**Evidenz:** Zusammenhang von SRL und Schulleistung in Kindheit und Jugend ist meta-analytisch belegt (Dent & Koenka, 2016).
SRL-Förderung in Primar- und Sekundarstufe wirkt, besonders wenn metakognitive Strategien mit Motivationsaspekten
verbunden und explizit vermittelt werden (Dignath & Büttner, 2008). → *gut belegt*

## 2. Das Zyklusmodell als Rückgrat des Dalton-Kompasses

Zimmermans Modell (2000) beschreibt drei zyklisch aufeinander folgende Phasen:

| Zimmerman-Phase | Prozesse (Auswahl) | Kompass-Segment | Zeitfenster |
|---|---|---|---|
| Vorbereitung (Forethought) | Zielsetzung, strategische Planung, Selbstwirksamkeit | **Ziel setzen** · **Planen und handeln** | 0–5 · 5–10 min |
| Ausführung (Performance) | Selbstbeobachtung, Selbstinstruktion, Aufmerksamkeitssteuerung, Hilfesuche | **Lernen steuern** | 10–45 min |
| Selbstreflexion | Selbstbewertung, Ursachenzuschreibung, Anpassung | **Reflektieren** | 45–55 min |

Pintrich (2000) ergänzt die Bereiche Kognition, Motivation/Affekt, Verhalten und Kontext. Daraus folgt in der App, dass nicht
nur kognitive Strategien angeboten werden, sondern auch Motivation (Zwischenziele, Umgang mit Frust), Verhalten
(Wenn-dann-Pläne, Hilfe anfordern) und Kontext (Arbeitsplatz, Smartphone).

**Gestaltungsentscheidung:** Die Aufteilung der Vorbereitungsphase in zwei Segmente (Ziel / Plan) sowie die konkreten
Minutenfenster sind *nicht* aus der Forschung abgeleitet, sondern aus der 55-Minuten-Struktur der Daltonstunde. Sie sind
in der App Orientierung, keine Vorschrift: Alle Segmente sind jederzeit erreichbar.

## 3. Begründung der einzelnen Funktionen

### 3.1 Ziel setzen – Zielcheck statt Bewertung
- **Befund (gut belegt):** Spezifische, herausfordernde Ziele führen zu besseren Leistungen als vage „Gib-dein-Bestes“-Ziele
  (Locke & Latham, 2002). Nahe Teilziele stärken Selbstwirksamkeit (Bandura & Schunk, 1981).
- **Befund (gut belegt):** Wirksames Feedback beantwortet „Where am I going?“ – Lernziel und Erfolgskriterium (Hattie & Timperley, 2007).
- **Umsetzung:** Der Zielcheck (`src/lib/goal-check.ts`) ist regelbasiert und transparent (keine KI). Er prüft drei Merkmale –
  konkret, Tätigkeit, überprüfbar – und stellt höchstens zwei Hilfsfragen. Er blockiert nichts und bewertet nie die Person.
- **Einschränkung:** SMART ist eine Merkhilfe aus der Managementpraxis (Doran, 1981), keine empirisch geprüfte Theorie.
  Die Heuristik erkennt Formulierungen, nicht Qualität im fachlichen Sinn.

### 3.2 Planen – Teilschritte, Zeitschätzung, Wenn-dann-Pläne
- **Wenn-dann-Pläne (Implementation Intentions):** Meta-analytisch mittlere bis große Effekte auf Zielerreichung
  (Gollwitzer, 1999; Gollwitzer & Sheeran, 2006); mit Jugendlichen in schulischem Kontext erprobt (Duckworth et al., 2011). → *gut belegt*
- **Zeitschätzung:** Menschen unterschätzen systematisch den Zeitbedarf (Planning Fallacy; Buehler et al., 1994). Die App zeigt
  deshalb die Summe der geplanten Minuten im Verhältnis zur verfügbaren Arbeitszeit. → *Befund gut belegt, Wirkung der Anzeige nicht geprüft*
- **Zerlegen:** Aufschieben hängt mit Aufgabenaversivität und fernen Belohnungen zusammen (Steel, 2007); kleine, nahe Schritte
  setzen dort an. → *mittel*

### 3.3 Lernen steuern – ablenkungsarmer Arbeitsmodus und Hilfekette
- **Arbeitsmodus:** Während der Arbeitsphase zeigt die App nur Ziel, aktuellen Schritt, Fortschritt und Restzeit. Unterbrechungen
  erhöhen Stress und kosten Aufmerksamkeit („attention residue“, Leroy, 2009; Mark et al., 2008). Konzentrationsimpulse sind
  freiwillig und standardmäßig **aus**. → *Gestaltungsentscheidung, gestützt auf Befunde*
- **Situative Selbstkontrolle:** Ablenkungen vorab aus der Umgebung zu entfernen, ist wirksamer als ihnen im Moment zu
  widerstehen (Duckworth, Gendler & Gross, 2016). → *gut belegt*
- **Hilfe anfordern:** Adaptive Hilfesuche ist eine SRL-Kompetenz, kein Defizit (Newman, 2002). Die Hilfeseite schlägt zuerst
  passende Selbsthilfe vor, die Anfrage an die Lehrkraft ist aber immer mit einem Schritt möglich.

### 3.4 Reflektieren – Prozess statt Person
- **Feedback auf Prozess- und Selbstregulationsebene** wirkt stärker als Feedback auf der Ebene der Person; Lob der Person
  kann sogar schaden (Hattie & Timperley, 2007; Kluger & DeNisi, 1996). → *gut belegt*
- **Attributionen:** Ursachen, die kontrollierbar sind (Strategie, Plan, Anstrengung), fördern Motivation und Anpassung
  (Weiner, 1985). Die Rückmeldungen der App (`src/lib/coach.ts → reflectionFeedback`) verweisen deshalb auf Strategie und Plan.
- **Lernprotokolle** mit metakognitiven Prompts verbessern SRL (Nückles et al., 2009). → *mittel*
- **Datenschutz als Pädagogik:** Freitexte der Reflexion bleiben auf dem Gerät. Ehrliche Reflexion setzt voraus, dass sie nicht
  zur Leistungsbeurteilung genutzt wird.

### 3.5 Lernstrategien
Die Bibliothek enthält 40 Strategien in sechs Kategorien (A Planung, B Konzentration, C Behalten, D Verstehen, E Kontrolle,
F Schwierigkeiten). Die Evidenzeinschätzung orientiert sich für Lerntechniken an der Übersichtsarbeit von Dunlosky et al.
(2013): *hoher* Nutzen für Selbsttests (Practice Testing) und verteiltes Lernen; *mittlerer* Nutzen für Elaborieren,
Selbsterklären und verschachteltes Üben; *geringer* Nutzen u. a. für Zusammenfassen, Markieren und Wiederlesen.
Ergänzend: Roediger & Karpicke (2006), Karpicke & Blunt (2011), Adesope et al. (2017) zum Abrufen; Cepeda et al. (2006),
Carpenter et al. (2012) zum Verteilen; Rohrer & Taylor (2007) zum Verschachteln; Chi et al. (1994), Bisra et al. (2018) zum
Selbsterklären; Renkl (2014) zu Lösungsbeispielen.

**Evidenzstufen in der App**

| Stufe | Anzeige in der App | Bedeutung |
|---|---|---|
| hoch | „Gut belegt" | In vielen Studien und Übersichtsarbeiten als wirksam nachgewiesen |
| mittel | „Belegt mit Einschränkungen" | Wirksam, aber abhängig von Fach, Aufgabe oder Umsetzung |
| begrenzt | „Wenig erforscht" | Praxiserprobt und plausibel, aber kaum direkt untersucht |
| gestaltung | „Pädagogische Empfehlung" | Abgeleitet aus SRL-Modellen, nicht eigenständig geprüft |

Jede Strategie hat zusätzlich eine Evidenznotiz (z. B. „Das Akronym SMART selbst ist eine Merkhilfe“ oder „Pomodoro: Praxisliteratur,
keine empirische Studie“). Die Zuordnung zu Kompass-Segmenten ist eine **didaktische Entscheidung** und wird automatisiert auf
Vollständigkeit und Konsistenz getestet (`tests/unit/content.test.ts`).

**Strategien, Zuordnung und Evidenz** (aus `src/lib/strategies.ts` erzeugt):

| Strategie | Kategorie | Kompass | Evidenz | Quellen |
|---|---|---|---|---|
| SMART-Ziele | A | Ziel | hoch | locke2002, doran1981 |
| Lernziele konkretisieren | A | Ziel | mittel | hattie2007, locke2002 |
| Zielhierarchien | A | Ziel, Planen | hoch | bandura1981, locke2002 |
| Aufgaben in Teilschritte zerlegen | A, F | Planen, Steuern | mittel | bandura1981, steel2007 |
| Prioritäten setzen | A | Planen | begrenzt | dignath2008, zimmerman2002 |
| Zeitplanung | A | Planen | mittel | buehler1994, dignath2008 |
| Rückwärtsplanung | A | Planen | Gestaltungsprinzip | buehler1994, steel2007 |
| Pomodoro-Methode | B | Steuern | begrenzt | cirillo2018, mark2008 |
| Wenn-dann-Pläne | B, A | Planen, Steuern | hoch | gollwitzer1999, gollwitzer2006, duckworth2011 |
| Ablenkungen identifizieren | B | Steuern, Reflexion | mittel | zimmerman2000, duckworth2016 |
| Arbeitsplatz gestalten | B | Planen, Steuern | mittel | duckworth2016 |
| Smartphone-Ablenkungen reduzieren | B | Steuern | mittel | mark2008, leroy2009, duckworth2016 |
| Bewusster Wiedereinstieg | B | Steuern | mittel | leroy2009, mark2008 |
| Kurze Aufmerksamkeitsroutinen | B, F | Steuern | begrenzt | zimmerman2000 |
| Active Recall / Abrufübung | C | Steuern | hoch | roediger2006, karpicke2011, dunlosky2013, adesope2017 |
| Verteiltes Lernen (Spaced Practice) | C, A | Planen, Steuern | hoch | cepeda2006, carpenter2012, dunlosky2013 |
| Selbsttests | C, E | Steuern, Reflexion | hoch | adesope2017, dunlosky2013, dunlosky2012 |
| Karteikarten sinnvoll nutzen | C | Steuern | hoch | kornell2009, dunlosky2013 |
| Zusammenfassungen kritisch erstellen | C, D | Steuern | mittel | dunlosky2013 |
| Elaborieren und Verknüpfen | C, D | Steuern | mittel | dunlosky2013, bisra2018 |
| Beispiele selbst entwickeln | C, D | Steuern | mittel | renkl2014, bisra2018 |
| Interleaving – gemischt üben | C | Planen, Steuern | mittel | rohrer2007, kornell2008, bjork2011 |
| Feynman-Methode | D | Steuern, Reflexion | mittel | chi1994, fiorella2013, bisra2018 |
| Lautes Denken (Think Aloud) | D | Steuern | mittel | chi1994, bisra2018 |
| Aufgabenstellungen systematisch analysieren | D, A | Planen, Steuern | Gestaltungsprinzip | zimmerman2000, zimmerman2002 |
| Vorwissen aktivieren | D | Ziel, Steuern | mittel | ausubel1968, hattie2009 |
| Beispiele und Gegenbeispiele nutzen | D | Steuern | hoch | renkl2014, chi1994 |
| Fehleranalyse | D, E | Steuern, Reflexion | mittel | metcalfe2017, kapur2008 |
| Hilfeketten nutzen | D, F | Steuern | Gestaltungsprinzip | newman2002 |
| Lernfortschritt überprüfen | E | Steuern, Reflexion | hoch | zimmerman2000, dent2016, flavell1979 |
| Selbstdiagnose | E | Reflexion, Ziel | mittel | dunlosky2012, hattie2007 |
| Fehlerprotokoll | E, F | Reflexion | mittel | metcalfe2017 |
| Lernjournal | E | Reflexion | mittel | nueckles2009 |
| Zielerreichung reflektieren | E | Reflexion | mittel | zimmerman2000, weiner1985 |
| Lernstrategien anpassen | E, F | Reflexion, Planen | hoch | zimmerman2000, dignath2008 |
| Frustrationstoleranz | F | Steuern | mittel | pekrun2006 |
| Produktiver Umgang mit Fehlern | F | Steuern, Reflexion | mittel | metcalfe2017, kapur2008 |
| Hilfe gezielt anfordern | F | Steuern | mittel | newman2002 |
| Strategiewechsel | F | Steuern | mittel | zimmerman2000, dunlosky2013 |
| Realistische Zwischenziele setzen | F, A | Ziel, Steuern | hoch | bandura1981, locke2002 |

### 3.6 Fading: angeleitet → unterstützt → selbstständig
Scaffolding soll schrittweise zurückgenommen werden, damit Lernende die Steuerung übernehmen (Wood, Bruner & Ross, 1976;
Puntambekar & Hübscher, 2005). Schüler:innen wählen ihre Stufe **zu Beginn jeder Stunde selbst**; die App speichert kein
Profil und „stuft“ niemanden ein. Auf „angeleitet“ gibt es Beispiele, Vorlagen und mehr Coach-Hinweise, auf „selbstständig“
nur Orientierung an Schlüsselstellen. → *Prinzip gut begründet; die konkrete Abstufung ist eine Gestaltungsentscheidung.*

### 3.7 Bewusst nicht umgesetzt
- **Keine Punkte, Abzeichen, Ranglisten:** Erwartete, leistungsabhängige Belohnungen können intrinsische Motivation untergraben
  (Deci, Koestner & Ryan, 1999); Autonomie und Kompetenzerleben stehen im Vordergrund (Ryan & Deci, 2000).
- **Keine automatische Leistungsbewertung, keine Prognosen, keine KI.**
- **Keine Überwachung** (Tippverhalten, Verweildauer): Sie widerspräche dem Ziel der Selbststeuerung und dem Datenschutz.

### 3.8 Trainingsmodule
Sechs kurze Übungen (ca. 6–7 Minuten) folgen dem Muster *verstehen → üben → anwenden → mitnehmen*:
Lernziel konkretisieren · Aufgabe zerlegen · Ablenkungssituation lösen · Wenn-dann-Plan erstellen · Lernstrategie auswählen ·
Reflexion durchführen. Szenario-Aufgaben geben differenzierte Rückmeldung („hilfreich / teilweise / wenig hilfreich“) mit
Begründung statt „richtig/falsch“. → *Gestaltungsentscheidung; Wirksamkeit der Module ist nicht evaluiert.*

## 4. Offene Fragen und Empfehlungen zur Evaluation

- Die App wurde **nicht** mit Schüler:innen erprobt. Eine Pilotphase mit Rückmeldungen von Lernenden und Lehrkräften wird empfohlen.
- Ob die Zeitfenster (5/5/35/10 Minuten) für alle Jahrgänge passen, sollte im Unterricht beobachtet werden.
- Die Zielcheck-Heuristik sollte mit echten (anonymisierten) Beispielzielen kalibriert werden – ohne dafür Daten aus der App zu exportieren.
- Wirksamkeitsaussagen über DALTON FLOW selbst sind derzeit **nicht** möglich.

## 5. Literatur

- Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. Review of Educational Research, 87(3), 659–701.
- Ausubel, D. P. (1968). Educational psychology: A cognitive view. Holt, Rinehart & Winston.
- Bandura, A., & Schunk, D. H. (1981). Cultivating competence, self-efficacy, and intrinsic interest through proximal self-motivation. Journal of Personality and Social Psychology, 41(3), 586–598.
- Bisra, K., Liu, Q., Nesbit, J. C., Salimi, F., & Winne, P. H. (2018). Inducing self-explanation: A meta-analysis. Educational Psychology Review, 30(3), 703–725.
- Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In M. A. Gernsbacher et al. (Eds.), Psychology and the real world (pp. 56–64). Worth.
- Buehler, R., Griffin, D., & Ross, M. (1994). Exploring the “planning fallacy”: Why people underestimate their task completion times. Journal of Personality and Social Psychology, 67(3), 366–381.
- Carpenter, S. K., Cepeda, N. J., Rohrer, D., Kang, S. H. K., & Pashler, H. (2012). Using spacing to enhance diverse forms of learning. Educational Psychology Review, 24(3), 369–378.
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. Psychological Bulletin, 132(3), 354–380.
- Chi, M. T. H., de Leeuw, N., Chiu, M.-H., & LaVancher, C. (1994). Eliciting self-explanations improves understanding. Cognitive Science, 18(3), 439–477.
- Cirillo, F. (2018). The Pomodoro Technique. Currency. (Praxisliteratur, keine empirische Studie)
- Deci, E. L., Koestner, R., & Ryan, R. M. (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. Psychological Bulletin, 125(6), 627–668.
- Dent, A. L., & Koenka, A. C. (2016). The relation between self-regulated learning and academic achievement across childhood and adolescence: A meta-analysis. Educational Psychology Review, 28(3), 425–474.
- Dignath, C., & Büttner, G. (2008). Components of fostering self-regulated learning among students. A meta-analysis on intervention studies at primary and secondary school level. Metacognition and Learning, 3(3), 231–264.
- Doran, G. T. (1981). There’s a S.M.A.R.T. way to write management’s goals and objectives. Management Review, 70(11), 35–36.
- Duckworth, A. L., Grant, H., Loew, B., Oettingen, G., & Gollwitzer, P. M. (2011). Self-regulation strategies improve self-discipline in adolescents: Benefits of mental contrasting and implementation intentions. Educational Psychology, 31(1), 17–26.
- Duckworth, A. L., Gendler, T. S., & Gross, J. J. (2016). Situational strategies for self-control. Perspectives on Psychological Science, 11(1), 35–55.
- Dunlosky, J., & Rawson, K. A. (2012). Overconfidence produces underachievement: Inaccurate self evaluations undermine students’ learning and retention. Learning and Instruction, 22(4), 271–280.
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students’ learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4–58.
- Fiorella, L., & Mayer, R. E. (2013). The relative benefits of learning by teaching and teaching expectancy. Contemporary Educational Psychology, 38(4), 281–288.
- Flavell, J. H. (1979). Metacognition and cognitive monitoring: A new area of cognitive–developmental inquiry. American Psychologist, 34(10), 906–911.
- Gollwitzer, P. M. (1999). Implementation intentions: Strong effects of simple plans. American Psychologist, 54(7), 493–503.
- Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69–119.
- Hattie, J., & Timperley, H. (2007). The power of feedback. Review of Educational Research, 77(1), 81–112.
- Hattie, J. (2009). Visible learning: A synthesis of over 800 meta-analyses relating to achievement. Routledge.
- Kapur, M. (2008). Productive failure. Cognition and Instruction, 26(3), 379–424.
- Karpicke, J. D., & Blunt, J. R. (2011). Retrieval practice produces more learning than elaborative studying with concept mapping. Science, 331(6018), 772–775.
- Kluger, A. N., & DeNisi, A. (1996). The effects of feedback interventions on performance. Psychological Bulletin, 119(2), 254–284.
- Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: Is spacing the “enemy of induction”? Psychological Science, 19(6), 585–592.
- Kornell, N. (2009). Optimising learning using flashcards: Spacing is more effective than cramming. Applied Cognitive Psychology, 23(9), 1297–1317.
- Leroy, S. (2009). Why is it so hard to do my work? The challenge of attention residue when switching between work tasks. Organizational Behavior and Human Decision Processes, 109(2), 168–181.
- Locke, E. A., & Latham, G. P. (2002). Building a practically useful theory of goal setting and task motivation: A 35-year odyssey. American Psychologist, 57(9), 705–717.
- Mark, G., Gudith, D., & Klocke, U. (2008). The cost of interrupted work: More speed and stress. Proceedings of CHI 2008, 107–110.
- Metcalfe, J. (2017). Learning from errors. Annual Review of Psychology, 68, 465–489.
- Newman, R. S. (2002). How self-regulated learners cope with academic difficulty: The role of adaptive help seeking. Theory Into Practice, 41(2), 132–138.
- Nückles, M., Hübner, S., & Renkl, A. (2009). Enhancing self-regulated learning by writing learning protocols. Learning and Instruction, 19(3), 259–271.
- Panadero, E. (2017). A review of self-regulated learning: Six models and four directions for research. Frontiers in Psychology, 8, 422.
- Parkhurst, H. (1922). Education on the Dalton Plan. E. P. Dutton.
- Pekrun, R. (2006). The control-value theory of achievement emotions. Educational Psychology Review, 18(4), 315–341.
- Pintrich, P. R., & De Groot, E. V. (1990). Motivational and self-regulated learning components of classroom academic performance. Journal of Educational Psychology, 82(1), 33–40.
- Pintrich, P. R. (2000). The role of goal orientation in self-regulated learning. In M. Boekaerts, P. R. Pintrich & M. Zeidner (Eds.), Handbook of self-regulation (pp. 451–502). Academic Press.
- Puntambekar, S., & Hübscher, R. (2005). Tools for scaffolding students in a complex learning environment: What have we gained and what have we missed? Educational Psychologist, 40(1), 1–12.
- Renkl, A. (2014). Toward an instructionally oriented theory of example-based learning. Cognitive Science, 38(1), 1–37.
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. Psychological Science, 17(3), 249–255.
- Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. Instructional Science, 35(6), 481–498.
- Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist, 55(1), 68–78.
- Steel, P. (2007). The nature of procrastination: A meta-analytic and theoretical review of quintessential self-regulatory failure. Psychological Bulletin, 133(1), 65–94.
- Weiner, B. (1985). An attributional theory of achievement motivation and emotion. Psychological Review, 92(4), 548–573.
- Wood, D., Bruner, J. S., & Ross, G. (1976). The role of tutoring in problem solving. Journal of Child Psychology and Psychiatry, 17(2), 89–100.
- Zimmerman, B. J. (1990). Self-regulated learning and academic achievement: An overview. Educational Psychologist, 25(1), 3–17.
- Zimmerman, B. J. (2000). Attaining self-regulation: A social cognitive perspective. In M. Boekaerts, P. R. Pintrich & M. Zeidner (Eds.), Handbook of self-regulation (pp. 13–39). Academic Press.
- Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. Theory Into Practice, 41(2), 64–70.
