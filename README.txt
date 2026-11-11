MEDIAHUB BUDIMÍR – aktualizované rozloženie a odchody
=======================================

SPUSTENIE
Rozbaľte tento priečinok a nahrajte celý jeho obsah na bežný statický hosting.
Otvorte index.html. Žiadne PHP, databáza, pluginy ani zostavovanie projektu.
Vzhľad celej stránky sa upravuje iba v style.css.

JEDÁLNY LÍSTOK
Zdroj: https://www.eskoly.sk/budimir11
Logika: js/canteen.js
- Číta iba stĺpce „Obed“ (denné menu) a „Celiakia“ (bezlepkové menu).
- K jedlám dopĺňa alergény len tam, kde sa dajú bezpečne spárovať.
  Ak sa prázdne položky alergénov nedajú určiť, uvádza spoločný zoznam.
- Vľavo zobrazuje „Dnes – deň“ a vpravo „Zajtra – deň“ (bez dátumu).
  Zajtrajší deň má prednosť; pri víkende môže ukázať najbližší ďalší
  deň s jedlom, ak je už na načítanej stránke zverejnený (max. 7 dní).
- Obnovuje sa automaticky každých 15 minút a pri zmene kalendárneho dňa.
- Zobrazuje iba skutočne zverejnené jedlá; nič nie je natvrdo vymyslené.
- Názov zdroja eŠkoly už v hlavičke jedálneho lístka nie je viditeľný.
- Posledný úspešný záznam sa uchováva v prehliadači najviac 36 hodín,
  ale zobrazí sa len vtedy, ak obsahuje správne dátumy.

DÔLEŽITÉ TECHNICKÉ OBMEDZENIE
Stránka eŠKOLY je na cudzej doméne. Prehliadač môže blokovať priamy fetch
pre pravidlá CORS. Skript preto najprv skúša zdroj priamo, následne používa
verejný CORS priechod https://proxy.cors.dev/ na prečítanie toho istého zdroja.
Tým nevzniká potreba vlastného PHP ani pluginov. Priechod je EXTERNÁ služba:
nie je pod správou školy ani bezpodmienečne garantovaná a môže prestať fungovať.
Ak ani priame načítanie ani priechod nefungujú, panel zobrazí nedostupnosť.
Nevymýšľa si náhradné jedlo. Ak na zdroji nie je zverejnený zajtrajší deň,
nedá sa z webu neexistujúci údaj automaticky získať.

Pri testovaní použite pripojenie na internet a sledujte hlášky na obrazovke.
Pre diagnostiku je možné otvoriť vývojársku konzolu (F12).

ĎALŠIE MODULY
js/clock.js        – dátum a hodiny
js/buses.js        – päť najbližších odchodov (živý odpočet každú sekundu; časy upraviť v tomto súbore)
js/slideshow.js    – rotácia plagátov po 20 sekundách
js/meniny.js       – informácia o meninách
js/meniny-data.js  – kalendár menín
style.css          – všetky štýly vrátane jedálneho lístka
plagaty/1.png ... 5.png – obrázky
logo.png           – školské logo

Poznámka: Vzhľad kariet jedálne vychádza z verzie Gemini (tmavý podklad,
modrá čiara, oranžové názvy, jednotlivé jedlá s alergénmi napravo).
Dva dni sú vedľa seba, aby boli viditeľné naraz v priestore Mediahubu na TV.

ÚPRAVY V TEJTO VERZII
Novinky sú nazvané „Novinky a podujatia“, bez nápisu o 20-sekundovom striedaní.
Hlavička je nižšia, plocha plagátov vyššia, pravý stĺpec o trochu užší.
Autobusová tabuľka nemá vnútorné rámčeky ani zvýraznený prvý riadok.
Časy odchodov majú výraznú jantárovú farbu; zostávajúci čas beží po sekundách.
Ide o plánované odchody, nie o online informácie o meškaní.

ÚPRAVA TYPOGRAFIE A BUS TABUĽKY (november 2026)
- Písmo jednotlivých jedál, autobusových časov, cieľov a odpočtov má
  rovnakú základnú veľkosť cez premennú --info-font v style.css.
- Nadpisy dní a sekcií jedálneho lístka sú o niečo výraznejšie.
- Tabuľka autobusov má menšie vnútorné okraje a nižší nadpisový riadok,
  takže samotné odchody dostávajú viac miesta.
- Na logike načítania eŠkoly, autobusov, menín a plagátov sa nič nemenilo.
