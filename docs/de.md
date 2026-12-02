# Apple Santé

Apple-Health-Daten (Schritte, Puls, Schlaf, Gewicht...) in Gladys, gesendet von der iPhone-App [Health Auto Export](https://www.healthyapps.dev/).

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store der externen Integrationen.
2. Suche **Apple Santé** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Zugriff: **Cloud**. Health Auto Export sendet seine Daten an eine öffentliche URL, die **Gladys Plus** an dein Gladys weiterleitet.

Voraussetzungen: ein **Gladys-Plus**-Abonnement und die App [Health Auto Export](https://www.healthyapps.dev/) mit ihrer **REST-API**-Automatisierung, einer kostenpflichtigen Funktion der App (nicht dieser Integration).

1. Füge im Tab **Konfiguration** deinen Gladys-Plus-Open-API-Schlüssel im Block **Webhooks** ein: Gladys zeigt die öffentliche URL.
2. Erstelle in Health Auto Export eine Automatisierung: Typ **REST API**, Format **JSON**, URL einfügen, Gesundheitswerte und Workouts wählen, Aggregation **Tag**.
3. Starte die Automatisierung und drücke dann in Gladys auf **Webhook prüfen**.

Die URL ist geheim: Jeder, der sie kennt, kann Daten an dein Gladys senden. Gib sie nicht weiter.

Option: **Herzfrequenzwert** (Minimum, Durchschnitt oder Maximum), wenn der Export die Herzfrequenz aggregiert.

Option: **Sprache der Sensornamen** (Englisch, Französisch, Deutsch oder Spanisch). Gilt beim Hinzufügen des Geräts: vorher einstellen.

## Nutzung

Das Gerät **Apple Santé** wird nicht von deinem iPhone erstellt und auch nicht bei der Installation angeboten: Es erscheint unter den gefundenen Geräten erst, wenn der Webhook einen ersten Export empfangen hat (oder wenn **Webhook prüfen** einen findet). Füge es dann hinzu. Die Werte des ersten Exports werden nicht gespeichert, die folgenden füllen die Sensoren. Nach einem Neustart der Integration wird das Gerät beim nächsten Export erneut angeboten; ein bereits hinzugefügtes Gerät bleibt unberührt.

Es hat einen Sensor pro Wert: Schritte, aktive Energie, Geh- und Laufdistanz, Trainingszeit, gestiegene Etagen, Schlaf (Stunden), Herzfrequenz, Ruheherzfrequenz, Blutsauerstoff, Atemfrequenz, Gewicht, Körperfett, systolischer und diastolischer Blutdruck. Ein Sensor bleibt leer, bis die App diesen Wert exportiert. Energie in kcal, Distanzen in km, Gewicht in kg (umgerechnet, falls die App kJ, Meilen oder Pfund nutzt). Schritte, Energie, Distanz, Trainingszeit und Etagen sind die Summe des letzten Tages des Exports.

## Szenen und Dashboards

- **Auslöser „Gesundheitswert empfangen“**: wird für jeden Wert eines Exports ausgelöst, mit den Variablen `metric` und `value`. Filtere nach den Werten, die dich interessieren.
- **Auslöser „Workout empfangen“**: einmal pro neuem Workout, mit `workout`, `duration_minutes`, `distance_km` und `energy_kcal`.
- **Aktion „Gesundheitswert lesen“**: liefert den zuletzt empfangenen Wert (`available`, `value`, `measured_at`) für die folgenden Aktionen der Szene. Nach einem Neustart sind Werte bis zum nächsten Export unbekannt.
- **Widget „Gesundheitsübersicht“**: Live-Kacheln für Schritte, Puls, Schlaf und Gewicht sowie die Zeit des letzten Exports.

## Hilfe

Eine Frage oder ein Problem? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-apple-sante-health-auto-export/issues).
