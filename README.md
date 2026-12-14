# Slimvos

Een speelse oefensite voor groep 8: rekenen en spelling (veel werkwoordspelling), met XP, streak, diamanten, opdrachten, verzamelkarakters, een klassement en dictee.

## Onderdelen
- `index.html`: de site voor leerlingen. Inloggen met klascode, bijnaam en pincode.
- `leraar.html`: het leraarscherm. Klassen maken, leerlingen toevoegen, pincodes printen en voortgang bekijken.
- `content.json`: alle lesstof. Nieuwe oefeningen of units voeg je hier toe (zie `_soorten` bovenin het bestand).
- `config.js`: het adres en de openbare sleutel van de Supabase-database.
- `supabase/schema.sql`: de database-opzet. Eén keer uitvoeren in Supabase > SQL Editor.
- `supabase/update-N.sql`: latere uitbreidingen, op volgorde uitvoeren in de SQL Editor (update-3: levens per les in Live meekijken).

## Levens
Elke les start met 5 levens. Een fout kost een leven (een schild uit de winkel vangt de eerste fout op). Zijn de levens op, dan kiest de leerling: de les opnieuw doen, of eerst een herhaalronde met de vragen die fout gingen. Een herhaalronde heeft geen levens. In het leraarscherm (Live meekijken) zie je per les hoeveel levens er over waren en wat de leerling koos.

## Privacy
- Er worden alleen een bijnaam, een versleutelde pincode en de spelvoortgang opgeslagen. Geen echte namen, e-mailadressen of andere persoonsgegevens van leerlingen.
- De database staat in de EU (Supabase, Frankfurt) op het account van de leerkracht.
- Leerlingen kunnen niet rechtstreeks in de tabellen kijken. Alles gaat via beveiligde functies. Een leerling ziet van klasgenoten alleen bijnaam, karakter, week-XP en welke karakters ze hebben.
- Na 8 verkeerde pincodes wordt een account 15 minuten geblokkeerd.
- Een leerling of klas verwijderen in het leraarscherm wist alle gegevens daarvan.
