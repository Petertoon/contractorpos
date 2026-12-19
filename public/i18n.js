// Languages for the crew's phone pages (crew link /c, crew calendar /s, voice page /v, and the receipt form).
// Each phone remembers its own choice (🌐 picker at the top). Job names, customers and notes are never changed —
// only the program's own words. To fix or add a word: find the English line below and change the other three.
// Order in each line: [English, Español, Deutsch, Plautdietsch]. {x} is filled in by the page (a number, a name…).
// Plautdietsch has no single spelling; these follow common Mennonite spelling and are meant to be corrected.
(function () {
  const LANGS = { en: 'English', es: 'Español', de: 'Deutsch', pdt: 'Plautdietsch' };
  const SPEECH = { en: 'en-US', es: 'es-US', de: 'de-DE', pdt: 'de-DE' };
  const LOCALE = { en: 'en-US', es: 'es-US', de: 'de-DE', pdt: 'de-DE' };
  const W = [
    // picker / translate
    ['Language', 'Idioma', 'Sprache', 'Sproak'],
    ['🌐 Translate', '🌐 Traducir', '🌐 Übersetzen', '🌐 Äwasate'],
    ['Show original', 'Ver original', 'Original zeigen', 'Original wiese'],
    ['✨ Translated by Claude · Show original', '✨ Traducido por Claude · Ver original', '✨ Von Claude übersetzt · Original zeigen', '✨ Von Claude äwasat · Original wiese'],
    ['Showing what the office typed · Translate', 'Mostrando lo que escribió la oficina · Traducir', 'So wie das Büro es geschrieben hat · Übersetzen', 'Soo aus daut Büro et jeschräwe haft · Äwasate'],
    ['Other languages', 'Otros idiomas', 'Andere Sprachen', 'Aundre Sproake'],
    ['Translating…', 'Traduciendo…', 'Wird übersetzt…', 'Äwasat…'],
    ["Couldn't translate right now.", 'No se pudo traducir ahora.', 'Übersetzen geht gerade nicht.', 'Äwasate jeit nu nich.'],
    // crew link (c.html)
    ['🖨 Print / save as PDF', '🖨 Imprimir / guardar como PDF', '🖨 Drucken / als PDF speichern', '🖨 Drucke / aus PDF spoare'],
    ['You sent:', 'Enviaste:', 'Du hast geschickt:', 'Du hast jeschekt:'],
    ['Receipt', 'Recibo', 'Beleg', 'Quittung'],
    ['Something went wrong. Try again.', 'Algo salió mal. Inténtalo de nuevo.', 'Etwas ist schiefgelaufen. Versuch es nochmal.', 'Waut jinkj scheef. Versäakj et noch emol.'],
    ['You sent 1 photo:', 'Enviaste 1 foto:', 'Du hast 1 Foto geschickt:', 'Du hast 1 Bilt jeschekt:'],
    ['You sent {n} photos:', 'Enviaste {n} fotos:', 'Du hast {n} Fotos geschickt:', 'Du hast {n} Bilda jeschekt:'],
    ['Daily', 'Diaria', 'Täglich', 'Jieda Dach'],
    ['Weekly', 'Semanal', 'Wöchentlich', 'Jieda Woch'],
    ['Monthly', 'Mensual', 'Monatlich', 'Jieda Mond'],
    ['⛔ DOWN, do not use', '⛔ FUERA DE SERVICIO, no usar', '⛔ AUSSER BETRIEB, nicht benutzen', '⛔ KAPUTT, nich brucke'],
    ['⚠ The office knows about a problem', '⚠ La oficina ya sabe de un problema', '⚠ Das Büro weiß von einem Problem', '⚠ Daut Büro weet von een Problem'],
    ['🛢 {name} is DUE at {n}', '🛢 {name} está VENCIDO a los {n}', '🛢 {name} ist FÄLLIG bei {n}', '🛢 {name} es FÄLLIG bie {n}'],
    ['🛢 {name} coming up at {n}', '🛢 {name} se acerca a los {n}', '🛢 {name} bald fällig bei {n}', '🛢 {name} kjemt bie {n}'],
    ['{f} done', '{f}: hecha', '{f}: erledigt', '{f}: jedone'],
    ['{f} check', 'Revisión {f}', '{f} prüfen', '{f} nohkjikje'],
    ['No checklists set up yet.', 'Todavía no hay listas de revisión.', 'Noch keine Checklisten eingerichtet.', 'Noch kjeene Lieste opjestalt.'],
    ['No equipment is assigned to your crew on this job.', 'No hay equipo asignado a tu cuadrilla en este trabajo.', 'Deiner Mannschaft ist hier keine Maschine zugeteilt.', 'Dien Crew haft opp dise Oabeit kjeene Maschien.'],
    ['❌ Problem', '❌ Problema', '❌ Problem', '❌ Problem'],
    ["What's wrong?", '¿Qué está mal?', 'Was ist kaputt?', 'Waut es vekjeat?'],
    ['✅ Mark everything OK', '✅ Marcar todo OK', '✅ Alles OK', '✅ Aules OK'],
    ['Hour meter reading now', 'Horas del medidor ahora', 'Betriebsstunden jetzt', 'Stunde-Meeta nu'],
    ['Odometer reading now', 'Millas en el odómetro ahora', 'Meilenstand jetzt', 'Meilestaund nu'],
    ['{n} or more', '{n} o más', '{n} oder mehr', '{n} oda mea'],
    ['Note (optional)', 'Nota (opcional)', 'Notiz (optional)', 'Notiz (wan du wellst)'],
    ['Anything the office should know', 'Algo que la oficina deba saber', 'Was das Büro wissen sollte', 'Waut daut Büro weete sull'],
    ['📷 Add a photo (optional)', '📷 Agregar una foto (opcional)', '📷 Foto hinzufügen (optional)', '📷 Een Bilt dootune (wan du wellst)'],
    ['Cancel', 'Cancelar', 'Abbrechen', 'Ophäaren'],
    ['Send {f} check', 'Enviar revisión {f}', '{f} Prüfung senden', '{f} Nohkjikj schekje'],
    ['Answer every item: ✅ OK or ❌ Problem.', 'Contesta cada punto: ✅ OK o ❌ Problema.', 'Beantworte jeden Punkt: ✅ OK oder ❌ Problem.', 'Auntwoat bie aules: ✅ OK oda ❌ Problem.'],
    ['Say what is wrong for each ❌.', 'Di qué está mal en cada ❌.', 'Schreib bei jedem ❌, was kaputt ist.', 'Saj bie jieda ❌, waut vekjeat es.'],
    ['Type the reading.', 'Escribe la lectura.', 'Gib den Stand ein.', 'Schriew de Tol en.'],
    ['Sending…', 'Enviando…', 'Wird gesendet…', 'Schekt…'],
    ['⚠ Sent. The office was told about 1 problem.', '⚠ Enviado. Se avisó a la oficina de 1 problema.', '⚠ Gesendet. Das Büro weiß jetzt von 1 Problem.', '⚠ Jeschekt. Daut Büro weet nu von 1 Problem.'],
    ['⚠ Sent. The office was told about {n} problems.', '⚠ Enviado. Se avisó a la oficina de {n} problemas.', '⚠ Gesendet. Das Büro weiß jetzt von {n} Problemen.', '⚠ Jeschekt. Daut Büro weet nu von {n} Problems.'],
    ['✅ Sent. All OK, thanks!', '✅ Enviado. Todo bien, ¡gracias!', '✅ Gesendet. Alles OK, danke!', '✅ Jeschekt. Aules OK, dankscheen!'],
    ['What does this show? (optional)', '¿Qué muestra? (opcional)', 'Was zeigt das? (optional)', 'Waut wiest daut? (wan du wellst)'],
    ['Rough-in done on the east wall…', 'Instalación lista en la pared este…', 'Rohinstallation an der Ostwand fertig…', 'Ahn de Oostwaund ferdich…'],
    ['Send 1 photo', 'Enviar 1 foto', '1 Foto senden', '1 Bilt schekje'],
    ['Send {n} photos', 'Enviar {n} fotos', '{n} Fotos senden', '{n} Bilda schekje'],
    ['Sending {i} of {n}…', 'Enviando {i} de {n}…', 'Sende {i} von {n}…', 'Schekt {i} von {n}…'],
    ['✅ Sent 1 photo. Thanks!', '✅ Se envió 1 foto. ¡Gracias!', '✅ 1 Foto gesendet. Danke!', '✅ 1 Bilt jeschekt. Dankscheen!'],
    ['✅ Sent {n} photos. Thanks!', '✅ Se enviaron {n} fotos. ¡Gracias!', '✅ {n} Fotos gesendet. Danke!', '✅ {n} Bilda jeschekt. Dankscheen!'],
    [' The photos still here were not sent; tap Send to try again.', ' Las fotos que siguen aquí no se enviaron; toca Enviar para intentarlo de nuevo.', ' Die Fotos hier wurden nicht gesendet; tippe auf Senden, um es nochmal zu versuchen.', ' De Bilda hia sent nich jeschekt; drekj opp Schekje, noch emol.'],
    ['One moment, still reading the picture', 'Un momento, todavía estoy leyendo la foto', 'Moment, das Bild wird noch gelesen', 'Een Uagenblekj, daut Bilt woat noch jeläse'],
    ['Take a picture of the receipt first', 'Primero toma una foto del recibo', 'Mach zuerst ein Foto vom Beleg', 'Nem eascht een Bilt von de Quittung'],
    ['Send receipt', 'Enviar recibo', 'Beleg senden', 'Quittung schekje'],
    ['✅ Sent {amt}. Thanks!', '✅ Se enviaron {amt}. ¡Gracias!', '✅ {amt} gesendet. Danke!', '✅ {amt} jeschekt. Dankscheen!'],
    ['📸 Add another receipt', '📸 Agregar otro recibo', '📸 Noch einen Beleg', '📸 Noch eene Quittung'],
    ["This link isn't working", 'Este enlace no funciona', 'Dieser Link funktioniert nicht', 'Dis Link jeit nich'],
    ['Ask the office to send you a new one.', 'Pide a la oficina que te mande uno nuevo.', 'Bitte das Büro um einen neuen.', 'Fruag daut Büro fa een nieet.'],
    ['Job #{n}', 'Trabajo #{n}', 'Auftrag #{n}', 'Oabeit #{n}'],
    ['Office:', 'Oficina:', 'Büro:', 'Büro:'],
    ['For', 'Para', 'Für', 'Fa'],
    ['Phase:', 'Fase:', 'Phase:', 'Phase:'],
    ['Customer:', 'Cliente:', 'Kunde:', 'Kunde:'],
    ['Job site:', 'Obra:', 'Baustelle:', 'Oabeitsplauts:'],
    ['Start:', 'Inicio:', 'Beginn:', 'Aunfang:'],
    ['Your part:', 'Tu parte:', 'Dein Teil:', 'Dien Deel:'],
    ['⚠ IMPORTANT', '⚠ IMPORTANTE', '⚠ WICHTIG', '⚠ WICHTICH'],
    ['Plans, PDFs & pictures ({n})', 'Planos, PDFs y fotos ({n})', 'Pläne, PDFs & Bilder ({n})', 'Plaun, PDFs & Bilda ({n})'],
    ['PDFs (open the link to view):', 'PDFs (abre el enlace para verlos):', 'PDFs (Link öffnen zum Ansehen):', 'PDFs (maak daut Link op):'],
    ['🧰 Parts to bring ({n})', '🧰 Piezas para llevar ({n})', '🧰 Mitbringen ({n})', '🧰 Metbringe ({n})'],
    ['Part', 'Pieza', 'Teil', 'Deel'],
    ['Qty', 'Cant.', 'Menge', 'Wieviel'],
    ['Item', 'Artículo', 'Artikel', 'Stekj'],
    ['Job material list', 'Lista de material del trabajo', 'Materialliste für den Auftrag', 'Material fa de Oabeit'],
    ['Material list', 'Lista de material', 'Materialliste', 'Material-Lieste'],
    ['Material estimate: {name}', 'Estimado de material: {name}', 'Materialschätzung: {name}', 'Material jeschätzt: {name}'],
    ['Notes: {name}', 'Notas: {name}', 'Notizen: {name}', 'Notize: {name}'],
    ['🔧 Equipment checks', '🔧 Revisión del equipo', '🔧 Maschinen prüfen', '🔧 Maschiene nohkjikje'],
    ['📷 Progress photos', '📷 Fotos del avance', '📷 Fortschrittsfotos', '📷 Bilda vom Fortschrett'],
    ['Show the office how the job is going. Snap a few photos and add a short note.', 'Muéstrale a la oficina cómo va el trabajo. Toma unas fotos y agrega una nota corta.', 'Zeig dem Büro, wie es vorangeht. Mach ein paar Fotos und schreib kurz was dazu.', 'Wies daut Büro, woo de Oabeit jeit. Nem een poa Bilda en schriew waut dabie.'],
    ['📷 Take a photo', '📷 Tomar una foto', '📷 Foto machen', '📷 Bilt nehme'],
    ['🖼 Choose photos', '🖼 Elegir fotos', '🖼 Fotos auswählen', '🖼 Bilda utsieekje'],
    ['🧾 Receipts for this job', '🧾 Recibos de este trabajo', '🧾 Belege für diesen Auftrag', '🧾 Quittungen fa dise Oabeit'],
    ['Bought parts or fuel for this job? Snap the receipt and it goes straight to the office.', '¿Compraste piezas o combustible para este trabajo? Toma foto del recibo y llega directo a la oficina.', 'Teile oder Sprit für diesen Auftrag gekauft? Fotografier den Beleg, er geht direkt ans Büro.', 'Deele oda Sprit fa dise Oabeit jekoft? Nem een Bilt von de Quittung, dee jeit gliek no daut Büro.'],
    ['📸 Add a receipt', '📸 Agregar un recibo', '📸 Beleg hinzufügen', '📸 Quittung dootune'],
    ['Sent by {biz} · Questions? Call the office.', 'Enviado por {biz} · ¿Preguntas? Llama a la oficina.', 'Gesendet von {biz} · Fragen? Ruf das Büro an.', 'Jeschekt von {biz} · Froage? Roop daut Büro aun.'],
    // receipt form (receipt-kit.js)
    ['📸 Retake picture', '📸 Tomar otra foto', '📸 Neues Foto', '📸 Nieet Bilt'],
    ['📸 Take picture of receipt', '📸 Tomar foto del recibo', '📸 Foto vom Beleg machen', '📸 Bilt von de Quittung'],
    ['Total paid', 'Total pagado', 'Bezahlt gesamt', 'Aules betoolt'],
    ['Date', 'Fecha', 'Datum', 'Datum'],
    ['Store', 'Tienda', 'Geschäft', 'Loade'],
    ['What for', 'Para qué', 'Wofür', 'Wofa'],
    ['Note', 'Nota', 'Notiz', 'Notiz'],
    ['Home Depot, supply house, gas station…', 'Home Depot, ferretería, gasolinera…', 'Baumarkt, Großhandel, Tankstelle…', 'Home Depot, Loade, Tankstall…'],
    ['Extra wire for the shop, fuel for the skid steer…', 'Cable extra para el taller, combustible para la minicargadora…', 'Extra Kabel für die Werkstatt, Sprit für den Lader…', 'Extra Drot fa de Schop, Sprit fa de Skid Steer…'],
    ['Materials', 'Materiales', 'Material', 'Material'],
    ['Fuel', 'Combustible', 'Sprit', 'Sprit'],
    ['Equipment rental', 'Renta de equipo', 'Maschinenmiete', 'Maschien jerent'],
    ['Tools', 'Herramientas', 'Werkzeug', 'Werkjtiej'],
    ['Permits / fees', 'Permisos / cuotas', 'Genehmigungen / Gebühren', 'Permit / Jebiare'],
    ['Other', 'Otro', 'Sonstiges', 'Aundret'],
    ['Choose a photo of the receipt', 'Elige una foto del recibo', 'Wähle ein Foto vom Beleg', 'Sieekj een Bilt von de Quittung ut'],
    ['Getting the picture ready…', 'Preparando la foto…', 'Bild wird vorbereitet…', 'Bilt woat kloa jemoakt…'],
    ['🤖 Claude is reading the receipt…', '🤖 Claude está leyendo el recibo…', '🤖 Claude liest den Beleg…', '🤖 Claude läst de Quittung…'],
    ['✓ Claude filled it in. Check the total, then save.', '✓ Claude lo llenó. Revisa el total y guarda.', '✓ Claude hat es ausgefüllt. Prüf die Summe, dann speichern.', '✓ Claude haft et utjefellt. Kjikj de Summ no, dan spoare.'],
    [' Type the total below.', ' Escribe el total abajo.', ' Gib die Summe unten ein.', ' Schriew de Summ unje en.'],
    ['Type the receipt total', 'Escribe el total del recibo', 'Gib die Summe vom Beleg ein', 'Schriew de Summ von de Quittung en'],
    // crew calendar (s.html)
    ['My schedule', 'Mi horario', 'Mein Plan', 'Mien Plaun'],
    ['Schedule not available', 'Horario no disponible', 'Plan nicht verfügbar', 'Plaun es nich doa'],
    ['This link is not valid.', 'Este enlace no es válido.', 'Dieser Link ist ungültig.', 'Dis Link jelt nich.'],
    ['TODAY', 'HOY', 'HEUTE', 'HIEDE'],
    ['TOMORROW', 'MAÑANA', 'MORGEN', 'MOJE'],
    ['📍 Map / directions', '📍 Mapa / cómo llegar', '📍 Karte / Route', '📍 Kort / Wajch'],
    ['Everyone · ', 'Todos · ', 'Alle · ', 'Aule · '],
    ['Nothing on the schedule.', 'Nada en el horario.', 'Nichts geplant.', 'Nuscht jeplaunt.'],
    ['Crew schedule', 'Horario de la cuadrilla', 'Mannschaftsplan', 'Crew-Plaun'],
    ['Updated {time}', 'Actualizado {time}', 'Aktualisiert {time}', 'Nieet {time}'],
    ['This page always shows the latest schedule. Pull down or reopen the link to refresh.', 'Esta página siempre muestra el horario más nuevo. Desliza hacia abajo o vuelve a abrir el enlace para actualizar.', 'Diese Seite zeigt immer den neuesten Plan. Nach unten ziehen oder den Link neu öffnen.', 'Dise Sied wiest emma dän nieeste Plaun. Trakj no unje oda maak daut Link nieet op.'],
    ['Could not load the schedule. Check your signal and try again.', 'No se pudo cargar el horario. Revisa tu señal e inténtalo de nuevo.', 'Plan konnte nicht geladen werden. Prüf den Empfang und versuch es nochmal.', 'De Plaun kunn nich loade. Kjikj dien Signal en versäakj et noch emol.'],
    ['Scheduled', 'Programado', 'Geplant', 'Jeplaunt'],
    ['On track', 'Va bien', 'Läuft', 'Jeit goot'],
    ['Tentative', 'Por confirmar', 'Vorläufig', 'Noch nich seeka'],
    ['Problem / urgent', 'Problema / urgente', 'Problem / dringend', 'Problem / dringend'],
    ['Off / holiday', 'Libre / feriado', 'Frei / Feiertag', 'Frie / Fiadach'],
    // My work (w.html, ShopFloorPOS)
    ['My work', 'Mi trabajo', 'Meine Arbeit', 'Miene Oabeit'],
    ['🏷 Build for stock · making {n}', '🏷 Para inventario · hacer {n}', '🏷 Fürs Lager · {n} Stück', '🏷 Fa daut Laja · {n} Stekj'],
    ['Whole order', 'Toda la orden', 'Ganzer Auftrag', 'De gaunze Oabeit'],
    ['⏳ The order is in {p} right now', '⏳ La orden está en {p} ahora', '⏳ Der Auftrag ist gerade in {p}', '⏳ De Oabeit es nu en {p}'],
    ['{h} logged by you', '{h} registradas por ti', '{h} von dir erfasst', '{h} von die opjeschräwe'],
    ['No time logged yet', 'Sin horas registradas', 'Noch keine Zeit erfasst', 'Noch kjeene Tiet opjeschräwe'],
    [' · ✅ Done', ' · ✅ Terminado', ' · ✅ Fertig', ' · ✅ Ferdich'],
    ['↩ Not done', '↩ No terminado', '↩ Nicht fertig', '↩ Nich ferdich'],
    ['⏹ Stop', '⏹ Parar', '⏹ Stopp', '⏹ Stopp'],
    ['▶ Start', '▶ Empezar', '▶ Start', '▶ Aunfange'],
    ['✓ Done', '✓ Terminado', '✓ Fertig', '✓ Ferdich'],
    ['Today {h}', 'Hoy {h}', 'Heute {h}', 'Hiede {h}'],
    ['This week {h}', 'Esta semana {h}', 'Diese Woche {h}', 'Dise Woch {h}'],
    ['⏱ On the clock:', '⏱ Trabajando en:', '⏱ Uhr läuft:', '⏱ De Klock jeit:'],
    ['What did you get done? (optional)', '¿Qué terminaste? (opcional)', 'Was hast du geschafft? (optional)', 'Waut hast du jedone? (wan du wellst)'],
    ['⏹ Stop clock', '⏹ Parar reloj', '⏹ Uhr stoppen', '⏹ Klock stoppe'],
    ['Up now ({n})', 'Ahora ({n})', 'Jetzt dran ({n})', 'Nu draun ({n})'],
    ['Nothing up right now.', 'Nada por ahora.', 'Gerade nichts dran.', 'Nu nuscht draun.'],
    ['Coming up ({n})', 'Lo que sigue ({n})', 'Als Nächstes ({n})', 'Kjemt noch ({n})'],
    ['Done lately', 'Terminados', 'Zuletzt fertig', 'Latzt ferdich'],
    ['▶ Clock started', '▶ Reloj iniciado', '▶ Uhr läuft', '▶ Klock jeit'],
    ['⏹ Logged {h}', '⏹ Se registraron {h}', '⏹ {h} erfasst', '⏹ {h} opjeschräwe'],
    ['⏹ Stopped (under a minute, nothing logged)', '⏹ Parado (menos de un minuto, no se registró nada)', '⏹ Gestoppt (unter einer Minute, nichts erfasst)', '⏹ Jestoppt (unja eene Minut, nuscht opjeschräwe)'],
    ["Mark your part done? Your clock stops if it's running on this job.", '¿Marcar tu parte como terminada? Tu reloj se para si está corriendo en este trabajo.', 'Deinen Teil als fertig markieren? Deine Uhr stoppt, wenn sie bei diesem Auftrag läuft.', 'Dien Deel aus ferdich markiere? Dien Klock stoppt, wan dee bie dise Oabeit jeit.'],
    ['✅ Marked done', '✅ Marcado como terminado', '✅ Als fertig markiert', '✅ Aus ferdich jemoakt'],
    ['↩ Back on your list', '↩ De vuelta en tu lista', '↩ Wieder auf deiner Liste', '↩ Wada opp diene Lieste'],
    ['This link is not complete. Ask the office to send it again.', 'Este enlace está incompleto. Pide a la oficina que lo mande de nuevo.', 'Dieser Link ist unvollständig. Bitte das Büro, ihn nochmal zu schicken.', 'Dis Link es nich gaunz. Fruag daut Büro, et noch emol to schekje.'],
    // voice page (v.html)
    ['Job board voice', 'Voz del tablero', 'Auftragstafel per Sprache', 'Oabeitsbrat met Stemm'],
    ['Tap and talk', 'Toca y habla', 'Tippen und sprechen', 'Drekj en räd'],
    ['Listening… tap when done', 'Escuchando… toca cuando termines', 'Ich höre zu… tippe, wenn du fertig bist', 'Ekj horch… drekj wan du ferdich best'],
    ['Say: “New job for Tom Miller, rebuild the back deck, about 4800” · “Move 1024 to framing” · “Read me 1024” · “Add a note to that job…”', 'Di: “Nuevo trabajo para Tom Miller, reconstruir la terraza de atrás, unos 4800” · “Mover 1024 a armado” · “Léeme 1024” · “Agrega una nota a ese trabajo…”', 'Sag: „Neuer Auftrag für Tom Miller, hintere Terrasse neu bauen, etwa 4800“ · „1024 nach Rohbau verschieben“ · „Lies mir 1024 vor“ · „Notiz zu diesem Auftrag…“', 'Saj: „Niee Oabeit fa Tom Miller, de Veranda hinjaun nieet boue, ohngefea 4800“ · „1024 no Framing“ · „Les mie 1024 väa“ · „Notiz to dise Oabeit…“'],
    ['This browser can’t listen. Use Chrome, or type below (the keyboard’s 🎙 key works too).', 'Este navegador no puede escuchar. Usa Chrome, o escribe abajo (la tecla 🎙 del teclado también sirve).', 'Dieser Browser kann nicht zuhören. Nimm Chrome oder tippe unten (die 🎙-Taste der Tastatur geht auch).', 'Dis Browser kaun nich horche. Brukj Chrome, oda schriew unje (de 🎙 opp de Tastatua jeit uk).'],
    ['I heard', 'Escuché', 'Ich habe gehört', 'Ekj hab jeheat'],
    ['Or type it here', 'O escríbelo aquí', 'Oder hier eintippen', 'Oda schriew et hia'],
    ['Send', 'Enviar', 'Senden', 'Schekje'],
    ['Moved by you, waiting for your OK ({n})', 'Movidos por ti, esperando tu OK ({n})', 'Von dir verschoben, wartet auf dein OK ({n})', 'Von die jeschowe, wacht opp dien OK ({n})'],
    ["✔ That's right", '✔ Está bien', '✔ Stimmt so', '✔ Daut stemmt'],
    ['↩ Send back', '↩ Regresar', '↩ Zurückschicken', '↩ Trigj schekje'],
    ['Nothing waiting. Jobs you move by voice show up here so you can confirm them once you’ve stopped.', 'Nada pendiente. Los trabajos que muevas por voz aparecen aquí para que los confirmes cuando te detengas.', 'Nichts offen. Aufträge, die du per Sprache verschiebst, erscheinen hier, damit du sie bestätigen kannst, wenn du stehst.', 'Nuscht oppe. Oabeit, waut du met de Stemm schufst, wiest sikj hia, dan kaunst du et bestätje wan du stajst.'],
    ['Called in by you this week', 'Llamados por ti esta semana', 'Diese Woche von dir gemeldet', 'Dise Woch von die aunjemeldt'],
    ['No customer yet', 'Sin cliente todavía', 'Noch kein Kunde', 'Noch kjeen Kunde'],
    ['new customer', 'cliente nuevo', 'neuer Kunde', 'nieea Kunde'],
    ['waiting for the office to check', 'esperando que la oficina lo revise', 'wartet auf das Büro', 'wacht opp daut Büro'],
    ['✔ on the board', '✔ en el tablero', '✔ auf der Tafel', '✔ oppem Brat'],
    ['Tips', 'Consejos', 'Tipps', 'Tips'],
    ['Say the <b>job number</b> to move a job: “move ten twenty four to framing” or “move 1024 next”.', 'Di el <b>número de trabajo</b> para moverlo: “mover diez veinticuatro a armado” o “mover 1024 al siguiente”.', 'Sag die <b>Auftragsnummer</b>, um einen Auftrag zu verschieben: „1024 nach Rohbau“ oder „1024 weiter“.', 'Saj de <b>Oabeit-Numma</b> toom schuwe: „1024 no Framing“ oda „1024 wieda“.'],
    ['<b>Get back into a ticket:</b> “read me 1024”, “add a note to 1024, he wants cedar”. <b>“That job”</b> means the last one you talked about.', '<b>Volver a un trabajo:</b> “léeme 1024”, “agrega una nota a 1024, quiere cedro”. <b>“Ese trabajo”</b> es el último del que hablaste.', '<b>Zurück in einen Auftrag:</b> „Lies mir 1024 vor“, „Notiz zu 1024, er will Zeder“. <b>„Dieser Auftrag“</b> ist der letzte, von dem du gesprochen hast.', '<b>Trigj enne Oabeit:</b> „Les mie 1024 väa“, „Notiz to 1024, hee wel Zeda“. <b>„Dise Oabeit“</b> es de latste, von dee du jeräd hast.'],
    ['While a job is still in Called in you can fix it: “price on 1024 is 5200”, “phone for that job is 555 0101”, “address for 1024 is …”.', 'Mientras un trabajo siga en Llamados puedes corregirlo: “el precio de 1024 es 5200”, “el teléfono de ese trabajo es 555 0101”, “la dirección de 1024 es …”.', 'Solange ein Auftrag noch in „Gemeldet“ ist, kannst du ihn ändern: „Preis für 1024 ist 5200“, „Telefon für diesen Auftrag ist 555 0101“, „Adresse für 1024 ist …“.', 'Soo lang ne Oabeit noch en „Aunjemeldt“ es, kaunst du se endre: „Pries fa 1024 es 5200“, „Telefon fa dise Oabeit es 555 0101“, „Adress fa 1024 es …“.'],
    ['Moving back and closing jobs are done on the board, not by voice.', 'Regresar y cerrar trabajos se hace en el tablero, no por voz.', 'Zurückschieben und Abschließen geht nur auf der Tafel, nicht per Sprache.', 'Trigj schuwe en aufschlute jeit bloos oppem Brat, nich met de Stemm.'],
    ['✨ Claude is on: say it any way you like.', '✨ Claude está activado: dilo como quieras.', '✨ Claude ist an: sag es, wie du willst.', '✨ Claude es aun: saj et soo aus du wellst.'],
    ['Start new jobs with “New job for…”, then the customer, then what it is.', 'Empieza los trabajos nuevos con “Nuevo trabajo para…”, luego el cliente y lo que es.', 'Neue Aufträge mit „Neuer Auftrag für…“ anfangen, dann der Kunde, dann was es ist.', 'Niee Oabeit aunfange met „Niee Oabeit fa…“, dan de Kunde, dan waut et es.'],
    ['Don’t look at the phone while driving. On iPhone, ask the office to set up “Hey Siri, job board”.', 'No mires el teléfono mientras manejas. En iPhone, pide a la oficina que configure “Oye Siri, tablero”.', 'Beim Fahren nicht aufs Handy schauen. Am iPhone das Büro bitten, „Hey Siri, Auftragstafel“ einzurichten.', 'Kjikj nich oppem Telefon wan du feascht. Oppem iPhone fruag daut Büro, „Hey Siri, Oabeitsbrat“ opptostalle.'],
    ['Working on it…', 'Trabajando en eso…', 'Bin dran…', 'Ekj sie draun…'],
    ['🔁 Say it again', '🔁 Repetir', '🔁 Nochmal sagen', '🔁 Noch emol saje'],
    ['🔊 Read back: on', '🔊 Leer en voz alta: sí', '🔊 Vorlesen: an', '🔊 Väaläse: aun'],
    ['🔇 Read back: off', '🔇 Leer en voz alta: no', '🔇 Vorlesen: aus', '🔇 Väaläse: ut'],
    ['🔇 This browser can’t talk', '🔇 Este navegador no puede hablar', '🔇 Dieser Browser kann nicht sprechen', '🔇 Dis Browser kaun nich räde'],
    ['Read back is on.', 'Leer en voz alta está activado.', 'Vorlesen ist an.', 'Väaläse es aun.'],
    ['The microphone is blocked. Allow it in the browser’s site settings.', 'El micrófono está bloqueado. Permítelo en la configuración del sitio del navegador.', 'Das Mikrofon ist blockiert. Erlaube es in den Website-Einstellungen des Browsers.', 'Daut Mikrofon es jespaat. Loat et too en de Browser-Enstalunge.'],
    ['I didn’t hear anything. Tap and try again.', 'No escuché nada. Toca e inténtalo de nuevo.', 'Ich habe nichts gehört. Tippe und versuch es nochmal.', 'Ekj hab nuscht jeheat. Drekj en versäakj et noch emol.'],
    ['Couldn’t listen: {e}', 'No se pudo escuchar: {e}', 'Zuhören ging nicht: {e}', 'Horche jinkj nich: {e}'],
    ['✔ Confirmed.', '✔ Confirmado.', '✔ Bestätigt.', '✔ Bestätjt.'],
    ['↩ Sent back.', '↩ Regresado.', '↩ Zurückgeschickt.', '↩ Trigj jeschekt.'],
    ['Confirmed. Job {n} stays in {p}.', 'Confirmado. El trabajo {n} se queda en {p}.', 'Bestätigt. Auftrag {n} bleibt in {p}.', 'Bestätjt. Oabeit {n} bliwt en {p}.'],
    ['Sent back. Job {n} is back in {p}.', 'Regresado. El trabajo {n} está otra vez en {p}.', 'Zurückgeschickt. Auftrag {n} ist wieder in {p}.', 'Trigj jeschekt. Oabeit {n} es wada en {p}.'],
    ['I heard: {t}.', 'Escuché: {t}.', 'Ich habe gehört: {t}.', 'Ekj hab jeheat: {t}.'],
    ['This link isn’t complete. Ask the office to send it again.', 'Este enlace está incompleto. Pide a la oficina que lo mande de nuevo.', 'Dieser Link ist unvollständig. Bitte das Büro, ihn nochmal zu schicken.', 'Dis Link es nich gaunz. Fruag daut Büro, et noch emol to schekje.'],
    ['Without the ✨ Claude add-on, answers come back in English. Use the simple commands in the tips.', 'Sin el complemento ✨ Claude, las respuestas llegan en inglés. Usa los comandos sencillos de los consejos.', 'Ohne das ✨ Claude-Add-on kommen die Antworten auf Englisch. Nimm die einfachen Befehle aus den Tipps.', 'Oohne daut ✨ Claude Add-on kjeme de Auntwoate opp Enjlisch. Brukj de eenfache Befehle ut de Tips.'],
    ['Loading…', 'Cargando…', 'Lädt…', 'Lot…'],
  ];
  const IDX = { es: 1, de: 2, pdt: 3 };
  const D = new Map(W.map((r) => [r[0], r]));
  let lang = 'en';
  try {
    const saved = localStorage.getItem('crew_lang');
    if (saved && LANGS[saved]) lang = saved;
    else { const n = (navigator.language || '').toLowerCase(); if (n.startsWith('es')) lang = 'es'; else if (n.startsWith('de')) lang = 'de'; }
  } catch (e) { /* private mode: English */ }
  function t(s, v) {
    let x = s;
    if (lang !== 'en') { const r = D.get(s); if (r && r[IDX[lang]]) x = r[IDX[lang]]; }
    if (v) x = x.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
    return x;
  }
  // 🌐 One button, like the restaurant menu: it shows the language you can switch to ("🌐 English" while the page is in
  // Spanish, "🌐 Español" while it's in English). Tap = switch. The little ▾ picks the other language (Deutsch, Plautdietsch).
  // Put I18N.picker() in the page, then call I18N.wire(onChange) once it's on the page.
  let other = 'es';
  try { const o = localStorage.getItem('crew_lang2'); if (o && LANGS[o] && o !== 'en') other = o; } catch (e) { /* ignore */ }
  if (lang !== 'en') other = lang;
  function picker() {
    const next = lang === 'en' ? other : 'en';
    return `<span class="i18n-pill"><button type="button" id="langPick" class="i18n-btn" lang="${next === 'pdt' ? 'nds' : next}">🌐 ${LANGS[next]}</button><button type="button" id="langMore" class="i18n-more" title="${t('Other languages')}" aria-label="${t('Other languages')}">▾</button></span>`;
  }
  function setLang(l, onChange) {
    lang = l; if (l !== 'en') other = l;
    try { localStorage.setItem('crew_lang', lang); localStorage.setItem('crew_lang2', other); } catch (e) { /* ignore */ }
    document.documentElement.lang = lang === 'pdt' ? 'nds' : lang;
    if (onChange) onChange(lang); else location.reload();
  }
  function wire(onChange) {
    const b = document.getElementById('langPick'); if (!b) return;
    b.onclick = () => setLang(lang === 'en' ? other : 'en', onChange);
    const m = document.getElementById('langMore');
    if (m) m.onclick = (e) => {
      e.stopPropagation();
      let menu = document.getElementById('langMenu');
      if (menu) { menu.remove(); return; }
      menu = document.createElement('div'); menu.id = 'langMenu'; menu.className = 'i18n-menu';
      menu.innerHTML = Object.entries(LANGS).map(([k, n]) => `<button type="button" data-l="${k}" class="${k === lang ? 'on' : ''}">${k === lang ? '✓ ' : ''}${n}</button>`).join('');
      m.parentNode.appendChild(menu);
      menu.onclick = (ev) => { const x = ev.target.closest('[data-l]'); if (!x) return; menu.remove(); if (x.dataset.l !== lang) setLang(x.dataset.l, onChange); };
      setTimeout(() => document.addEventListener('click', function off() { const mm = document.getElementById('langMenu'); if (mm) mm.remove(); document.removeEventListener('click', off); }), 0);
    };
  }

  // Whole-page translation of what the office typed (job names, notes…), like the menu translates its items.
  // Mark each piece with data-tx="<the text as typed>". Needs the ✨ Claude add-on (url answers { on: true }).
  // Translations are kept in this phone too, so redraws and reloads don't ask again.
  const memo = new Map(); let showOrig = false;
  try { const m = JSON.parse(sessionStorage.getItem('tx_memo') || '[]'); m.forEach(([k, v]) => memo.set(k, v)); } catch (e) { /* ignore */ }
  const saveMemo = () => { try { sessionStorage.setItem('tx_memo', JSON.stringify([...memo].slice(-400))); } catch (e) { /* full */ } };
  const onCache = {};
  async function translatePage(root, url, opt) {
    opt = opt || {};
    root = root || document.body;
    root.querySelectorAll('.tx-bar').forEach((x) => x.remove());
    const els = [...root.querySelectorAll('[data-tx]')];
    const put = (el, txt) => { el.textContent = txt; };
    if (lang === 'en' || !els.length) { els.forEach((el) => { if (el.textContent !== el.dataset.tx) put(el, el.dataset.tx); }); return; }
    if (onCache[url] === undefined) { try { onCache[url] = !!(await (await fetch(url)).json()).on; } catch (e) { onCache[url] = false; } }
    if (!onCache[url]) return; // no Claude: job text stays as typed
    const need = [...new Set(els.map((el) => el.dataset.tx).filter((x) => x && !memo.has(lang + '|' + x)))];
    if (need.length) {
      els.forEach((el) => { if (!memo.has(lang + '|' + el.dataset.tx)) el.classList.add('tx-wait'); });
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ texts: need, to: lang }) });
        const j = await r.json();
        (j.texts || []).forEach((x, i) => memo.set(lang + '|' + need[i], x || need[i]));
        saveMemo();
      } catch (e) { /* keep as typed */ }
    }
    const fresh = [...root.querySelectorAll('[data-tx]')]; // the page may have redrawn while waiting
    fresh.forEach((el) => { el.classList.remove('tx-wait'); const want = showOrig ? el.dataset.tx : (memo.get(lang + '|' + el.dataset.tx) || el.dataset.tx); if (el.textContent !== want) put(el, want); });
    if (!fresh.length || opt.bar === false) return;
    const bar = document.createElement('button'); bar.type = 'button'; bar.className = 'tx-bar';
    bar.textContent = showOrig ? t('Showing what the office typed · Translate') : t('✨ Translated by Claude · Show original');
    bar.onclick = () => { showOrig = !showOrig; translatePage(root, url); };
    root.appendChild(bar);
  }
  const css = document.createElement('style');
  css.textContent = `.i18n-pill{position:relative;display:inline-flex;align-items:stretch;border:1px solid rgba(128,128,128,.45);border-radius:999px;overflow:visible;vertical-align:middle;background:rgba(128,128,128,.08)}
  .i18n-btn{background:none;border:0;color:inherit;font:inherit;font-size:15px;font-weight:700;padding:7px 8px 7px 14px;cursor:pointer;white-space:nowrap}
  .i18n-more{background:none;border:0;border-left:1px solid rgba(128,128,128,.35);color:inherit;font-size:12px;padding:0 11px 0 9px;cursor:pointer}
  .i18n-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:50;background:#fff;color:#1d1d1b;border:1px solid #ccc;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.18);overflow:hidden;min-width:150px}
  .i18n-menu button{display:block;width:100%;text-align:left;background:none;border:0;padding:11px 14px;font-size:15px;color:inherit;cursor:pointer}.i18n-menu button.on{font-weight:700}.i18n-menu button+button{border-top:1px solid #eee}
  .tx-wait{opacity:.45}.tx-bar{display:block;margin:14px auto 4px;background:none;border:0;color:#1f6feb;font-size:13px;font-weight:700;cursor:pointer}
  .tr-btn{background:none;border:0;padding:0 0 0 6px;color:#1f6feb;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}.tr-note{display:block;font-size:12px;color:#b3261e;margin-top:3px}@media print{.tr-btn,.i18n-pill,.tx-bar{display:none}}`;
  document.head.appendChild(css);
  document.documentElement.lang = lang === 'pdt' ? 'nds' : lang;
  window.I18N = { t, picker, wire, translatePage, get lang() { return lang; }, get speech() { return SPEECH[lang]; }, get locale() { return LOCALE[lang]; }, LANGS };
}());
