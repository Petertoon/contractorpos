// v1.34.2 / ShopFloorPOS v0.8.2 — the job board in Spanish, German or Plautdietsch (same file in both programs).
// Load after /i18n.js. With a language other than English picked (🌐 button in the header), every word of the board
// that is in the list below is swapped on screen — header, cards, ticket, every dialog, pop-up and message —
// and job text (job names, descriptions, phase names, notes) is translated by Claude (✨ add-on) through /api/translate.
// Nothing is changed in the database. Customers' names and what people type are never touched.
// To fix a word: find its English line below and change the other three. {a}, {b}… stand for numbers or names.
(function () {
  const RAW = String.raw`
# ---------- header ----------
Job Board | Tablero de trabajos | Auftragstafel | Oabeitsbrat
Job board | Tablero de trabajos | Auftragstafel | Oabeitsbrat
Shop Floor | Taller | Werkstatt | Werkstä
+ New job | + Trabajo nuevo | + Neuer Auftrag | + Niee Oabeit
+ New order | + Orden nueva | + Neuer Auftrag | + Niee Oabeit
🏗 Bid Builder | 🏗 Armar cotización | 🏗 Angebot erstellen | 🏗 Aunjebot moake
📅 Crew Calendar | 📅 Calendario de cuadrillas | 📅 Mannschaftskalender | 📅 Crew-Kalenda
🚜 Equipment | 🚜 Equipo | 🚜 Maschinen | 🚜 Maschiene
🧾 Receipt | 🧾 Recibo | 🧾 Beleg | 🧾 Quittung
🎤 Talk | 🎤 Hablar | 🎤 Sprechen | 🎤 Räde
🎤 Voice links | 🎤 Enlaces de voz | 🎤 Sprach-Links | 🎤 Stemm-Links
👷 Team | 👷 Equipo de trabajo | 👷 Team | 👷 Mannschaft
📦 Purchasing | 📦 Compras | 📦 Einkauf | 📦 Enkoop
Search job #, name, customer… | Buscar # de trabajo, nombre, cliente… | Auftrag #, Name, Kunde suchen… | Oabeit #, Nome, Kunde sieekje…
Search order #, name, customer… | Buscar # de orden, nombre, cliente… | Auftrag #, Name, Kunde suchen… | Oabeit #, Nome, Kunde sieekje…
All jobs | Todos los trabajos | Alle Aufträge | Aule Oabeit
All orders | Todas las órdenes | Alle Aufträge | Aule Oabeit
High priority | Prioridad alta | Hohe Priorität | Wichtich
Balance owed | Saldo pendiente | Offener Betrag | Noch to betoale
Older closed jobs | Trabajos cerrados anteriores | Ältere abgeschlossene Aufträge | Ellre aufjeschlotne Oabeit
Older closed orders | Órdenes cerradas anteriores | Ältere abgeschlossene Aufträge | Ellre aufjeschlotne Oabeit
⚙ Workflow setup | ⚙ Configurar el flujo | ⚙ Ablauf einrichten | ⚙ Oabeitsgang opstalle
Workflow setup | Configurar el flujo | Ablauf einrichten | Oabeitsgang opstalle
Checkout | Cobrar | Kasse | Kaus
Manage | Administrar | Verwalten | Vewolte
Log out | Cerrar sesión | Abmelden | Aufmelde
Talk to the board: new job, move, read me, add a note… (or press the space bar) | Habla con el tablero: trabajo nuevo, mover, léeme, agregar nota… (o presiona la barra espaciadora) | Mit der Tafel sprechen: neuer Auftrag, verschieben, vorlesen, Notiz… (oder Leertaste) | Met dem Brat räde: niee Oabeit, schuwe, väaläse, Notiz… (oda Leertast)
Talk to the board (or press the space bar) | Habla con el tablero (o presiona la barra espaciadora) | Mit der Tafel sprechen (oder Leertaste) | Met dem Brat räde (oda Leertast)
Voice links for phones and Siri | Enlaces de voz para teléfonos y Siri | Sprach-Links für Handys und Siri | Stemm-Links fa Telefons en Siri
Snap a receipt with your phone | Toma foto de un recibo con tu teléfono | Beleg mit dem Handy fotografieren | Quittung met dem Telefon nehme
{a} Total | {a} en total | {a} gesamt | {a} aules
{a} Called in | {a} llamados | {a} gemeldet | {a} aunjemeldt
# ---------- board / columns / cards ----------
📥 CALLED IN | 📥 LLAMADOS | 📥 GEMELDET | 📥 AUNJEMELDT
📥 Called in | 📥 Llamados | 📥 Gemeldet | 📥 Aunjemeldt
Called in | Llamados | Gemeldet | Aunjemeldt
🎤 Called in | 🎤 Llamado | 🎤 Gemeldet | 🎤 Aunjemeldt
🎤 Called in by {a} | 🎤 Llamado por {a} | 🎤 Gemeldet von {a} | 🎤 Aunjemeldt von {a}
📥 Called in by voice | 📥 Llamado por voz | 📥 Per Sprache gemeldet | 📥 Met de Stemm aunjemeldt
{a} Job • by voice, waiting to be checked | {a} trabajo • por voz, esperando revisión | {a} Auftrag • per Sprache, wartet auf Prüfung | {a} Oabeit • met de Stemm, wacht opp Nohkjikje
{a} Jobs • by voice, waiting to be checked | {a} trabajos • por voz, esperando revisión | {a} Aufträge • per Sprache, warten auf Prüfung | {a} Oabeite • met de Stemm, wachte opp Nohkjikje
{a} Job • {b} Button | {a} trabajo • {b} botón | {a} Auftrag • {b} Knopf | {a} Oabeit • {b} Knoop
{a} Job • {b} Buttons | {a} trabajo • {b} botones | {a} Auftrag • {b} Knöpfe | {a} Oabeit • {b} Knäap
{a} Jobs • {b} Button | {a} trabajos • {b} botón | {a} Aufträge • {b} Knopf | {a} Oabeite • {b} Knoop
{a} Jobs • {b} Buttons | {a} trabajos • {b} botones | {a} Aufträge • {b} Knöpfe | {a} Oabeite • {b} Knäap
{a} Order • {b} Button | {a} orden • {b} botón | {a} Auftrag • {b} Knopf | {a} Oabeit • {b} Knoop
{a} Order • {b} Buttons | {a} orden • {b} botones | {a} Auftrag • {b} Knöpfe | {a} Oabeit • {b} Knäap
{a} Orders • {b} Button | {a} órdenes • {b} botón | {a} Aufträge • {b} Knopf | {a} Oabeite • {b} Knoop
{a} Orders • {b} Buttons | {a} órdenes • {b} botones | {a} Aufträge • {b} Knöpfe | {a} Oabeite • {b} Knäap
Jobs called in by voice show up here first. | Los trabajos llamados por voz aparecen aquí primero. | Per Sprache gemeldete Aufträge erscheinen zuerst hier. | Oabeit, waut met de Stemm aunjemeldt es, wiest sikj eascht hia.
No jobs | Sin trabajos | Keine Aufträge | Kjeene Oabeit
No orders | Sin órdenes | Keine Aufträge | Kjeene Oabeit
Column settings | Ajustes de la columna | Spalten-Einstellungen | Spolt-Enstalunge
Move to {a} | Mover a {a} | Nach {a} verschieben | No {a} schuwe
⚑ High | ⚑ Alta | ⚑ Hoch | ⚑ Wichtich
📅 Start: {a} | 📅 Inicio: {a} | 📅 Beginn: {a} | 📅 Aunfang: {a}
📎 {a} file | 📎 {a} archivo | 📎 {a} Datei | 📎 {a} Datei
📎 {a} files | 📎 {a} archivos | 📎 {a} Dateien | 📎 {a} Dateie
In {a} since {b} | En {a} desde {b} | In {a} seit {b} | En {a} siet {b}
↩ Moved back: {a} | ↩ Regresado: {a} | ↩ Zurückgeschoben: {a} | ↩ Trigj jeschowe: {a}
Moved back {a} | Regresado {a} | Zurückgeschoben {a} | Trigj jeschowe {a}
🎤 Moved by voice from {a} | 🎤 Movido por voz desde {a} | 🎤 Per Sprache verschoben von {a} | 🎤 Met de Stemm jeschowe von {a}
✔ Confirm | ✔ Confirmar | ✔ Bestätigen | ✔ Bestätje
↩ Send back | ↩ Regresar | ↩ Zurückschicken | ↩ Trigj schekje
Confirm the move | Confirmar el movimiento | Verschieben bestätigen | Daut Schuwe bestätje
Send it back to {a} | Regresarlo a {a} | Zurück nach {a} | Trigj no {a}
new customer | cliente nuevo | neuer Kunde | nieea Kunde
· new customer | · cliente nuevo | · neuer Kunde | · nieea Kunde
Owe | Debe | Offen | Schuldich
Paid | Pagado | Bezahlt | Betoolt
Paid in full | Pagado completo | Voll bezahlt | Gaunz betoolt
Balance: | Saldo: | Rest: | Rest:
# ---------- ticket ----------
← Board | ← Tablero | ← Tafel | ← Brat
Job ticket | Hoja del trabajo | Auftragszettel | Oabeit-Zeddel
Job details | Detalles del trabajo | Auftragsdetails | Oabeit-Einzelheite
✎ Edit details | ✎ Editar detalles | ✎ Details bearbeiten | ✎ Einzelheite endre
Edit details | Editar detalles | Details bearbeiten | Einzelheite endre
Move to next › | Mover al siguiente › | Weiter › | Wieda ›
‹ Move back | ‹ Regresar | ‹ Zurück | ‹ Trigj
‹ Back | ‹ Atrás | ‹ Zurück | ‹ Trigj
⏩ Move to… | ⏩ Mover a… | ⏩ Verschieben nach… | ⏩ Schuwe no…
Move back | Regresar | Zurück | Trigj
Move job back | Regresar el trabajo | Auftrag zurückschieben | Oabeit trigj schuwe
Move | Mover | Verschieben | Schuwe
Close job ✓ | Cerrar trabajo ✓ | Auftrag abschließen ✓ | Oabeit aufschlute ✓
Close order ✓ | Cerrar orden ✓ | Auftrag abschließen ✓ | Oabeit aufschlute ✓
Job closed | Trabajo cerrado | Auftrag abgeschlossen | Oabeit aufjeschlote
Closed: | Cerrado: | Abgeschlossen: | Aufjeschlote:
🔒 This job is closed. Move it back a column to make changes. | 🔒 Este trabajo está cerrado. Regrésalo una columna para hacer cambios. | 🔒 Dieser Auftrag ist abgeschlossen. Eine Spalte zurückschieben, um etwas zu ändern. | 🔒 Dise Oabeit es aufjeschlote. Schuw se eene Spolt trigj, om waut to endre.
Customer | Cliente | Kunde | Kunde
Customer: | Cliente: | Kunde: | Kunde:
Job site | Obra | Baustelle | Oabeitsplauts
Job site: | Obra: | Baustelle: | Oabeitsplauts:
Job site address | Dirección de la obra | Adresse der Baustelle | Adress vom Oabeitsplauts
Phone | Teléfono | Telefon | Telefon
Description | Descripción | Beschreibung | Beschriewinj
Priority | Prioridad | Priorität | Wie wichtich
Normal | Normal | Normal | Normol
High | Alta | Hoch | Wichtich
Start date | Fecha de inicio | Startdatum | Aunfangsdatum
Start in | Empezar en | Beginnen in | Aunfange en
Job name | Nombre del trabajo | Auftragsname | Oabeit-Nome
Order name | Nombre de la orden | Auftragsname | Oabeit-Nome
Job # | Trabajo # | Auftrag # | Oabeit #
Job | Trabajo | Auftrag | Oabeit
Order: | Orden: | Auftrag: | Oabeit:
Quoted price | Precio cotizado | Angebotspreis | Aunjebodna Pries
Quoted price now: | Precio cotizado ahora: | Angebotspreis jetzt: | Aunjebodna Pries nu:
Job price before tax | Precio del trabajo antes de impuestos | Auftragspreis ohne Steuer | Oabeitspries oohne Stia
Tax exempt (no sales tax on this job) | Exento de impuestos (sin impuesto en este trabajo) | Steuerfrei (keine Umsatzsteuer auf diesen Auftrag) | Stiafrie (kjeene Stia opp dise Oabeit)
History | Historial | Verlauf | Jeschicht
Progress | Avance | Fortschritt | Fortschrett
Progress: | Avance: | Fortschritt: | Fortschrett:
Phase | Fase | Phase | Phase
(current phase) | (fase actual) | (aktuelle Phase) | (de jetzje Phase)
Put this job in any phase | Poner este trabajo en cualquier fase | Auftrag in eine beliebige Phase setzen | Oabeit en irjent eene Phase setle
Rush job? Pick a later phase to skip ahead. | ¿Trabajo urgente? Elige una fase posterior para adelantarlo. | Eilauftrag? Eine spätere Phase wählen, um zu überspringen. | Ielije Oabeit? Sieekj eene latre Phase ut toom äwaspringe.
Why does it skip ahead? (required) | ¿Por qué se adelanta? (obligatorio) | Warum wird übersprungen? (Pflicht) | Wuarom woat äwasprunge? (mott)
Why is this job moving back? (required) | ¿Por qué regresa este trabajo? (obligatorio) | Warum geht der Auftrag zurück? (Pflicht) | Wuarom jeit de Oabeit trigj? (mott)
Reason | Motivo | Grund | Grunt
Only an owner or manager can move a job back | Solo un dueño o gerente puede regresar un trabajo | Nur Inhaber oder Manager können einen Auftrag zurückschieben | Bloos de Besetta oda Manager kaun ne Oabeit trigj schuwe
here now | aquí ahora | jetzt hier | nu hia
↩ back | ↩ atrás | ↩ zurück | ↩ trigj
next | siguiente | weiter | wieda
⏩ skips {a} | ⏩ salta {a} | ⏩ überspringt {a} | ⏩ springt äwa {a}
Moved | Movido | Verschoben | Jeschowe
Moved back | Regresado | Zurückgeschoben | Trigj jeschowe
Moved to the next column | Movido a la siguiente columna | In die nächste Spalte verschoben | No de näakjste Spolt jeschowe
✔ Put on the board | ✔ Poner en el tablero | ✔ Auf die Tafel | ✔ Opp daut Brat
✔ Confirm move | ✔ Confirmar movimiento | ✔ Verschieben bestätigen | ✔ Schuwe bestätje
⧉ Duplicate | ⧉ Duplicar | ⧉ Kopieren | ⧉ Kopiere
Delete | Eliminar | Löschen | Wajchmoake
Job deleted | Trabajo eliminado | Auftrag gelöscht | Oabeit wajchjemoakt
This job was deleted | Este trabajo fue eliminado | Dieser Auftrag wurde gelöscht | Dise Oabeit es wajchjemoakt
🖨 Print | 🖨 Imprimir | 🖨 Drucken | 🖨 Drucke
Print | Imprimir | Drucken | Drucke
Print detailed | Imprimir detallado | Detailliert drucken | Jenau drucke
🖨 Print statement | 🖨 Imprimir estado de cuenta | 🖨 Kontoauszug drucken | 🖨 Rakjnunk drucke
🖨 Customer copy: quoted price only | 🖨 Copia del cliente: solo precio cotizado | 🖨 Kundenkopie: nur Angebotspreis | 🖨 Kunde-Kopie: bloos de Pries
🔒 Detailed breakdown | 🔒 Desglose detallado | 🔒 Genaue Aufstellung | 🔒 Jenaue Opstalunk
🔒 Detailed: each trade's price | 🔒 Detallado: precio de cada oficio | 🔒 Genau: Preis je Gewerk | 🔒 Jenau: Pries fa jieda Händwoakj
📤 Send | 📤 Enviar | 📤 Senden | 📤 Schekje
Send / Print | Enviar / Imprimir | Senden / Drucken | Schekje / Drucke
Send | Enviar | Senden | Schekje
Send email | Enviar correo | E-Mail senden | E-Mail schekje
✉️ Email | ✉️ Correo | ✉️ E-Mail | ✉️ E-Mail
💬 Text | 💬 Mensaje | 💬 SMS | 💬 Text
🟢 WhatsApp | 🟢 WhatsApp | 🟢 WhatsApp | 🟢 WhatsApp
Open WhatsApp | Abrir WhatsApp | WhatsApp öffnen | WhatsApp opmoake
Open Messages | Abrir Mensajes | Nachrichten öffnen | Nachrechte opmoake
Message | Mensaje | Nachricht | Nachrecht
Customer's email | Correo del cliente | E-Mail des Kunden | E-Mail vom Kunde
Customer's cell number | Celular del cliente | Handynummer des Kunden | Telefon-Numma vom Kunde
Customer's WhatsApp number | WhatsApp del cliente | WhatsApp-Nummer des Kunden | WhatsApp-Numma vom Kunde
Thank you for your business. | Gracias por su preferencia. | Danke für Ihren Auftrag. | Dankscheen fa dien Oabeit.
# ---------- money ----------
Total | Total | Gesamt | Aules
Total: | Total: | Gesamt: | Aules:
Subtotal | Subtotal | Zwischensumme | Tweschesumm
Sales tax | Impuesto | Umsatzsteuer | Stia
Taxable | Gravable | Steuerpflichtig | Stiapflichtich
Job total | Total del trabajo | Auftragssumme | Oabeit aules
Order total | Total de la orden | Auftragssumme | Oabeit aules
order total | total de la orden | Auftragssumme | Oabeit aules
Final total | Total final | Endsumme | Enjsumm
Balance due | Saldo a pagar | Fälliger Betrag | Noch to betoale
Paid so far | Pagado hasta ahora | Bisher bezahlt | Bat nu betoolt
Paid now | Pagado ahora | Jetzt bezahlt | Nu betoolt
Paid: | Pagado: | Bezahlt: | Betoolt:
Payments | Pagos | Zahlungen | Betoolunge
No payments yet | Sin pagos todavía | Noch keine Zahlungen | Noch kjeene Betoolunge
No payments yet. | Sin pagos todavía. | Noch keine Zahlungen. | Noch kjeene Betoolunge.
No price or payments. | Sin precio ni pagos. | Kein Preis, keine Zahlungen. | Kjeen Pries, kjeene Betoolunge.
+ Record payment | + Registrar pago | + Zahlung erfassen | + Betoolunk opschriewe
Record payment | Registrar pago | Zahlung erfassen | Betoolunk opschriewe
Save payment | Guardar pago | Zahlung speichern | Betoolunk spoare
Payment recorded | Pago registrado | Zahlung erfasst | Betoolunk opjeschräwe
Payment voided | Pago anulado | Zahlung storniert | Betoolunk jestriche
Write why this payment is being voided | Escribe por qué se anula este pago | Schreib, warum die Zahlung storniert wird | Schriew, wuarom de Betoolunk jestriche woat
void | anular | stornieren | striche
Take payment | Cobrar | Zahlung annehmen | Jelt nehme
Take final payment | Cobrar pago final | Schlusszahlung annehmen | Latzt Jelt nehme
Full balance | Saldo completo | Ganzer Betrag | De gaunze Rest
Half | Mitad | Hälfte | Halw
Amount | Monto | Betrag | Bedrach
Amount paid | Monto pagado | Bezahlter Betrag | Betoolt
Enter the amount | Escribe el monto | Betrag eingeben | Bedrach enschriewe
Cash received | Efectivo recibido | Bar erhalten | Boa jekreaje
Change due | Cambio | Wechselgeld | Wesseljelt
Check # | Cheque # | Scheck # | Scheck #
Date paid | Fecha de pago | Zahlungsdatum | Datum betoolt
+ Split with another method | + Dividir con otro método | + Mit anderer Zahlart teilen | + Met aundre Oat deele
e.g. Deposit, Progress payment 2, Final payment | p. ej. Anticipo, Pago parcial 2, Pago final | z. B. Anzahlung, Abschlag 2, Schlusszahlung | t. B. Aunbetoolunk, Deelbetoolunk 2, Latzte Betoolunk
Discount | Descuento | Rabatt | Rabatt
No discount | Sin descuento | Kein Rabatt | Kjeen Rabatt
Save discount | Guardar descuento | Rabatt speichern | Rabatt spoare
Discount saved | Descuento guardado | Rabatt gespeichert | Rabatt jespoat
The discount comes off the final amount. | El descuento se resta del monto final. | Der Rabatt wird vom Endbetrag abgezogen. | De Rabatt jeit von de Enjsumm af.
Only an owner or manager can give a discount. | Solo un dueño o gerente puede dar descuento. | Nur Inhaber oder Manager können Rabatt geben. | Bloos de Besetta oda Manager kaun Rabatt jäwe.
Before discount | Antes del descuento | Vor Rabatt | Väa Rabatt
$ amount | $ monto | $ Betrag | $ Bedrach
% of cost | % del costo | % der Kosten | % von de Kost
Bring the final total back down to the quoted price | Bajar el total final al precio cotizado | Endsumme auf den Angebotspreis senken | Enjsumm trigj opp dän Pries brinje
Finish at quoted price | Terminar al precio cotizado | Zum Angebotspreis abschließen | Fa dän aunjebodne Pries aufschlute
# ---------- charges / change orders / costs ----------
+ Extra charge / change order | + Cargo extra / orden de cambio | + Zusatzkosten / Änderungsauftrag | + Extra Kost / Endrunk
+ Change order | + Orden de cambio | + Änderungsauftrag | + Endrunk
Extra charge | Cargo extra | Zusatzkosten | Extra Kost
Extra charge (enter price) | Cargo extra (escribe el precio) | Zusatzkosten (Preis eingeben) | Extra Kost (Pries enschriewe)
Charge | Cargo | Kosten | Kost
Charge added | Cargo agregado | Kosten hinzugefügt | Kost dootjedone
Change orders | Órdenes de cambio | Änderungsaufträge | Endrunge
No change orders. | Sin órdenes de cambio. | Keine Änderungsaufträge. | Kjeene Endrunge.
Save change order | Guardar orden de cambio | Änderungsauftrag speichern | Endrunk spoare
Change order removed | Orden de cambio eliminada | Änderungsauftrag entfernt | Endrunk wajchjemoakt
What is the change order for? (required) | ¿Para qué es la orden de cambio? (obligatorio) | Wofür ist der Änderungsauftrag? (Pflicht) | Wofa es de Endrunk? (mott)
Write what the change order is for | Escribe para qué es la orden de cambio | Schreib, wofür der Änderungsauftrag ist | Schriew, wofa de Endrunk es
Is a credit (takes off) | Es un crédito (se resta) | Ist eine Gutschrift (wird abgezogen) | Es ne Jootschreft (jeit af)
Added to the job ticket as a charge, so the total and balance owed go up. | Se agrega a la hoja del trabajo como cargo, así que el total y el saldo suben. | Kommt als Kosten auf den Auftragszettel, Summe und offener Betrag steigen. | Kjemt aus Kost opp dän Zeddel, Summ en Rest goone ropp.
Goes on the job ticket as a change-order charge, so the customer's total and balance go up. | Va en la hoja del trabajo como orden de cambio, así que el total y el saldo del cliente suben. | Kommt als Änderung auf den Auftragszettel, Summe und Rest des Kunden steigen. | Kjemt aus Endrunk opp dän Zeddel, Summ en Rest vom Kunde goone ropp.
Up-charge | Recargo | Aufpreis | Opschlach
Up-charges and change orders added along the way. | Recargos y órdenes de cambio agregados en el camino. | Aufpreise und Änderungen unterwegs. | Opschläaj en Endrunge ungawäajes.
Added along the way | Agregado en el camino | Unterwegs hinzugefügt | Ungawäajes dootjedone
Nothing added yet. Items, extra charges and equipment rental added along the way show here. | Nada agregado todavía. Aquí aparecen artículos, cargos extra y renta de equipo agregados en el camino. | Noch nichts hinzugefügt. Artikel, Zusatzkosten und Maschinenmiete erscheinen hier. | Noch nuscht dootjedone. Stekja, extra Kost en Maschien-Rent wiese sikj hia.
Job costs | Costos del trabajo | Auftragskosten | Oabeitskost
Job costs ({a}) | Costos del trabajo ({a}) | Auftragskosten ({a}) | Oabeitskost ({a})
Spent so far | Gastado hasta ahora | Bisher ausgegeben | Bat nu utjejäwe
Cost | Costo | Kosten | Kost
cost | costo | Kosten | Kost
Your cost (materials, prebuilt, outside) | Tu costo (materiales, prefabricado, externo) | Deine Kosten (Material, vorgefertigt, extern) | Dien Kost (Material, fertich jekoft, von buta)
Materials | Materiales | Material | Material
Materials: | Materiales: | Material: | Material:
Materials (your cost) | Materiales (tu costo) | Material (deine Kosten) | Material (dien Kost)
Materials (your cost): | Materiales (tu costo): | Material (deine Kosten): | Material (dien Kost):
Labor: | Mano de obra: | Arbeit: | Oabeit:
Labor ({a}) | Mano de obra ({a}) | Arbeit ({a}) | Oabeit ({a})
Margin | Margen | Marge | Marge
Markup | Margen de ganancia | Aufschlag | Opschlach
Materials markup: | Margen de materiales: | Materialaufschlag: | Material-Opschlach:
Mark materials up from | Margen de materiales desde | Materialaufschlag ab | Material-Opschlach von
Default materials markup % | % de margen de materiales por defecto | Standard-Materialaufschlag % | Normola Material-Opschlach %
Receipt deleted | Recibo eliminado | Beleg gelöscht | Quittung wajchjemoakt
Delete this receipt? | ¿Eliminar este recibo? | Diesen Beleg löschen? | Dise Quittung wajchmoake?
📸 Add receipt | 📸 Agregar recibo | 📸 Beleg hinzufügen | 📸 Quittung dootune
No receipts yet. Snap them with 📸 Add receipt, or on a phone at /snap. | Sin recibos todavía. Tómales foto con 📸 Agregar recibo, o en un teléfono en /snap. | Noch keine Belege. Mit 📸 Beleg hinzufügen fotografieren oder am Handy unter /snap. | Noch kjeene Quittunge. Nem se met 📸 Quittung dootune, oda oppem Telefon unja /snap.
Save without a picture of the receipt? | ¿Guardar sin foto del recibo? | Ohne Foto vom Beleg speichern? | Oohne Bilt von de Quittung spoare?
# ---------- time / hours ----------
⏱ Log time | ⏱ Registrar horas | ⏱ Zeit erfassen | ⏱ Tiet opschriewe
＋ Log time | ＋ Registrar horas | ＋ Zeit erfassen | ＋ Tiet opschriewe
Log time | Registrar horas | Zeit erfassen | Tiet opschriewe
⏱ Time | ⏱ Horas | ⏱ Zeit | ⏱ Tiet
Time logged | Horas registradas | Erfasste Zeit | Opjeschräwne Tiet
No time logged yet. | Sin horas registradas todavía. | Noch keine Zeit erfasst. | Noch kjeene Tiet opjeschräwe.
Remove this time entry? | ¿Quitar este registro de horas? | Diesen Zeiteintrag entfernen? | Dise Tiet wajchmoake?
Hours | Horas | Stunden | Stunde
Estimated hours | Horas estimadas | Geschätzte Stunden | Jeschätzte Stunde
Who | Quién | Wer | Wäa
Day | Día | Tag | Dach
On the clock | Trabajando | Uhr läuft | Klock jeit
⏱ on the clock | ⏱ trabajando | ⏱ Uhr läuft | ⏱ Klock jeit
▶ Start | ▶ Empezar | ▶ Start | ▶ Aunfange
Start | Empezar | Start | Aunfange
⏸ Pause | ⏸ Pausa | ⏸ Pause | ⏸ Pause
▶ Clock started | ▶ Reloj iniciado | ▶ Uhr läuft | ▶ Klock jeit
✓ done | ✓ terminado | ✓ fertig | ✓ ferdich
Done | Terminado | Fertig | Ferdich
Done by | Hecho por | Erledigt von | Jedone von
# ---------- crews ----------
👷 Crews | 👷 Cuadrillas | 👷 Mannschaften | 👷 Crews
👷 Crews ({a}) | 👷 Cuadrillas ({a}) | 👷 Mannschaften ({a}) | 👷 Crews ({a})
Crew | Cuadrilla | Mannschaft | Crew
+ Add crew to {a} | + Agregar cuadrilla a {a} | + Mannschaft zu {a} | + Crew to {a}
No crews in this phase yet. | Sin cuadrillas en esta fase todavía. | Noch keine Mannschaft in dieser Phase. | Noch kjeene Crew en dise Phase.
Trade / crew | Oficio / cuadrilla | Gewerk / Mannschaft | Händwoakj / Crew
One trade per line | Un oficio por línea | Ein Gewerk pro Zeile | Een Händwoakj op jiede Rä
Trade list saved | Lista de oficios guardada | Gewerkeliste gespeichert | Händwoakj-Lieste jespoat
Name or company | Nombre o empresa | Name oder Firma | Nome oda Firma
Amount for this crew | Monto para esta cuadrilla | Betrag für diese Mannschaft | Bedrach fa dise Crew
Crew's cell (WhatsApp / text) | Celular de la cuadrilla (WhatsApp / mensaje) | Handy der Mannschaft (WhatsApp / SMS) | Telefon von de Crew (WhatsApp / Text)
Crew's email | Correo de la cuadrilla | E-Mail der Mannschaft | E-Mail von de Crew
Notes for the crew | Notas para la cuadrilla | Notizen für die Mannschaft | Notize fa de Crew
Crew removed | Cuadrilla eliminada | Mannschaft entfernt | Crew wajchjemoakt
Crew packet ready to send | Paquete de la cuadrilla listo para enviar | Mannschaftsmappe bereit zum Senden | Crew-Pakjet kloa toom schekje
Send this crew the job site, notes, plans, pictures and material list | Envía a esta cuadrilla la obra, notas, planos, fotos y lista de materiales | Schick der Mannschaft Baustelle, Notizen, Pläne, Bilder und Materialliste | Schekj dise Crew dän Oabeitsplauts, Notize, Plaun, Bilda en Material-Lieste
📤 Send to crew: | 📤 Enviar a la cuadrilla: | 📤 An die Mannschaft: | 📤 No de Crew:
👁 Preview what they'll see | 👁 Ver lo que verán | 👁 Vorschau, was sie sehen | 👁 Wiese, waut se seene
👁 Preview | 👁 Vista previa | 👁 Vorschau | 👁 Väakjikje
⚠ Mark the notes as | ⚠ Marcar las notas como | ⚠ Notizen markieren als | ⚠ Notize marke aus
important | importante | wichtig | wichtich
(shown in red at the top) | (se muestra en rojo arriba) | (oben rot angezeigt) | (bowe en roodt)
🧰 Parts for this crew to bring | 🧰 Piezas que debe llevar esta cuadrilla | 🧰 Teile, die die Mannschaft mitbringt | 🧰 Deele, waut dise Crew metbringe sull
No parts yet. Turnkey job? Add what the crew needs to bring. | Sin piezas todavía. ¿Trabajo llave en mano? Agrega lo que la cuadrilla debe llevar. | Noch keine Teile. Schlüsselfertig? Füg hinzu, was die Mannschaft mitbringen muss. | Noch kjeene Deele. Wan de Crew aules metbrinjt, saj waut.
Part, e.g. 12/2 Romex 250ft | Pieza, p. ej. 12/2 Romex 250ft | Teil, z. B. 12/2 Romex 250ft | Deel, t. B. 12/2 Romex 250ft
＋ Add a line | ＋ Agregar línea | ＋ Zeile hinzufügen | ＋ Rä dootune
＋ Add | ＋ Agregar | ＋ Hinzufügen | ＋ Dootune
🔧 Crew does | 🔧 La cuadrilla hace | 🔧 Mannschaft macht | 🔧 Crew moakt
📷 Crew can | 📷 La cuadrilla puede | 📷 Mannschaft kann | 📷 Crew kaun
🧾 Crew can | 🧾 La cuadrilla puede | 🧾 Mannschaft kann | 🧾 Crew kaun
equipment checks | revisiones de equipo | Maschinenprüfungen | Maschien nohkjikje
add progress photos | agregar fotos del avance | Fortschrittsfotos hinzufügen | Bilda vom Fortschrett dootune
add receipts | agregar recibos | Belege hinzufügen | Quittunge dootune
Make a new link for this crew? The old link stops working. | ¿Hacer un enlace nuevo para esta cuadrilla? El anterior deja de funcionar. | Neuen Link für die Mannschaft? Der alte geht dann nicht mehr. | Nieet Link fa dise Crew? Daut oole jeit dan nich mea.
📋 Copy link | 📋 Copiar enlace | 📋 Link kopieren | 📋 Link kopiere
Link copied | Enlace copiado | Link kopiert | Link kopiet
Copied | Copiado | Kopiert | Kopiet
Copy | Copiar | Kopieren | Kopiere
Copy this link: | Copia este enlace: | Diesen Link kopieren: | Dis Link kopiere:
🔄 New link | 🔄 Enlace nuevo | 🔄 Neuer Link | 🔄 Nieet Link
New link | Enlace nuevo | Neuer Link | Nieet Link
New link made | Enlace nuevo creado | Neuer Link erstellt | Nieet Link jemoakt
The old link stops working | El enlace anterior deja de funcionar | Der alte Link geht nicht mehr | Daut oole Link jeit nich mea
📅 Open the crew calendar | 📅 Abrir el calendario de cuadrillas | 📅 Mannschaftskalender öffnen | 📅 Crew-Kalenda opmoake
Crew calendar | Calendario de cuadrillas | Mannschaftskalender | Crew-Kalenda
No crew days coming up | No hay días de cuadrilla próximos | Keine Mannschaftstage geplant | Kjeene Crew-Doag jeplaunt
# ---------- subs / bid ----------
Subcontractors | Subcontratistas | Subunternehmer | Subunternehma
Subcontractor (company) | Subcontratista (empresa) | Subunternehmer (Firma) | Subunternehma (Firma)
Subcontractor / Scope | Subcontratista / alcance | Subunternehmer / Umfang | Subunternehma / Oabeit
Subcontractor Amount | Monto del subcontratista | Betrag Subunternehmer | Bedrach Subunternehma
Subcontractor Total: | Total de subcontratistas: | Summe Subunternehmer: | Summ Subunternehma:
Sub contracts (bids + change orders) | Subcontratos (cotizaciones + órdenes de cambio) | Subaufträge (Angebote + Änderungen) | Subauftrag (Aunjebode + Endrunge)
💵 Sub | 💵 Sub | 💵 Sub | 💵 Sub
Paid to sub | Pagado al sub | An Sub bezahlt | Aun Sub betoolt
Paid to subs | Pagado a los subs | An Subs bezahlt | Aun Subs betoolt
Still owed to subs | Pendiente a los subs | Noch an Subs offen | Noch aun Subs schuldich
Original bid | Cotización original | Ursprüngliches Angebot | Easchtet Aunjebot
📄 Attach bid | 📄 Adjuntar cotización | 📄 Angebot anhängen | 📄 Aunjebot aunhänje
Enter the subcontractor or scope first | Primero escribe el subcontratista o el alcance | Zuerst Subunternehmer oder Umfang eingeben | Eascht Subunternehma oda Oabeit enschriewe
Bid Builder | Armar cotización | Angebot erstellen | Aunjebot moake
New Bid | Cotización nueva | Neues Angebot | Niee Aunjebot
📄 New Bid (new job) | 📄 Cotización nueva (trabajo nuevo) | 📄 Neues Angebot (neuer Auftrag) | 📄 Niee Aunjebot (niee Oabeit)
This bid has changes that are not saved. Leave without saving? | Esta cotización tiene cambios sin guardar. ¿Salir sin guardar? | Dieses Angebot hat ungespeicherte Änderungen. Ohne Speichern verlassen? | Daut Aunjebot haft Endrunge, waut nich jespoat sent. Oohne spoare rut?
Use one overall markup % | Usar un solo % de margen | Einen Gesamtaufschlag % | Een Opschlach % fa aules
Use individual % per contractor (as above) | Usar % individual por contratista (como arriba) | Eigenen % pro Unternehmer (wie oben) | Eajne % fa jieda Unternehma (soo aus bowe)
Your % Markup | Tu % de margen | Dein Aufschlag % | Dien Opschlach %
Your Markup | Tu margen | Dein Aufschlag | Dien Opschlach
Total Markup: | Margen total: | Aufschlag gesamt: | Opschlach aules:
Total (With Markup) | Total (con margen) | Gesamt (mit Aufschlag) | Aules (met Opschlach)
Project Total (Your Price): | Total del proyecto (tu precio): | Projektsumme (dein Preis): | Projekt-Summ (dien Pries):
Project: | Proyecto: | Projekt: | Projekt:
＋ Add Contractor / Scope | ＋ Agregar contratista / alcance | ＋ Unternehmer / Umfang hinzufügen | ＋ Unternehma / Oabeit dootune
# ---------- files / Claude ----------
📄 Attach PDF | 📄 Adjuntar PDF | 📄 PDF anhängen | 📄 PDF aunhänje
📄 Attach a PDF | 📄 Adjuntar un PDF | 📄 Ein PDF anhängen | 📄 Een PDF aunhänje
📷 Add photo | 📷 Agregar foto | 📷 Foto hinzufügen | 📷 Bilt dootune
📷 Add picture | 📷 Agregar foto | 📷 Bild hinzufügen | 📷 Bilt dootune
📷 Take / pick a photo | 📷 Tomar / elegir foto | 📷 Foto machen / wählen | 📷 Bilt nehme / utsieekje
No files on this job yet. Attach plans, a material list or pictures below. | Sin archivos en este trabajo. Adjunta planos, lista de materiales o fotos abajo. | Noch keine Dateien. Pläne, Materialliste oder Bilder unten anhängen. | Noch kjeene Dateie. Plaun, Material-Lieste oda Bilda unje aunhänje.
No files yet. Attach plans or blueprints as a PDF, or add photos of the job site. | Sin archivos todavía. Adjunta planos en PDF o agrega fotos de la obra. | Noch keine Dateien. Pläne als PDF anhängen oder Fotos der Baustelle hinzufügen. | Noch kjeene Dateie. Plaun aus PDF aunhänje oda Bilda vom Oabeitsplauts dootune.
Caption for this photo | Descripción de esta foto | Bildunterschrift | Waut opp dit Bilt es
Add or change the caption | Agregar o cambiar la descripción | Bildunterschrift ändern | Beschriewinj endre
✨ Ask Claude | ✨ Preguntar a Claude | ✨ Claude fragen | ✨ Claude froage
✨ Ask Claude about a plan or photo | ✨ Preguntar a Claude sobre un plano o foto | ✨ Claude zu einem Plan oder Foto fragen | ✨ Claude no een Plaun oda Bilt froage
Ask Claude about this file | Preguntar a Claude sobre este archivo | Claude zu dieser Datei fragen | Claude no dise Datei froage
✨ Claude is reading | ✨ Claude está leyendo | ✨ Claude liest | ✨ Claude läst
Ask a follow-up | Hacer otra pregunta | Nachfragen | Noch waut froage
Ask follow-up | Otra pregunta | Nachfragen | Noch waut froage
Type what you want Claude to do | Escribe lo que quieres que haga Claude | Schreib, was Claude tun soll | Schriew, waut Claude doone sull
What do you want Claude to do with it? | ¿Qué quieres que haga Claude con esto? | Was soll Claude damit machen? | Waut sull Claude doamet moake?
Plan, blueprint or photo | Plano o foto | Plan oder Foto | Plaun oda Bilt
Answers by Claude. Check measurements and quantities before ordering or quoting. | Respuestas de Claude. Revisa medidas y cantidades antes de pedir o cotizar. | Antworten von Claude. Maße und Mengen vor Bestellung oder Angebot prüfen. | Auntwoate von Claude. Kjikj Mote en Tole no, eah du bestalst oda aunbitst.
Estimated by Claude | Estimado por Claude | Von Claude geschätzt | Von Claude jeschätzt
Claude didn't finish | Claude no terminó | Claude ist nicht fertig geworden | Claude es nich ferdich jeworde
Claude is not turned on for this business | Claude no está activado para este negocio | Claude ist für dieses Geschäft nicht eingeschaltet | Claude es fa dit Jeschäft nich aun
This usually takes 30 seconds to 2 minutes for a set of plans. | Esto suele tardar de 30 segundos a 2 minutos para un juego de planos. | Das dauert für einen Plansatz meist 30 Sekunden bis 2 Minuten. | Daut duat fa een Satz Plaun 30 Sekunde bat 2 Minute.
You can leave this open. The answer is saved to the job when it's done. | Puedes dejarlo abierto. La respuesta se guarda en el trabajo al terminar. | Du kannst das offen lassen. Die Antwort wird beim Auftrag gespeichert. | Du kaunst daut oppe loate. De Auntwoat woat bie de Oabeit jespoat.
Translate with Claude | Traducir con Claude | Mit Claude übersetzen | Met Claude äwasate
Show original | Ver original | Original zeigen | Original wiese
Translating… | Traduciendo… | Wird übersetzt… | Äwasat…
# ---------- materials / products ----------
📦 Add from Products | 📦 Agregar de productos | 📦 Aus Produkten hinzufügen | 📦 Von de Produkte dootune
📦 From products | 📦 De productos | 📦 Aus Produkten | 📦 Von de Produkte
📋 Materials list for the ticket | 📋 Lista de materiales para la hoja | 📋 Materialliste für den Zettel | 📋 Material-Lieste fa dän Zeddel
A list of materials with quantities that you can add to the job ticket | Una lista de materiales con cantidades que puedes agregar a la hoja | Eine Materialliste mit Mengen für den Auftragszettel | Ne Material-Lieste met Tole fa dän Zeddel
Add selected to job | Agregar selección al trabajo | Auswahl zum Auftrag | Utjesocht no de Oabeit
Add to job | Agregar al trabajo | Zum Auftrag hinzufügen | No de Oabeit dootune
Add to this job | Agregar a este trabajo | Zu diesem Auftrag hinzufügen | No dise Oabeit dootune
Select all | Seleccionar todo | Alle auswählen | Aules utsieekje
Selected | Seleccionado | Ausgewählt | Utjesocht
Click to select | Clic para seleccionar | Zum Auswählen klicken | Klick toom utsieekje
✕ Remove Selected | ✕ Quitar selección | ✕ Auswahl entfernen | ✕ Utjesochtet wajch
Remove | Quitar | Entfernen | Wajchmoake
remove | quitar | entfernen | wajchmoake
Removed | Quitado | Entfernt | Wajchjemoakt
Item | Artículo | Artikel | Stekj
item | artículo | Artikel | Stekj
Qty | Cant. | Menge | Wieviel
Quantity | Cantidad | Menge | Tol
Price | Precio | Preis | Pries
Product | Producto | Produkt | Produkt
Product name | Nombre del producto | Produktname | Produkt-Nome
Products / Materials: | Productos / materiales: | Produkte / Material: | Produkte / Material:
Material | Material | Material | Material
Line total | Total de línea | Zeilensumme | Rä-Summ
Unit | Unidad | Einheit | Eenheit
Units | Unidades | Einheiten | Eenheite
Category | Categoría | Kategorie | Kategorie
Search products… | Buscar productos… | Produkte suchen… | Produkte sieekje…
Search your products… | Buscar tus productos… | Deine Produkte suchen… | Diene Produkte sieekje…
Search name, barcode or category… | Buscar nombre, código de barras o categoría… | Name, Barcode oder Kategorie suchen… | Nome, Barcode oda Kategorie sieekje…
Scan barcode or type item name | Escanea el código o escribe el nombre | Barcode scannen oder Artikelname eingeben | Barcode scanne oda Nome enschriewe
No item with that barcode | No hay artículo con ese código | Kein Artikel mit diesem Barcode | Kjeen Stekj met dän Barcode
No products found. | No se encontraron productos. | Keine Produkte gefunden. | Kjeene Produkte jefunge.
No products match. | Ningún producto coincide. | Kein Produkt passt. | Kjeen Produkt paust.
No products found. Add them in Manage → Products. | No se encontraron productos. Agrégalos en Administrar → Productos. | Keine Produkte. Unter Verwalten → Produkte hinzufügen. | Kjeene Produkte. Dootune unja Vewolte → Produkte.
Inventory items | Artículos de inventario | Lagerartikel | Laja-Stekja
Equipment rental | Renta de equipo | Maschinenmiete | Maschien-Rent
🔑 Equipment rental | 🔑 Renta de equipo | 🔑 Maschinenmiete | 🔑 Maschien-Rent
Rental added | Renta agregada | Miete hinzugefügt | Rent dootjedone
Charged to this job at your rental rates. | Se cobra a este trabajo con tus tarifas de renta. | Wird zu deinen Mietpreisen auf den Auftrag gebucht. | Woat met diene Rent-Priese opp de Oabeit jeschräwe.
Equipment | Equipo | Maschinen | Maschiene
🚜 Open Equipment | 🚜 Abrir equipo | 🚜 Maschinen öffnen | 🚜 Maschiene opmoake
No machines on this job. | No hay máquinas en este trabajo. | Keine Maschinen auf diesem Auftrag. | Kjeene Maschiene opp dise Oabeit.
⛔ Down | ⛔ Fuera de servicio | ⛔ Außer Betrieb | ⛔ Kaputt
⚠ Needs attention | ⚠ Necesita atención | ⚠ Braucht Aufmerksamkeit | ⚠ Mott nohjekjikjt woare
# ---------- dialogs / common ----------
Save | Guardar | Speichern | Spoare
Saved | Guardado | Gespeichert | Jespoat
Cancel | Cancelar | Abbrechen | Ophäare
Close | Cerrar | Schließen | Toomoake
OK | OK | OK | OK
Edit | Editar | Bearbeiten | Endre
✎ Edit list | ✎ Editar lista | ✎ Liste bearbeiten | ✎ Lieste endre
Save list | Guardar lista | Liste speichern | Lieste spoare
Try again | Intentar de nuevo | Nochmal versuchen | Noch emol versäakje
Start over | Empezar de nuevo | Neu anfangen | Nieet aunfange
Loading… | Cargando… | Lädt… | Lot…
Note | Nota | Notiz | Notiz
note | nota | Notiz | Notiz
Note (optional) | Nota (opcional) | Notiz (optional) | Notiz (wan du wellst)
Add a note (optional) | Agregar nota (opcional) | Notiz hinzufügen (optional) | Notiz dootune (wan du wellst)
Name | Nombre | Name | Nome
Date: | Fecha: | Datum: | Datum:
Status: | Estado: | Status: | Staund:
Other | Otro | Sonstiges | Aundret
Find… | Buscar… | Suchen… | Sieekje…
Show ▾ | Mostrar ▾ | Zeigen ▾ | Wiese ▾
Hide ▴ | Ocultar ▴ | Ausblenden ▴ | Vestäakje ▴
more | más | mehr | mea
open | abrir | öffnen | opmoake
Open | Abrir | Öffnen | Opmoake
by | por | von | von
to | a | nach | no
of | de | von | von
since | desde | seit | siet
Type a name first | Primero escribe un nombre | Zuerst einen Namen eingeben | Eascht een Nome enschriewe
Your password | Tu contraseña | Dein Passwort | Dien Passwuat
To confirm | Para confirmar | Zum Bestätigen | Toom bestätje
Allow pop-ups to print | Permite ventanas emergentes para imprimir | Pop-ups zum Drucken erlauben | Pop-ups toom drucke tooloate
✓ Linked to saved customer {a} | ✓ Vinculado al cliente guardado {a} | ✓ Mit gespeichertem Kunden {a} verknüpft | ✓ Met dän jespoade Kunde {a} vebunge
No saved customers match. The name you typed will be used. | Ningún cliente guardado coincide. Se usará el nombre que escribiste. | Kein gespeicherter Kunde passt. Der eingegebene Name wird benutzt. | Kjeen jespoada Kunde paust. De Nome, waut du jeschräwe hast, woat jebrukt.
Throw away the unfinished job and start a new one? | ¿Tirar el trabajo sin terminar y empezar uno nuevo? | Unfertigen Auftrag verwerfen und neu anfangen? | De onferdje Oabeit wajchschmiete en nieet aunfange?
Saved. Click 📝 Finish job to pick it up. | Guardado. Haz clic en 📝 Terminar trabajo para seguir. | Gespeichert. Auf 📝 Auftrag fertigstellen klicken, um weiterzumachen. | Jespoat. Klick opp 📝 Oabeit ferdich moake toom wiedamoake.
📝 Picking up your unfinished job, saved {a} | 📝 Siguiendo con tu trabajo sin terminar, guardado {a} | 📝 Dein unfertiger Auftrag, gespeichert {a} | 📝 Dien onferdje Oabeit, jespoat {a}
Finish job… | Terminar trabajo… | Auftrag fertigstellen… | Oabeit ferdich moake…
📝 Finish job | 📝 Terminar trabajo | 📝 Auftrag fertigstellen | 📝 Oabeit ferdich moake
Discarded | Descartado | Verworfen | Wajchjeschmäte
Keep working | Seguir trabajando | Weiterarbeiten | Wieda oabeide
💾 Save for later | 💾 Guardar para después | 💾 Für später speichern | 💾 Fa lota spoare
🗑 Discard | 🗑 Descartar | 🗑 Verwerfen | 🗑 Wajchschmiete
Keep editing | Seguir editando | Weiter bearbeiten | Wieda endre
Save changes | Guardar cambios | Änderungen speichern | Endrunge spoare
Discard changes | Descartar cambios | Änderungen verwerfen | Endrunge wajchschmiete
# ---------- workflow setup / columns ----------
+ Add column | + Agregar columna | + Spalte hinzufügen | + Spolt dootune
Column | Columna | Spalte | Spolt
Column name | Nombre de la columna | Spaltenname | Spolt-Nome
Column saved | Columna guardada | Spalte gespeichert | Spolt jespoat
Customize column | Personalizar columna | Spalte anpassen | Spolt endre
New column name, e.g. Permits | Nombre de columna nueva, p. ej. Permisos | Neuer Spaltenname, z. B. Genehmigungen | Niee Spolt-Nome, t. B. Permits
New columns are added just before the last column. | Las columnas nuevas se agregan antes de la última. | Neue Spalten kommen vor die letzte Spalte. | Niee Spolte kjeme väa de latste Spolt.
Columns run left to right. Jobs move one column at a time. The last column is where finished, fully paid jobs close. | Las columnas van de izquierda a derecha. Los trabajos avanzan una columna a la vez. En la última columna se cierran los trabajos terminados y pagados. | Spalten gehen von links nach rechts. Aufträge rücken eine Spalte weiter. In der letzten Spalte werden fertige, bezahlte Aufträge abgeschlossen. | De Spolte goone von links no rechts. Oabeit jeit eene Spolt opp eemol. En de latste Spolt woat ferdje, betoolde Oabeit aufjeschlote.
Move left | Mover a la izquierda | Nach links | No links
Move right | Mover a la derecha | Nach rechts | No rechts
Colors | Colores | Farben | Farwe
Header | Encabezado | Kopf | Kopp
Header background | Fondo del encabezado | Kopf-Hintergrund | Kopp-Hinjagrunt
Header lettering | Letras del encabezado | Kopf-Schrift | Kopp-Schreft
Column background | Fondo de la columna | Spalten-Hintergrund | Spolt-Hinjagrunt
Card background | Fondo de la tarjeta | Karten-Hintergrund | Kort-Hinjagrunt
Card lettering | Letras de la tarjeta | Karten-Schrift | Kort-Schreft
Card buttons | Botones de la tarjeta | Karten-Knöpfe | Kort-Knäap
Card preview | Vista previa de la tarjeta | Kartenvorschau | Kort väakjikje
Cards | Tarjetas | Karten | Korte
Button | Botón | Knopf | Knoop
Button color | Color del botón | Knopffarbe | Knoop-Farw
No buttons | Sin botones | Keine Knöpfe | Kjeene Knäap
When pressed | Al presionar | Beim Drücken | Wan jedrekjt
Just mark | Solo marcar | Nur markieren | Bloos marke
Mark + move to next column | Marcar + mover a la siguiente columna | Markieren + in die nächste Spalte | Marke + no de näakjste Spolt
Card goes to | La tarjeta va a | Karte geht nach | Kort jeit no
⬆ Top of column | ⬆ Arriba de la columna | ⬆ Oben in der Spalte | ⬆ Bowe en de Spolt
Middle | En medio | Mitte | Medde
⬇ Bottom of column | ⬇ Abajo de la columna | ⬇ Unten in der Spalte | ⬇ Unje en de Spolt
Use this column's background and card colors on every column | Usar el fondo y colores de tarjeta de esta columna en todas | Hintergrund und Kartenfarben dieser Spalte für alle Spalten | Dise Spolt äare Farwe fa aule Spolte brukje
Turn on up to three buttons and name them. "Mark + move" also sends the job to the next column. | Activa hasta tres botones y ponles nombre. "Marcar + mover" también manda el trabajo a la siguiente columna. | Bis zu drei Knöpfe einschalten und benennen. „Markieren + verschieben“ schiebt den Auftrag auch weiter. | Bat dree Knäap aunmoake en näme. „Marke + schuwe“ schekjt de Oabeit uk wieda.
Cards sort themselves by the button they're marked with: top, then middle (also cards with no button pressed), then bottom. High-priority jobs come first within each group. | Las tarjetas se ordenan por el botón marcado: arriba, en medio (también sin botón), y abajo. Los trabajos de prioridad alta van primero en cada grupo. | Karten sortieren sich nach ihrem Knopf: oben, Mitte (auch ohne Knopf), unten. Wichtige Aufträge zuerst. | De Korte sortiere sikj no äaren Knoop: bowe, medde (uk oohne Knoop), unje. Wichtje Oabeit eascht.
Each column keeps its own header color, name and buttons. The card color is also the color of the middle of the job ticket. | Cada columna tiene su color, nombre y botones. El color de la tarjeta también es el del centro de la hoja. | Jede Spalte hat eigene Farbe, Namen und Knöpfe. Die Kartenfarbe ist auch die Mitte des Auftragszettels. | Jiede Spolt haft äare eajne Farw, Nome en Knäap. De Kort-Farw es uk de Medd vom Zeddel.
One per line, up to 24. Leave it empty to go back to the starter list. | Uno por línea, hasta 24. Déjalo vacío para volver a la lista inicial. | Eins pro Zeile, bis 24. Leer lassen für die Startliste. | Eent op jiede Rä, bat 24. Loat et leddich fa de easchte Lieste.
# ---------- voice ----------
🎤 Voice orders | 🎤 Pedidos por voz | 🎤 Sprachaufträge | 🎤 Stemm-Oabeit
I heard | Escuché | Ich habe gehört | Ekj hab jeheat
🔁 Say it again | 🔁 Repetir | 🔁 Nochmal sagen | 🔁 Noch emol saje
Recent voice commands | Comandos de voz recientes | Letzte Sprachbefehle | Latzte Stemm-Befehle
＋ Add voice link | ＋ Agregar enlace de voz | ＋ Sprach-Link hinzufügen | ＋ Stemm-Link dootune
No voice links yet. Add one for each crew lead or office person below. | Sin enlaces de voz todavía. Agrega uno para cada jefe de cuadrilla o persona de oficina. | Noch keine Sprach-Links. Unten einen für jeden Vorarbeiter oder Büro-Mitarbeiter anlegen. | Noch kjeene Stemm-Links. Moak eent fa jieda Väaoabeida oda Büro-Mensch.
Name, e.g. Mike (crew lead) | Nombre, p. ej. Mike (jefe de cuadrilla) | Name, z. B. Mike (Vorarbeiter) | Nome, t. B. Mike (Väaoabeida)
📱 Set up phone | 📱 Configurar teléfono | 📱 Handy einrichten | 📱 Telefon opstalle
Keep these links private: anyone with one can call in and move jobs. Turn it off or make a new link if a phone is lost. | Mantén estos enlaces privados: cualquiera que tenga uno puede llamar y mover trabajos. Desactívalo o haz uno nuevo si se pierde un teléfono. | Halte diese Links geheim: Wer einen hat, kann Aufträge melden und verschieben. Bei verlorenem Handy ausschalten oder neu machen. | Hoold dise Links jeheem: wäa eent haft, kaun Oabeit aunmelde en schuwe. Wan een Telefon velore jeit, moak et ut oda nieet.
Make a new link? The old one (and any Siri Shortcut using it) stops working. | ¿Hacer un enlace nuevo? El anterior (y cualquier atajo de Siri que lo use) deja de funcionar. | Neuen Link? Der alte (und jede Siri-Kurzbefehl damit) geht nicht mehr. | Nieet Link? Daut oole (en Siri-Shortcuts doamet) jeit nich mea.
# ---------- ShopFloorPOS ----------
👷 Assign | 👷 Asignar | 👷 Zuteilen | 👷 Toodeele
＋ Assign | ＋ Asignar | ＋ Zuteilen | ＋ Toodeele
Assign | Asignar | Zuteilen | Toodeele
Assigned | Asignado | Zugeteilt | Toojedeelt
Assigned to this phase | Asignado a esta fase | Dieser Phase zugeteilt | Dise Phase toojedeelt
Nobody assigned yet. | Nadie asignado todavía. | Noch niemand zugeteilt. | Noch kjeenem toojedeelt.
👷 Assign to #{a} | 👷 Asignar a #{a} | 👷 Zuteilen zu #{a} | 👷 Toodeele no #{a}
Whole order (every phase) | Toda la orden (todas las fases) | Ganzer Auftrag (jede Phase) | De gaunze Oabeit (jieda Phase)
🏷 Build for stock | 🏷 Para inventario | 🏷 Fürs Lager | 🏷 Fa daut Laja
Build for stock | Para inventario | Fürs Lager | Fa daut Laja
🏷 STOCK · making {a} | 🏷 INVENTARIO · hacer {a} | 🏷 LAGER · {a} Stück | 🏷 LAJA · {a} Stekj
Built for inventory, not a customer | Hecho para inventario, no para un cliente | Fürs Lager gebaut, nicht für einen Kunden | Fa daut Laja jeboat, nich fa een Kunde
How many are you making? | ¿Cuántos vas a hacer? | Wie viele machst du? | Woo fäl moakst du?
How many did you make? | ¿Cuántos hiciste? | Wie viele hast du gemacht? | Woo fäl hast du jemoakt?
Making | Haciendo | In Arbeit | Woat jemoakt
🏁 Finish build | 🏁 Terminar fabricación | 🏁 Bau abschließen | 🏁 Boue ferdich moake
🏁 Add to inventory | 🏁 Agregar al inventario | 🏁 Ins Lager | 🏁 En daut Laja
Add the finished product to inventory | Agregar el producto terminado al inventario | Fertiges Produkt ins Lager | Daut ferdje Produkt en daut Laja
Build cost | Costo de fabricación | Baukosten | Bou-Kost
Build cost so far: | Costo de fabricación hasta ahora: | Baukosten bisher: | Bou-Kost bat nu:
Shop cost per hour | Costo de taller por hora | Werkstattkosten pro Stunde | Werkstä-Kost de Stund
Shop sheet | Hoja de taller | Werkstattblatt | Werkstä-Zeddel
Rates | Tarifas | Sätze | Priese
Save rates | Guardar tarifas | Sätze speichern | Priese spoare
Rates saved | Tarifas guardadas | Sätze gespeichert | Priese jespoat
Order total (customer price) | Total de la orden (precio al cliente) | Auftragssumme (Kundenpreis) | Oabeit aules (Kunde-Pries)
Order total (customer price): | Total de la orden (precio al cliente): | Auftragssumme (Kundenpreis): | Oabeit aules (Kunde-Pries):
Order price now: | Precio de la orden ahora: | Auftragspreis jetzt: | Oabeitspries nu:
Prebuilt parts | Piezas prefabricadas | Vorgefertigte Teile | Fertich jekofte Deele
Prebuilt parts: | Piezas prefabricadas: | Vorgefertigte Teile: | Fertich jekofte Deele:
Prebuilt products | Productos prefabricados | Vorgefertigte Produkte | Fertich jekofte Produkte
Prebuilt products: | Productos prefabricados: | Vorgefertigte Produkte: | Fertich jekofte Produkte:
Outside work | Trabajo externo | Fremdarbeit | Oabeit von buta
Outside work: | Trabajo externo: | Fremdarbeit: | Oabeit von buta:
Part of the quote | Parte de la cotización | Teil des Angebots | Deel vom Aunjebot
Part of the quote: | Parte de la cotización: | Teil des Angebots: | Deel vom Aunjebot:
📦 Purchased for this order | 📦 Comprado para esta orden | 📦 Für diesen Auftrag gekauft | 📦 Fa dise Oabeit jekoft
Purchasing | Compras | Einkauf | Enkoop
PO # | OC # | Bestellung # | Bestellunk #
PO #: | OC #: | Bestellung #: | Bestellunk #:
Take off this order | Quitar de esta orden | Von diesem Auftrag nehmen | Von dise Oabeit afnehme
No one on your shop team yet. Add your people on the | Todavía no hay nadie en tu equipo de taller. Agrega a tu gente en la | Noch niemand im Werkstatt-Team. Füg deine Leute hinzu auf der | Noch kjeena en dien Werkstä-Mannschaft. Doo diene Lied dootoo opp de
# ---------- more (found by sweeping the code) ----------
New job | Trabajo nuevo | Neuer Auftrag | Niee Oabeit
New order | Orden nueva | Neuer Auftrag | Niee Oabeit
Create job | Crear trabajo | Auftrag anlegen | Oabeit moake
Create order | Crear orden | Auftrag anlegen | Oabeit moake
Edit job #{a} | Editar trabajo #{a} | Auftrag #{a} bearbeiten | Oabeit #{a} endre
Edit order #{a} | Editar orden #{a} | Auftrag #{a} bearbeiten | Oabeit #{a} endre
Delete job #{a}? This can't be undone. | ¿Eliminar trabajo #{a}? No se puede deshacer. | Auftrag #{a} löschen? Das kann nicht rückgängig gemacht werden. | Oabeit #{a} wajchmoake? Daut kaun nich trigj jemoakt woare.
💾 Save changes | 💾 Guardar cambios | 💾 Änderungen speichern | 💾 Endrunge spoare
Details updated | Detalles actualizados | Details aktualisiert | Einzelheite nieet
You changed this job but didn't save it. | Cambiaste este trabajo pero no lo guardaste. | Du hast den Auftrag geändert, aber nicht gespeichert. | Du hast de Oabeit jeendat, oba nich jespoat.
You have an unfinished job ({a}) | Tienes un trabajo sin terminar ({a}) | Du hast einen unfertigen Auftrag ({a}) | Du hast eene onferdje Oabeit ({a})
No products yet. Add them under Manage → Products. | Sin productos todavía. Agrégalos en Administrar → Productos. | Noch keine Produkte. Unter Verwalten → Produkte hinzufügen. | Noch kjeene Produkte. Dootune unja Vewolte → Produkte.
No products match. Add it under Manage → Products. | Ningún producto coincide. Agrégalo en Administrar → Productos. | Kein Produkt passt. Unter Verwalten → Produkte hinzufügen. | Kjeen Produkt paust. Dootune unja Vewolte → Produkte.
No rental items yet. Mark products as rental items under Manage → Products. | Sin artículos de renta. Marca productos como renta en Administrar → Productos. | Noch keine Mietartikel. Produkte unter Verwalten → Produkte als Miete markieren. | Noch kjeene Rent-Stekja. Mark Produkte aus Rent unja Vewolte → Produkte.
No crews assigned yet | Sin cuadrillas asignadas todavía | Noch keine Mannschaft zugeteilt | Noch kjeene Crew toojedeelt
no crew assigned | sin cuadrilla asignada | keine Mannschaft zugeteilt | kjeene Crew toojedeelt
No crew days coming up. | No hay días de cuadrilla próximos. | Keine Mannschaftstage geplant. | Kjeene Crew-Doag jeplaunt.
Equipment on site ({a}) | Equipo en la obra ({a}) | Maschinen auf der Baustelle ({a}) | Maschiene oppem Oabeitsplauts ({a})
T = taxable at {a} | T = gravable al {a} | T = steuerpflichtig mit {a} | T = stiapflichtich met {a}
(this job is tax exempt) | (este trabajo está exento de impuestos) | (dieser Auftrag ist steuerfrei) | (dise Oabeit es stiafrie)
(estimate, no time logged) | (estimado, sin horas registradas) | (geschätzt, keine Zeit erfasst) | (jeschätzt, kjeene Tiet opjeschräwe)
Add crew | Agregar cuadrilla | Mannschaft hinzufügen | Crew dootune
Edit crew | Editar cuadrilla | Mannschaft bearbeiten | Crew endre
Crew added | Cuadrilla agregada | Mannschaft hinzugefügt | Crew dootjedone
Crew cost plus | Cuadrilla a costo más margen | Mannschaft: Kosten plus | Crew: Kost plus
Crew up-charge | Recargo de la cuadrilla | Aufpreis Mannschaft | Crew-Opschlach
Cost plus | Costo más margen | Kosten plus | Kost plus
COST PLUS | COSTO MÁS MARGEN | KOSTEN PLUS | KOST PLUS
Add to job as | Agregar al trabajo como | Zum Auftrag als | No de Oabeit aus
Added | Agregado | Hinzugefügt | Dootjedone
Added by | Agregado por | Hinzugefügt von | Dootjedone von
Balance | Saldo | Rest | Rest
Still owed | Todavía se debe | Noch offen | Noch schuldich
Overpaid | Pagado de más | Überzahlt | Too fäl betoolt
Cash | Efectivo | Bar | Boa
Card | Tarjeta | Karte | Kort
Check | Cheque | Scheck | Scheck
Bank transfer | Transferencia | Überweisung | Äwawiesunk
Amount is not valid | El monto no es válido | Betrag ist ungültig | Bedrach jelt nich
Cash received is not a valid amount | El efectivo recibido no es válido | Bar erhalten ist ungültig | Boa jekreaje jelt nich
Discount is not a valid amount | El descuento no es válido | Rabatt ist ungültig | Rabatt jelt nich
Markup is not valid | El margen no es válido | Aufschlag ist ungültig | Opschlach jelt nich
Quoted price is not a valid amount | El precio cotizado no es válido | Angebotspreis ist ungültig | Pries jelt nich
Enter an amount for each payment | Escribe un monto para cada pago | Betrag für jede Zahlung eingeben | Bedrach fa jieda Betoolunk enschriewe
That email address does not look right | Ese correo no parece correcto | Diese E-Mail-Adresse sieht falsch aus | Dee E-Mail sitt nich rajcht ut
That phone number does not look right | Ese teléfono no parece correcto | Diese Telefonnummer sieht falsch aus | Dee Telefon-Numma sitt nich rajcht ut
Enter your password | Escribe tu contraseña | Passwort eingeben | Passwuat enschriewe
Change order | Orden de cambio | Änderungsauftrag | Endrunk
Change order saved | Orden de cambio guardada | Änderungsauftrag gespeichert | Endrunk jespoat
Remove change order #{a} from the bid? | ¿Quitar la orden de cambio #{a} de la cotización? | Änderung #{a} aus dem Angebot entfernen? | Endrunk #{a} ut dem Aunjebot wajchmoake?
Receipt | Recibo | Beleg | Quittung
Receipt saved | Recibo guardado | Beleg gespeichert | Quittung jespoat
📸 Add a receipt | 📸 Agregar un recibo | 📸 Beleg hinzufügen | 📸 Quittung dootune
One moment, still reading the picture | Un momento, todavía leyendo la foto | Moment, das Bild wird noch gelesen | Een Uagenblekj, daut Bilt woat noch jeläse
Quote | Cotización | Angebot | Aunjebot
Quoted | Cotizado | Angeboten | Aunjebode
Invoice | Factura | Rechnung | Rakjnunk
Job statement | Estado de cuenta del trabajo | Auftragsabrechnung | Oabeit-Rakjnunk
Detailed | Detallado | Detailliert | Jenau
Detailed breakdown · #{a} | Desglose detallado · #{a} | Genaue Aufstellung · #{a} | Jenaue Opstalunk · #{a}
INTERNAL, do not send to the customer | INTERNO, no enviar al cliente | INTERN, nicht an den Kunden senden | INTERN, nich aun dän Kunde schekje
· INTERNAL, do not send to the customer | · INTERNO, no enviar al cliente | · INTERN, nicht an den Kunden senden | · INTERN, nich aun dän Kunde schekje
Emailed to {a} | Enviado por correo a {a} | Per E-Mail an {a} | Per E-Mail aun {a}
Sending… | Enviando… | Wird gesendet… | Schekt…
Sent back | Regresado | Zurückgeschickt | Trigj jeschekt
Voice move confirmed | Movimiento por voz confirmado | Sprach-Verschiebung bestätigt | Stemm-Schuwe bestätjt
Move to | Mover a | Verschieben nach | Schuwe no
Moved to {a} | Movido a {a} | Verschoben nach {a} | Jeschowe no {a}
↩ Moved back | ↩ Regresado | ↩ Zurückgeschoben | ↩ Trigj jeschowe
⏩ Skips {a} | ⏩ Salta {a} | ⏩ Überspringt {a} | ⏩ Springt äwa {a}
Write a note explaining why it is moving back. | Escribe una nota explicando por qué regresa. | Schreib eine Notiz, warum es zurückgeht. | Schriew ne Notiz, wuarom et trigj jeit.
Write a note explaining why it skips those phases. | Escribe una nota explicando por qué salta esas fases. | Schreib eine Notiz, warum diese Phasen übersprungen werden. | Schriew ne Notiz, wuarom et dee Phase äwaspringt.
Jobs move one column at a time — the job can be closed from the column just before the last one. | Los trabajos avanzan una columna a la vez; el trabajo se puede cerrar desde la columna antes de la última. | Aufträge rücken eine Spalte weiter – abschließen geht ab der vorletzten Spalte. | Oabeit jeit eene Spolt opp eemol – aufschlute jeit von de väalatzte Spolt.
On the board | En el tablero | Auf der Tafel | Oppem Brat
On the job now | En el trabajo ahora | Jetzt am Auftrag | Nu bie de Oabeit
Office only | Solo oficina | Nur Büro | Bloos Büro
🔒 Office only | 🔒 Solo oficina | 🔒 Nur Büro | 🔒 Bloos Büro
👁 Customer sees it | 👁 El cliente lo ve | 👁 Kunde sieht es | 👁 Kunde sitt et
The customer can see this photo on their job link | El cliente puede ver esta foto en su enlace del trabajo | Der Kunde sieht dieses Foto über seinen Auftragslink | De Kunde kaun dit Bilt opp sien Oabeit-Link seene
📤 Send to crew | 📤 Enviar a la cuadrilla | 📤 An die Mannschaft | 📤 No de Crew
📅 Start | 📅 Inicio | 📅 Beginn | 📅 Aunfang
Or type a command… | O escribe un comando… | Oder einen Befehl tippen… | Oda een Befehl schriewe…
Type a command (this browser can’t listen) | Escribe un comando (este navegador no puede escuchar) | Befehl tippen (dieser Browser kann nicht zuhören) | Befehl schriewe (dis Browser kaun nich horche)
Working on your request… | Trabajando en tu pedido… | Wird bearbeitet… | Ekj sie draun…
I didn’t hear anything. Try again. | No escuché nada. Inténtalo de nuevo. | Ich habe nichts gehört. Nochmal versuchen. | Ekj hab nuscht jeheat. Versäakj et noch emol.
Couldn’t start the microphone. | No se pudo iniciar el micrófono. | Mikrofon konnte nicht starten. | Daut Mikrofon jinkj nich aun.
The microphone is blocked. Click the 🔒 next to the web address and allow the microphone. | El micrófono está bloqueado. Haz clic en el 🔒 junto a la dirección web y permite el micrófono. | Das Mikrofon ist blockiert. Klick auf das 🔒 neben der Adresse und erlaube das Mikrofon. | Daut Mikrofon es jespaat. Klick opp daut 🔒 bie de Adress en loat daut Mikrofon too.
This browser can’t listen. Use Chrome or Edge, or type the command. | Este navegador no puede escuchar. Usa Chrome o Edge, o escribe el comando. | Dieser Browser kann nicht zuhören. Chrome oder Edge nehmen oder Befehl tippen. | Dis Browser kaun nich horche. Brukj Chrome oda Edge, oda schriew dän Befehl.
✨ Claude is on, so any wording works. | ✨ Claude está activado, así que cualquier forma de decirlo sirve. | ✨ Claude ist an, jede Formulierung geht. | ✨ Claude es aun, du kaunst et saje soo aus du wellst.
🔊 Read back on | 🔊 Leer en voz alta: sí | 🔊 Vorlesen an | 🔊 Väaläse aun
🔇 Read back off | 🔇 Leer en voz alta: no | 🔇 Vorlesen aus | 🔇 Väaläse ut
Colors used on every column | Colores usados en todas las columnas | Farben für alle Spalten | Farwe fa aule Spolte
Standard dark | Oscuro estándar | Standard dunkel | Normol donkel
Light cards | Tarjetas claras | Helle Karten | Helle Korte
Type a name for the column | Escribe un nombre para la columna | Namen für die Spalte eingeben | Nome fa de Spolt enschriewe
Blue | Azul | Blau | Bloo
Green | Verde | Grün | Jreen
Orange | Naranja | Orange | Orange
Purple | Morado | Lila | Lila
Red | Rojo | Rot | Roodt
Yellow | Amarillo | Gelb | Jäl
Week | Semana | Woche | Woch
Month | Mes | Monat | Mond
Half day | Medio día | Halber Tag | Halwa Dach
This item has no rental rates set | Este artículo no tiene tarifas de renta | Für diesen Artikel sind keine Mietpreise eingestellt | Dit Stekj haft kjeene Rent-Priese
Rental | Renta | Miete | Rent
Those parts are already on the list | Esas piezas ya están en la lista | Diese Teile sind schon auf der Liste | Dee Deele sent aul opp de Lieste
Check the materials you want to add | Marca los materiales que quieres agregar | Material zum Hinzufügen anhaken | Mark daut Material, waut du dootune wellst
Make a materials list | Hacer una lista de materiales | Materialliste erstellen | Material-Lieste moake
Working out the materials… | Calculando los materiales… | Material wird berechnet… | Material woat utjeräakjent…
Check the plans for anything missing or unclear | Revisa los planos por algo que falte o no esté claro | Pläne auf Fehlendes oder Unklares prüfen | Kjikj de Plaun no, aus waut fählt oda onkloa es
List the electrical outlets, switches and fixtures | Lista los contactos, apagadores y lámparas | Steckdosen, Schalter und Leuchten auflisten | Steckdose, Schoolta en Lampe opschriewe
What is the square footage of each room? | ¿Cuántos pies cuadrados tiene cada cuarto? | Wie viele Quadratfuß hat jeder Raum? | Woo fäl Quadratfoot haft jieda Stow?
What will the dirt work and concrete need? | ¿Qué se necesita para el movimiento de tierra y el concreto? | Was braucht es für Erdarbeiten und Beton? | Waut brukt et fa Ieedoabeit en Beton?
Write a scope of work I can use in the quote | Escribe un alcance de trabajo que pueda usar en la cotización | Schreib eine Leistungsbeschreibung für das Angebot | Schriew ne Beschriewinj vonne Oabeit fa daut Aunjebot
No plans or photos on this job yet. Attach one first | Sin planos ni fotos en este trabajo. Adjunta uno primero | Noch keine Pläne oder Fotos. Zuerst eins anhängen | Noch kjeene Plaun oda Bilda. Eascht eent aunhänje
Pick a blueprint, plan or photo and tell Claude what you want. The answer is saved on this job, and you can ask follow-up questions. | Elige un plano o foto y dile a Claude lo que quieres. La respuesta se guarda en este trabajo y puedes hacer más preguntas. | Plan oder Foto wählen und Claude sagen, was du willst. Die Antwort wird gespeichert, Nachfragen gehen. | Sieekj een Plaun oda Bilt en saj Claude, waut du wellst. De Auntwoat woat jespoat, du kaunst noch mea froage.
only PDFs and pictures can be attached | solo se pueden adjuntar PDFs e imágenes | nur PDFs und Bilder können angehängt werden | bloos PDFs en Bilda kjenne aunjehonge woare
Products / Materials | Productos / materiales | Produkte / Material | Produkte / Material
Pick the product | Elige el producto | Produkt wählen | Produkt utsieekje
Type the selling price | Escribe el precio de venta | Verkaufspreis eingeben | Vekoopspries enschriewe
Totals | Totales | Summen | Summe
Subcontractor Total | Total de subcontratistas | Summe Subunternehmer | Summ Subunternehma
Bid | Cotización | Angebot | Aunjebot
Next: build the bid › | Siguiente: armar la cotización › | Weiter: Angebot erstellen › | Wieda: Aunjebot moake ›
Labor | Mano de obra | Arbeit | Oabeit
Materials markup | Margen de materiales | Materialaufschlag | Material-Opschlach
Fuel | Combustible | Sprit | Sprit
Fuel charge | Cargo por combustible | Spritkosten | Sprit-Kost
Delivery fee | Cargo de entrega | Liefergebühr | Lewa-Jebia
Permit fee | Costo de permiso | Genehmigungsgebühr | Permit-Jebia
Permits / fees | Permisos / cuotas | Genehmigungen / Gebühren | Permits / Jebiare
Disposal / dumpster | Desecho / contenedor | Entsorgung / Container | Wajchschmiete / Container
General conditions / supervision | Condiciones generales / supervisión | Baustellengemeinkosten / Aufsicht | Aulgemeen / Oppsecht
Other / adjustment | Otro / ajuste | Sonstiges / Anpassung | Aundret / Endrunk
Tools | Herramientas | Werkzeug | Werkjtiej
Cleanup | Limpieza | Aufräumen | Oppräume
# default trades
Framing | Armado | Rohbau | Framing
Drywall | Tablaroca | Trockenbau | Drywall
Electrician | Electricista | Elektriker | Elektrika
Plumber | Plomero | Klempner | Plumma
Roofing | Techado | Dach | Dak
Concrete | Concreto | Beton | Beton
Dirt work | Movimiento de tierra | Erdarbeiten | Ieedoabeit
Painting | Pintura | Malerarbeiten | Aunstriek
Welder | Soldador | Schweißer | Schwiessa
Fabricator | Fabricante | Metallbauer | Fabrikaunt
Fitter | Ajustador | Monteur | Monteua
Machinist | Maquinista | Zerspaner | Maschinist
Assembly | Ensamble | Montage | Toopsetle
Sandblasting | Sandblasteo | Sandstrahlen | Saundstrohle
Saw / Cutting | Sierra / corte | Säge / Zuschnitt | Seaj / Schniede
Grinding / Finishing | Esmerilado / acabado | Schleifen / Finish | Schliepe / Ferdichmoake
Paint / Powder coat | Pintura / pintura en polvo | Lack / Pulverbeschichtung | Farw / Pulvabeschichtunk
QC / Inspection | Control de calidad / inspección | QS / Prüfung | Nohkjikje
Delivery / Install | Entrega / instalación | Lieferung / Montage | Lewre / Enboue
# ShopFloorPOS build sheet
Order Builder | Armar orden | Auftrag erstellen | Oabeit toopstalle
Close without saving the Order Builder? | ¿Cerrar sin guardar el armado de la orden? | Ohne Speichern schließen? | Oohne spoare toomoake?
Build sheet | Hoja de fabricación | Baublatt | Bou-Zeddel
Shop sheet · #{a} | Hoja de taller · #{a} | Werkstattblatt · #{a} | Werkstä-Zeddel · #{a}
Price this order: materials, labor by phase, prebuilt products, outside work | Precio de esta orden: materiales, mano de obra por fase, productos prefabricados, trabajo externo | Diesen Auftrag kalkulieren: Material, Arbeit je Phase, Fertigprodukte, Fremdarbeit | Pries fa dise Oabeit: Material, Oabeit je Phase, fertich jekofte Produkte, Oabeit von buta
🔩 Materials | 🔩 Materiales | 🔩 Material | 🔩 Material
🛠 Labor | 🛠 Mano de obra | 🛠 Arbeit | 🛠 Oabeit
📦 Prebuilt products | 📦 Productos prefabricados | 📦 Fertigprodukte | 📦 Fertich jekofte Produkte
🚚 Outside work & extras | 🚚 Trabajo externo y extras | 🚚 Fremdarbeit & Extras | 🚚 Oabeit von buta & Extras
♻ Scrap & repurposed | ♻ Sobrantes y reutilizado | ♻ Reste & wiederverwendet | ♻ Räst & wada jebrukt
Steel, sheet, hardware from your products — your cost + the markup % | Acero, lámina, herrajes de tus productos — tu costo + el % de margen | Stahl, Blech, Kleinteile aus deinen Produkten – deine Kosten + Aufschlag % | Stol, Bläkj, Kleenkroom von diene Produkte – dien Kost + Opschlach %
Estimated hours for each phase × that phase's rate | Horas estimadas por fase × la tarifa de esa fase | Geschätzte Stunden je Phase × Satz der Phase | Jeschätzte Stunde je Phase × dee Phase äa Pries
Finished items from the shelf, at their selling price | Artículos terminados del estante, a su precio de venta | Fertige Artikel aus dem Regal zum Verkaufspreis | Ferdje Stekja vom Rejaal, fa äaren Vekoopspries
Powder coat sent out, delivery, permits… your cost + markup | Pintura en polvo externa, entrega, permisos… tu costo + margen | Pulverbeschichtung extern, Lieferung, Genehmigungen… deine Kosten + Aufschlag | Pulvabeschichtunk von buta, Lewrunk, Permits… dien Kost + Opschlach
Drops, offcuts and salvage — type what it is and what it's worth to you ($0 is fine). Not taken from inventory. | Sobrantes y recortes — escribe qué es y cuánto vale para ti ($0 está bien). No se saca del inventario. | Reste und Verschnitt – schreib, was es ist und was es dir wert ist ($0 geht). Nicht aus dem Lager. | Räst en Afschnitte – schriew, waut et es en waut et die wieet es ($0 jeit uk). Nich ut dem Laja.
Materials, scrap, labor and outside work for this build | Materiales, sobrantes, mano de obra y trabajo externo de esta fabricación | Material, Reste, Arbeit und Fremdarbeit für diesen Bau | Material, Räst, Oabeit en Oabeit von buta fa dise Bou
Finished and added to inventory. | Terminado y agregado al inventario. | Fertig und ins Lager gebucht. | Ferdich en en daut Laja jedone.
added to inventory | agregado al inventario | ins Lager gebucht | en daut Laja jedone
Finished at quoted price | Terminado al precio cotizado | Zum Angebotspreis abgeschlossen | Fa dän aunjebodne Pries aufjeschlote
Whole order | Toda la orden | Ganzer Auftrag | De gaunze Oabeit
👷 Assigned | 👷 Asignado | 👷 Zugeteilt | 👷 Toojedeelt
the first phase | la primera fase | die erste Phase | de easchte Phase
e.g. Pipe gate 12ft | p. ej. Portón de tubo 12ft | z. B. Rohrtor 12ft | t. B. Roah-Häakj 12ft
Order price now | Precio de la orden ahora | Auftragspreis jetzt | Oabeitspries nu
Quoted price now | Precio cotizado ahora | Angebotspreis jetzt | Aunjebodna Pries nu
# placeholders that are examples
e.g. Miller Remodel | p. ej. Remodelación Miller | z. B. Umbau Miller | t. B. Miller Umbou
e.g. Kitchen & Bath | p. ej. Cocina y baño | z. B. Küche & Bad | t. B. Kjäakj & Bod
e.g. Crew 1 | p. ej. Cuadrilla 1 | z. B. Mannschaft 1 | t. B. Crew 1
e.g. Plumber | p. ej. Plomero | z. B. Klempner | t. B. Plumma
e.g. Mike's Plumbing | p. ej. Plomería de Mike | z. B. Mikes Sanitär | t. B. Mike sien Plumbing
e.g. Rough-in Tuesday, finish after drywall | p. ej. Instalación el martes, terminar después de la tablaroca | z. B. Rohinstallation Dienstag, Rest nach Trockenbau | t. B. Rough-in Dinsdach, ferdich no Drywall
e.g. Gate code 4512. Use the side entrance. Customer's dog is in the back yard. Rough-in inspection Thursday 9am. | p. ej. Código del portón 4512. Usa la entrada lateral. El perro del cliente está en el patio. Inspección el jueves 9am. | z. B. Torcode 4512. Seiteneingang nehmen. Hund im Garten. Abnahme Donnerstag 9 Uhr. | t. B. Häakj-Code 4512. Brukj dän Sied-Enjaunk. De Hunt es hinjrem Hus. Inspektion Donnadach 9 Ua.
e.g. Customer added 6 recessed lights in the kitchen | p. ej. El cliente agregó 6 lámparas empotradas en la cocina | z. B. Kunde will 6 Einbauleuchten in der Küche | t. B. Kunde wel 6 Enbou-Lampe en de Kjäakj
e.g. Change order: extra outlet | p. ej. Orden de cambio: contacto extra | z. B. Änderung: extra Steckdose | t. B. Endrunk: extra Steckdos
e.g. Emergency service call, customer approved by phone | p. ej. Servicio de emergencia, aprobado por teléfono | z. B. Notdienst, Kunde hat telefonisch zugestimmt | t. B. Notfaul, Kunde haft oppem Telefon Jo jesajcht
e.g. How many sheets of drywall for the addition? Walls are 9 ft. | p. ej. ¿Cuántas hojas de tablaroca para la ampliación? Las paredes son de 9 ft. | z. B. Wie viele Gipsplatten für den Anbau? Wände sind 9 ft. | t. B. Woo fäl Drywall-Plote fa daut Aunbou? Wäng sent 9 ft.
e.g. Now do the same for the garage | p. ej. Ahora haz lo mismo para la cochera | z. B. Jetzt das Gleiche für die Garage | t. B. Nu daut seemie fa de Garage
e.g. Tack up Tuesday, finish weld after fit-up | p. ej. Puntear el martes, soldar después de ajustar | z. B. Dienstag heften, fertig schweißen nach Anpassen | t. B. Dinsdach heft, ferdich schwiesse no daut Aunpaste
e.g. Mike's Welding | p. ej. Soldadura de Mike | z. B. Mikes Schweißerei | t. B. Mike sien Welding
Add a | Agrega un | Füge eine | Doo eene
backup email | correo de respaldo | Ersatz-E-Mail | Ersatz-E-Mail
so you can get back in if you forget your password or lose your email. | para que puedas entrar si olvidas tu contraseña o pierdes tu correo. | hinzu, damit du wieder reinkommst, wenn du Passwort oder E-Mail verlierst. | dootoo, dan kaunst du wada nenkome, wan du Passwuat oda E-Mail velierst.
Add it now | Agregarlo ahora | Jetzt hinzufügen | Nu dootune
Balance after | Saldo después | Rest danach | Rest donoh
Closed | Cerrado | Abgeschlossen | Aufjeschlote
Payments ({a}) | Pagos ({a}) | Zahlungen ({a}) | Betoolunge ({a})
Plans, photos & estimates | Planos, fotos y estimados | Pläne, Fotos & Schätzungen | Plaun, Bilda & Schätzunge
Plans, photos & estimates ({a}) | Planos, fotos y estimados ({a}) | Pläne, Fotos & Schätzungen ({a}) | Plaun, Bilda & Schätzunge ({a})
Sales tax {a} | Impuesto {a} | Umsatzsteuer {a} | Stia {a}
This payment | Este pago | Diese Zahlung | Dise Betoolunk
Working | Trabajando | Läuft | Jeit
change | cambiar | ändern | endre
Finish job #{a} | Terminar trabajo #{a} | Auftrag #{a} fertigstellen | Oabeit #{a} ferdich moake
Finish order #{a} | Terminar orden #{a} | Auftrag #{a} fertigstellen | Oabeit #{a} ferdich moake
e.g. Smaller than projected | p. ej. Más chico de lo previsto | z. B. Kleiner als geplant | t. B. Kjleena aus jeplaunt
The discount comes off the final amount. Jobs move one column at a time — the job can be closed from the column just before the last one. | El descuento se resta del monto final. Los trabajos avanzan una columna a la vez; se puede cerrar desde la columna antes de la última. | Der Rabatt wird vom Endbetrag abgezogen. Aufträge rücken eine Spalte weiter – abschließen ab der vorletzten Spalte. | De Rabatt jeit von de Enjsumm af. Oabeit jeit eene Spolt opp eemol – aufschlute von de väalatzte Spolt.
for you to check. Voice moves happen right away but stay | para que los revises. Los movimientos por voz pasan de inmediato pero quedan | zum Prüfen. Sprach-Verschiebungen passieren sofort, bleiben aber | toom nohkjikje. Stemm-Schuwe passiere gliek, bliewe oba
highlighted | resaltados | markiert | jemoakt
until someone confirms them. ✨ Claude is on, so any wording works. | hasta que alguien los confirme. ✨ Claude está activado, así que cualquier forma de decirlo sirve. | bis jemand sie bestätigt. ✨ Claude ist an, jede Formulierung geht. | bat eena se bestätjt. ✨ Claude es aun, du kaunst et saje soo aus du wellst.
until someone confirms them. | hasta que alguien los confirme. | bis jemand sie bestätigt. | bat eena se bestätjt.
Each person gets their own voice link. They call in new jobs ("New job for Tom Miller, rebuild the back deck, about 4800"), move jobs ("Move 1024 to framing"), ask "Where's 1024?", have a ticket read to them ("Read me 1024") or add notes ("Add a note to that job, gate code 4410"). While a job is still in Called in they can fix its price, phone, address or customer by voice. New jobs land in | Cada persona tiene su propio enlace de voz. Llaman trabajos nuevos ("Nuevo trabajo para Tom Miller, reconstruir la terraza, unos 4800"), mueven trabajos ("Mover 1024 a armado"), preguntan "¿Dónde está 1024?", piden que les lean un trabajo ("Léeme 1024") o agregan notas ("Agrega una nota a ese trabajo, código 4410"). Mientras un trabajo siga en Llamados pueden corregir precio, teléfono, dirección o cliente por voz. Los trabajos nuevos caen en | Jede Person bekommt ihren eigenen Sprach-Link. Sie melden neue Aufträge („Neuer Auftrag für Tom Miller, Terrasse neu bauen, etwa 4800“), verschieben („1024 nach Rohbau“), fragen „Wo ist 1024?“, lassen sich einen Auftrag vorlesen („Lies mir 1024 vor“) oder machen Notizen („Notiz zu diesem Auftrag, Torcode 4410“). Solange ein Auftrag noch in Gemeldet ist, können sie Preis, Telefon, Adresse oder Kunde ändern. Neue Aufträge landen in | Jieda Mensch kjrijt sien eajnet Stemm-Link. Dee melde niee Oabeit aun („Niee Oabeit fa Tom Miller, de Veranda nieet boue, ohngefea 4800“), schuwe Oabeit („1024 no Framing“), froage „Wo es 1024?“, loate sikj ne Oabeit väaläse („Les mie 1024 väa“) oda moake Notize („Notiz to dise Oabeit, Häakj-Code 4410“). Soo lang ne Oabeit noch en Aunjemeldt es, kjenne se Pries, Telefon, Adress oda Kunde endre. Niee Oabeit lande en
On the job now: {a} | En el trabajo ahora: {a} | Jetzt am Auftrag: {a} | Nu bie de Oabeit: {a}
Total: {a} | Total: {a} | Gesamt: {a} | Aules: {a}
: make a product for inventory, no customer | : hacer un producto para inventario, sin cliente | : ein Produkt fürs Lager, kein Kunde | : een Produkt fa daut Laja, kjeen Kunde
Welded frames | Marcos soldados | Geschweißte Rahmen | Jeschwiesste Rohme
Nobody assigned yet. Use ＋ Assign to put someone from your shop team on it. | Nadie asignado todavía. Usa ＋ Asignar para poner a alguien de tu equipo de taller. | Noch niemand zugeteilt. Mit ＋ Zuteilen jemanden aus dem Werkstatt-Team einteilen. | Noch kjeenem toojedeelt. Brukj ＋ Toodeele, om eenem ut dien Werkstä-Mannschaft drauntosetle.
page first, with their job title and what they do. | primero, con su puesto y lo que hacen. | an, mit Berufsbezeichnung und was sie machen. | eascht, met äare Oabeit en waut se doone.
🧮 Order Builder | 🧮 Armar orden | 🧮 Auftrag kalkulieren | 🧮 Oabeit toopstalle
🧮 Build sheet | 🧮 Hoja de fabricación | 🧮 Baublatt | 🧮 Bou-Zeddel
`;
  // ---- the rest: patterns and the swapper ----
  const IDX = { es: 1, de: 2, pdt: 3 };
  const exact = new Map(); const pats = [];
  RAW.split('\n').forEach((line) => {
    if (!line.trim() || line.startsWith('#')) return;
    const parts = line.split(' | ').map((x) => x.trim());
    if (parts.length !== 4) return;
    if (/\{[a-z]\}/.test(parts[0])) {
      const names = [];
      const re = new RegExp('^' + parts[0].replace(/[.*+?^$()[\]\\|]/g, '\\$&').replace(/\{([a-z])\}/g, (m, k) => { names.push(k); return '(.+?)'; }).replace(/\\\{/g, '{') + '$');
      pats.push({ re, names, row: parts });
    } else exact.set(parts[0], parts);
  });
  window.I18N_BOARD_SIZE = exact.size + pats.length;
  function tr(s, lang) {
    if (!s || lang === 'en') return null;
    const i = IDX[lang]; const k = s.replace(/\s+/g, ' ').trim(); if (!k) return null;
    const e = exact.get(k); if (e) return e[i];
    for (const p of pats) {
      const m = k.match(p.re); if (!m) continue;
      let out = p.row[i]; p.names.forEach((n, j) => { out = out.split('{' + n + '}').join(exact.has(m[j + 1]) ? exact.get(m[j + 1])[i] : m[j + 1]); });
      return out;
    }
    return null;
  }
  // Swap every board word on screen, now and whenever the board redraws or a dialog opens.
  // Skips what people type (inputs, text boxes) and job text (data-tx, done by Claude through I18N.translatePage).
  const SKIP = 'script,style,textarea,input,[data-tx],.notranslate,code,pre';
  function start(opts) {
    const lang = window.I18N ? I18N.lang : 'en';
    if (lang === 'en') return;
    const fixText = (n) => {
      const v = n.nodeValue; if (!v || !/[A-Za-z]/.test(v)) return;
      const p = n.parentElement; if (!p || p.closest(SKIP)) return;
      const out = tr(v, lang); if (out == null) return;
      const t = v.trim(); if (out === t) return;
      n.nodeValue = v.replace(t, out);
    };
    const ATTRS = ['placeholder', 'title', 'aria-label'];
    const fixEl = (el) => {
      if (el.closest && el.closest('script,style,[data-tx],.notranslate')) return;
      for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v) { const o = tr(v, lang); if (o != null && o !== v) el.setAttribute(a, o); } }
      if (el.tagName === 'INPUT' && /^(button|submit)$/i.test(el.type) && el.value) { const o = tr(el.value, lang); if (o != null) el.value = o; }
    };
    const walk = (root) => {
      if (root.nodeType === 3) return fixText(root);
      if (root.nodeType !== 1) return;
      fixEl(root);
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n; while ((n = w.nextNode())) { if (n.nodeType === 3) fixText(n); else fixEl(n); }
    };
    let txTimer = null;
    const jobText = () => { clearTimeout(txTimer); txTimer = setTimeout(() => I18N.translatePage(document.body, opts.url, { bar: false }), 60); };
    walk(document.body); if (opts.url) jobText();
    new MutationObserver((list) => {
      let tx = false;
      for (const m of list) {
        if (m.type === 'characterData') fixText(m.target);
        else if (m.type === 'attributes') fixEl(m.target);
        else m.addedNodes.forEach((n) => { walk(n); if (n.nodeType === 1 && (n.matches('[data-tx]') || n.querySelector('[data-tx]'))) tx = true; });
      }
      if (tx && opts.url) jobText();
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    // pop-up questions and messages
    const wrap = (fn) => function (msg, ...rest) { const m = String(msg == null ? '' : msg); const o = tr(m, lang) || m.split('\n').map((x) => tr(x, lang) || x).join('\n'); return fn.call(window, o, ...rest); };
    window.confirm = wrap(window.confirm); window.alert = wrap(window.alert); window.prompt = wrap(window.prompt);
  }
  window.I18N_BOARD = { tr, start };
}());
