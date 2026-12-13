# Slimvos

Een speelse oefensite voor groep 8: rekenen en spelling (veel werkwoordspelling), met XP, streak, diamanten, opdrachten, verzamelkarakters, een klassement en dictee.

## Onderdelen
- `index.html`: de site voor leerlingen. Inloggen met klascode, bijnaam en pincode.
- `leraar.html`: het leraarscherm. Klassen maken, leerlingen toevoegen, pincodes printen en voortgang bekijken.
- `content.json`: alle lesstof. Nieuwe oefeningen of units voeg je hier toe (zie `_soorten` bovenin het bestand).
- `config.js`: het adres en de openbare sleutel van de Supabase-database.
- `supabase/schema.sql`: de database-opzet. Eén keer uitvoeren in Supabase > SQL Editor.

## Privacy
- Er worden alleen een bijnaam, een versleutelde pincode en de spelvoortgang opgeslagen. Geen echte namen, e-mailadressen of andere persoonsgegevens van leerlingen.
- De database staat in de EU (Supabase, Frankfurt) op het account van de leerkracht.
- Leerlingen kunnen niet rechtstreeks in de tabellen kijken. Alles gaat via beveiligde functies. Een leerling ziet van klasgenoten alleen bijnaam, karakter, week-XP en welke karakters ze hebben.
- Na 8 verkeerde pincodes wordt een account 15 minuten geblokkeerd.
- Een leerling of klas verwijderen in het leraarscherm wist alle gegevens daarvan.
