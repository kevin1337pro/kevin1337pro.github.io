# Eigene Inhalte für die Hundeschule einsetzen

Jeder der drei Bereiche hat eine eigene HTML-Datei. Öffne sie im Texteditor und suche nach `PFLEGE:`. Die Hinweise stehen direkt über der passenden Stelle. Ersetze den sichtbaren Text zwischen den HTML-Tags. Die Änderungen lassen sich lokal prüfen und anschließend mit den Fotos im GitHub-Ordner `hundeschule/` veröffentlichen.

| Bereich | Datei | Was du einträgst |
| --- | --- | --- |
| Trainerprofil | [trainerprofil.html](trainerprofil.html) | Name, Rolle, Begrüßung, Werdegang, Qualifikationen, Trainingshaltung und Porträt |
| Erster Termin | [erster-termin.html](erster-termin.html) | Adresse, Treffpunkt, Anfahrt, Dauer, Preis mit Abrechnungseinheit und Kontaktwege |
| Trainingsverlauf | [trainingsverlauf.html](trainingsverlauf.html) | Ausgangssituation, Ziel, Beobachtungen pro Einheit, Anpassung, Zwischenstand und Foto |

## Ein eigenes Foto einsetzen

Speichere das Bild unter einem eindeutigen Dateinamen im Ordner `assets/`. Im Trainerprofil findest du bei `PFLEGE: PORTRÄT` eine fertige Bildzeile. Ersetze den ganzen Block `<div class="photo-placeholder">…</div>` durch diese Zeile und passe Dateiname, Bildbreite, Bildhöhe und Bildbeschreibung an. Das vorgesehene Porträtformat ist 4:5.

Das Fallbeispiel nutzt zwei Bildgrößen. Für ein eigenes Bild im Querformat eignen sich beispielsweise eine 1240 und eine 640 Pixel breite Version. Setze beide Dateinamen in `srcset`, das größere Bild auch in `src` und die tatsächlichen Breiten bei `w` ein. Trage die Originalmaße der großen Datei in `width` und `height` ein. Beschreibe in `alt`, was zu sehen ist, und passe die Bildunterschrift an. Bei einem echten Fall verwende einen zur Veröffentlichung freigegebenen Bericht und entsprechend freigegebene Fotos.

Auch die beiden Beispielbilder des Trainingsplatzes lassen sich austauschen. In [index.html](index.html) führt `PFLEGE: PLATZFOTOS` direkt zu Bildern, Bildunterschriften und dem Hinweis auf die KI-Beispielbilder.

## Terminanfragen aktivieren

1. Ersetze in [erster-termin.html](erster-termin.html) die Angaben in eckigen Klammern durch deine Werte. Entferne den Satz „Platzhalter für die späteren Termindaten.“
2. Suche nach `id="kontakt"`. Unter dem Vorschauhinweis liegt eine auskommentierte Liste mit Beispielen für E-Mail, Telefon und Onlinebuchung. Behalte nur die gewünschten Einträge. Ersetze jeweils das Ziel in `href` und den sichtbaren Linktext. Im Telefonziel steht die Nummer im internationalen Format mit Pluszeichen und ohne Leerzeichen.
3. Entferne die Kommentarzeichen `<!--` und `-->` direkt um die fertige Liste und lösche den Vorschauhinweis. Prüfe auf dem Handy, ob E-Mail, Telefonnummer und gegebenenfalls Buchungsseite richtig geöffnet werden. Die separate Trainingsnotiz bleibt eine lokale Datei für Besucher.

## Von der Vorschau zum eigenen Auftritt

Die drei Seiten enthalten im Kopf den Seitentitel, die Beschreibung sowie die Vorschau beim Teilen (`og:title`, `og:description`, `og:image` und `og:image:alt`). Passe sie an, wenn du Namen, Bilder oder Thema änderst. Beim Fallbeispiel steht die Kennzeichnung „fiktiv“ auch bei der Einleitung und im Bildtext. Wenn sich das Trainingsthema ändert, aktualisiere zusätzlich den Linktext in [einzeltraining.html](einzeltraining.html).

Profil und Terminseite sind öffentlich aufrufbar. Die Zeile `<meta name="robots" content="noindex,follow">` hält die Vorlagen aus Suchergebnissen. Sobald die jeweilige Seite vollständig ist, entferne diese Zeile und ergänze ihre vollständige Adresse als weiteren `<url>`-Eintrag in [sitemap.xml](sitemap.xml). Der Trainingsverlauf ist dort bereits eingetragen.

Aktualisiere beim Wechsel zum echten Auftritt auch die Kennzeichnung „Anonyme Website-Vorschau“ in den Fußzeilen. Ergänze Impressum und Datenschutzhinweise passend zu den tatsächlichen Betreiberdaten und Kontaktwegen.
