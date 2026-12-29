# Pegaso_Ass_Cult
Di seguito i passaggi per eseguire il progetto:
1) aprire il link github con il proprio account github e premere su CODE esuccessivamente creare un nuovo codespace cliccando sul tasto + nell'area codespaces.
2) si aprirà l'edito di codespaces in una nuova finestra
3) verrà chiesto se si considera attendibile la cartella. Cliccare su gestiscr e poi su considera attendibile.
4) installare MariaDB (solo per la prima esecuzione) con il seguente comando: sudo apt update && sudo apt install -y mariadb-server 
5) avviare il servizio con il seguente comando: sudo service mariadb start
6) importare il databse con il seguente comando: sudo mysql < database.sql
7) per verificare che l'importazione è avvenuta con successo eseguire il seguente comando: mysql -u admin_museo -p museo_db -e "SHOW TABLES;".
   Verrà chiesta la password dell'utente admin che è presente sia nel file .env (DB_PASSWORD) oppure nel file database.sql alla riga 28.
   Se vengono mostrate le 6 tabelle del database l'importazione è andata a buon fine.
8) installare le dipendenze con il comando: npm install