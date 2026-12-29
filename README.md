# xPutignano
Applicazione web per la prenotazione di esperienze culturali a Putignano.
Di seguito i passaggi per eseguire il progetto in un Codespaces di GitHub:
1) Aprire il link della repository con il proprio account GitHub, premere su "CODE" e successivamente creare un nuovo Codespace cliccando sul tasto "+" nell'area Codespaces.
2) Si aprirà l'editor di Codespaces in una nuova finestra
3) Se viene chiesto se si considera attendibile la cartella, cliccare su "Gestisci" e poi su "Considera attendibile".
4) Installare MariaDB (solo per la prima esecuzione) con il seguente comando: 
```bash
sudo apt update && sudo apt install -y mariadb-server 
```
5) Avviare il servizio con il seguente comando: 
```bash
sudo service mariadb start
```
6) Importare il database con il seguente comando: 
```bash
sudo mysql < database.sql
```
7) Per verificare che l'importazione sia avvenuta con successo eseguire il seguente comando: 
```bash
mysql -u admin_museo -p museo_db -e "SHOW TABLES;"
```
   Verrà chiesta la password dell'utente admin che è presente sia nel file .env (DB_PASSWORD) oppure nel file database.sql alla riga 28.
   Se vengono mostrate le 6 tabelle del database nel terminale l'importazione è andata a buon fine.

8) Installare le dipendenze con il comando: 
```bash
npm install
```
   Eventuali avvisi su 'bcrypt' sono normali e non impediscono il funzionamento dell'applicazione.

9) Avviare il server con il comando: 
```bash
node server.js
```
   Si aprirà un pop-up in basso a destra con un messaggio: "L'applicazione in esecuzione sulla porta 3000 è disponibile.", cliccare su Apri nel browser per avviare l'applicazione.
   Se non dovesse comparire accedere alla scheda "Porte" e cliccare sull'icona del browser affianco alla porta 3000.

## Account di prova
- Account Amministratore: e-mail 'test@test.it', password 'test1test2'
- Eventuali altri account possono essere creati dalla pagina di registrazione.

## Successivi avvii
Se si vuole avviare il progetto nuovamente, successivamente al primo avvio, eseguire i comandi al punto 5 e 9 in quest'ordine dopo aver fatto l'accesso al Codespace creato in precedenza.