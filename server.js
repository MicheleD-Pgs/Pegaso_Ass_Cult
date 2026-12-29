require('dotenv').config();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

//configurazione dello storage per il salvataggio delle immagini
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        //qui imposto il salvataggio delle immagini nella cartella public/images
        cb(null, path.join(__dirname, 'public/images'));
    },
    filename: function (req, file, cb) {
        /*dato che verranno caricate più immagini per evitare che vengano caricate 2 immagini con lo 
        stesso nome, creo un suffisso per il nome del file univoco utilizzando la data di caricamento
        con un numero generato casualmente dalla funzione Math.random
        Così evito che se due utenti carichino un file nello stesso momento si generino 2 file con stesso nome*/
        const suffisso = Date.now() + Math.round(Math.random() * 1E9);
        //con esso genero il nome univoco del file
        cb(null, file.fieldname + '-' + suffisso + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });


//Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

//Creazione di un pool di connessione al db in modo da gestire connessioni multiple
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

//middleware utilizzato per controllare che l'utente che fa la richiesta sia un utente loggato e non anonimo
//questo perchè le API REST sono stateless e non mantengono quindi una memoria delle sessioni
function verificaToken(req, res, next) {
    //leggo l'intestazione HTTP authorizathion che ha formato "Bearer token" e ne estraggo il token 
    const authHeader = req.headers['authorization'];
    //controllo authHeader esista e dopo faccio lo split ottenendo il token, 
    //in questo modo evito di fare lo split su una variabile con valore undefined o stringa vuota
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Accesso negato. Fai nuovamente il login' });
    }
    //verifico che il token non sia scaduto o se per caso è stato modificato ricalcolando 
    // la firma con la chiave segreta del server con jwt.verify
    try {        
        req.utente = jwt.verify(token, JWT_SECRET);
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Sessione scaduta o token non valido' });
    }
}

//middleware utilizzato per controllare, dopo che siamo sicuri che l'utente è stato validato e che questo sia un admin
//in questo modo evito che un qualsiasi utente loggato acceda alle aree riservate agli utenti admin
function verificaAdmin(req, res, next) {
    if (req.utente.ruolo !== 'admin') {
        return res.status(403).json({ error: 'Non hai i permessi per accedere. Area riservata' });
    }
    next();
}


// Controller per le esperienze/eventi
class EsperienzeController {
    //costruttore
    constructor(db){
        this.db=db;
    }
    //metodo per la crezione di una nuova esperienza
    async creaNuovaEsperienza(req, res) {
        try {
            //faccio un primo controllo per vedere se l'immagine è stata caricata
            if (!req.file) {
                return res.status(400).json({ error: `L'immagine non è stata caricata` });
            }
            const { luogo_nuovo,luogo_esistente, titolo, descrizione, data_inizio, data_fine, indirizzo, telefono } = req.body;
            const immagine = req.file.filename;
            //avendo inserito due modi diversi per il caricamento del luogo (se già presente con la select, se nuovo con la textbox)
            //devo controllare quale dei due è stato usato e di conseguenza quale caricare nel db
            // lo faccio usando un operatore ternario che inserisce nella variabile luogo il valore compilato dei 2 
            const luogo=(luogo_nuovo && luogo_nuovo.trim() !== '') ? luogo_nuovo.trim() : luogo_esistente;
            //controllo anche che tutti i campi siano stati compilati
            if (!luogo || !titolo || !descrizione || !data_inizio || !data_fine || !indirizzo || !telefono) {
                return res.status(400).json({ error: `Tutti i campi sono obbligatori` });
            }
            //se tutto è ok procedo al caricamento dei dati in db
            //per prima cosa inserisco il luogo
            const [result]=await this.db.query(
                `INSERT INTO esperienze (luogo,titolo,descrizione,immagine_luogo,indirizzo,telefono)
                VALUES (?,?,?,?,?,?)`,
                [luogo, titolo, descrizione, immagine, indirizzo, telefono]
            );
            //recuper l'id della riga appena creata da utilizzare per gli inserimenti degli orari
            const idEsperienza=result.insertId;
            //con un ciclo recupero tutti gli orari inseriti dall'utente, grazie al fatto di aver nominato in maniera simile tutti i campi degli orari
            //se non ci sono orari inseriti non inserisco la riga per segnalare che in quel giorno o fascia oraria l'attività è chiusa
            for(let day=1;day<8;day++){
                const matStart=req.body[`mat-start-${day}`];
                const matEnd=req.body[`mat-end-${day}`];
                const pomStart=req.body[`pom-start-${day}`];
                const pomEnd=req.body[`pom-end-${day}`];  
                //inserisco la riga in db se sono compilati data inizio/fine di mattina e/o pomeriggio          
                if(matStart && matEnd){
                    await this.db.query(
                        `INSERT INTO esperienze_orari (esperienza_id,giorno_settimana,ora_inizio,ora_fine,data_inizio_validita,data_fine_validita)
                        VALUES (?,?,?,?,?,?)`,
                        [idEsperienza, day, matStart, matEnd, data_inizio, data_fine]
                    ); 
                }
                if(pomStart && pomEnd){
                    await this.db.query(
                        `INSERT INTO esperienze_orari (esperienza_id,giorno_settimana,ora_inizio,ora_fine,data_inizio_validita,data_fine_validita)
                        VALUES (?,?,?,?,?,?)`,
                        [idEsperienza, day, pomStart, pomEnd, data_inizio, data_fine]
                    ); 
                }
            }
            res.status(201).json({ messaggio: 'Nuova esperienza creata correttamente' });
        } catch (error) {
            console.error('Errore nel caricamento della esperienza:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto' });

        }
    }
    //semplice metodo per recuperare l'elenco di tutte le esperienze presenti in db
    async getEsperienze(req, res) {
        try {
            const [rows] = await this.db.query('SELECT * FROM esperienze ORDER BY id DESC');
            res.json(rows);
        } catch (error) {
            console.error('Errore nel recupero delle esperienze:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto' });
        }
    }
    //recupera i dati di dettaglio dell'esperienza selezionata dall'operatore
    async getEsperienzaById(req, res) {
        try {
            const {id}=req.params;
            const [rows] = await this.db.query('SELECT * FROM esperienze WHERE id=?', [id]);
            if(rows.length===0){
                return res.status(404).json({ error: 'Esperienza non trovata' });
            }
            res.json(rows[0]);
        } catch (error) {
            console.error('Errore nel recupero del dettaglio esperienza:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto' });
        }
    }
    //aggiorna i dati di dettaglio dell'esperienza nel db con i nuovi dati inseriti dall'operatore
    async updateEsperienza(req, res) {
        try {
            //recuper l'id e i dati del form
            const {id}=req.params;
            const {luogo, titolo, descrizione, indirizzo, telefono}=req.body;
            //controllo che siano tutti compilati
            if(!luogo || !titolo || !descrizione || !indirizzo || ! telefono){
                return res.status(400).json({error:'Tutti i campi sono obbligatori'});
            }
            //a seconda se l'utente voglia modificare o meno il file di copertina dell'esperienza faccio un diverso UPDATE dell'esperienza
            //con modifica del nome del file se questo viene caricato e senza se non c'è un file caricato
            if(req.file){
                await this.db.query(`UPDATE esperienze SET luogo=?, titolo=?, descrizione=?, indirizzo=?, telefono=?, immagine_luogo=? WHERE id=?`,
                    [luogo, titolo, descrizione, indirizzo,telefono, req.file.filename, id]
                );
            }else{
                await this.db.query(`UPDATE esperienze SET luogo=?, titolo=?, descrizione=?, indirizzo=?, telefono=? WHERE id=?`,
                    [luogo, titolo, descrizione,indirizzo, telefono, id]
                );
            }            
            res.json({messaggio: 'Esperienza aggiornata correttamente'});
        } catch (error) {
            console.error('Errore naggiornamento esperienza:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto' });
        }
    }  
    //recupera gli orari della esperienza selezionata dall'operatore 
    async getOrariEsperienza(req, res){
        try {
            const {id}=req.params;
            //grazie all'id posso andare a selezionare tutti i periodi relativi all'esperienza scelta
            //con il DATE_FORMAT sistemo già la date nel formato compatibile con i campi date della form
            //ordino i risultati in modo tale da averli ordinati già per periodi, giorni e orari
            const [orari]=await this.db.query(`SELECT id,esperienza_id, giorno_settimana, ora_inizio,ora_fine, DATE_FORMAT(data_inizio_validita, '%Y-%m-%d') AS data_inizio_validita,DATE_FORMAT(data_fine_validita, '%Y-%m-%d') AS data_fine_validita
                FROM esperienze_orari WHERE esperienza_id=? ORDER BY data_inizio_validita ASC,giorno_settimana ASC, ora_inizio ASC`,[id]);
            res.json(orari);
        } catch (error) {
            console.error('Errore recupero orari:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto' });
        }
    }  
    //metodo utilizzato per il salvataggio dei periodi e degli orari delle esperienze se modificate o aggiunti di nuovi
    async salvaOrariEsperienza(req, res){
        try {
            const {id}=req.params;
            const {data_inizio,data_fine,vecchia_data_inizio,vecchia_data_fine}=req.body;
            if(!data_inizio || !data_fine){
                return res.status(400).json({ error: 'Data di inizio e fine sono obbligatorie' });
            }
            if(data_inizio > data_fine){
                return res.status(400).json({ error: 'Data di inizio deve essere minore della data di fine' });
            }
            //voglio evitare che un utente inseriscaper una o più date due orari differenti per evitare di complicare ulteriormente la gestione dei periodi
            //quindi controllo se il periodo inserito si sovrappone ad un altro già esistente
            //tengo conto del fatto che sia un nuovo periodo o una modifica. Se è una modifica devo escludere dal controllo il periodo che sto modificando
            //quindi creo prima una stringa con la prima parte della questy e se nel caso è una modifica aggiungo alla condizione di selezione la parte per escludere il periodo che sto elaboorando
            //essendo i parametri inseriti in un array semplicemente aggiungo gli altri 2 parametri con un push nell'array per aggiungerli in coda
            let checkSovrapposizione=`SELECT id FROM esperienze_orari WHERE esperienza_id=? AND data_inizio_validita<=? AND data_fine_validita>=?`;
            const parametri=[id, data_fine, data_inizio];
            if(vecchia_data_fine && vecchia_data_inizio){
                checkSovrapposizione+=` AND NOT (data_inizio_validita =? AND data_fine_validita=?)`;
                parametri.push(vecchia_data_inizio,vecchia_data_fine);
            }
            //se la query di selezione restituisce risultati allora vuol dire che ci sono dei periodi che si sovrappongono e quindi blocco l'inserimento
            const [sovrapposizioni]=await this.db.query(checkSovrapposizione, parametri);
            if(sovrapposizioni.length>0){
                return res.status(400).json({ error: 'Tutte o alcune date inserite per questo periodo sono già presenti in un altro periodo esistente'});
            }
            //dato che questo metodo viene usato sia per il caricamento di un nuovo periodo e sia per la modifica di uno esistente
            //nel caso sia una modifica elimino i record esistenti dal database, così ho solo un ciclo sia se devo modificare un periodo e sia se devo inserirlo
            //altrimenti avre dovuto creare un ciclo con una query di update per la modifica ed uno di insert per l'inserimento di un nuovo perido
            if(vecchia_data_fine && vecchia_data_inizio){
                await this.db.query(`DELETE FROM esperienze_orari WHERE esperienza_id=? AND data_inizio_validita=? and data_fine_validita=?`,[id, vecchia_data_inizio, vecchia_data_fine]);
            }
            //con questo ciclo vado a salvare tutti gli orari inseriti dall'utente per il periodo selezionato o per un nuovo periodo
             for(let day=1;day<8;day++){
                const matStart=req.body[`edit-mat-start-${day}`];
                const matEnd=req.body[`edit-mat-end-${day}`];
                const pomStart=req.body[`edit-pom-start-${day}`];
                const pomEnd=req.body[`edit-pom-end-${day}`];            
                if(matStart && matEnd){
                    await this.db.query(
                        `INSERT INTO esperienze_orari (esperienza_id,giorno_settimana,ora_inizio,ora_fine,data_inizio_validita,data_fine_validita)
                        VALUES (?,?,?,?,?,?)`,
                        [id, day, matStart, matEnd, data_inizio, data_fine]
                    ); 
                }
                if(pomStart && pomEnd){
                    await this.db.query(
                        `INSERT INTO esperienze_orari (esperienza_id,giorno_settimana,ora_inizio,ora_fine,data_inizio_validita,data_fine_validita)
                        VALUES (?,?,?,?,?,?)`,
                        [id, day, pomStart, pomEnd, data_inizio, data_fine]
                    ); 
                }
            }
            res.json({messaggio:'Orari esperienza salvati correttamente'})
        } catch (error) {
            console.error('Errore salvataggio orari:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto' });
        }
    }
    //metodo utilizzato per caricare i dati nella select dei luoghi nel form dell'inserimento nuova esperienza (id=inserimentoNuovaEsperienzaForm in dashboardAdmin.html)
    //con una semplice query di selezione estraggo tutti i luoghi unici con l'aiuto della clausola DISTINCT
    async getLuoghi(req, res){
        try {
            const [luoghi]=await this.db.query('SELECT DISTINCT luogo FROM esperienze ORDER BY luogo ASC');
            res.json(luoghi);
        } catch (error) {
            console.error('Errore nel recupero dei luoghi:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto' });
        }
    }
}


// Controller Utenti
class UtentiController {
    //costruttore
    constructor(db){
        this.db=db;
    }
    //metodo per l'autenticazione
    async login(req, res) {
        const { email, password } = req.body;

        //controllo per verificare che i dati siano inseriti entrambi altrimenti blocco
        if (!email || !password) {
            return res.status(400).json({ error: 'Compila tutti i campi!' });
        }
        //se i dati sono inseriti cerco l'utente nel db
        try {
            const [users] = await this.db.query('SELECT * FROM utenti WHERE email = ?', [email]);

            //se lo trovo termino l'esecizione altrimenti controllo la correttezza della password
            if (users.length === 0) {
                return res.status(400).json({ error: 'Le credenziali inserite non sono valide. Verifica che i dati inseriti siano corretti' });
            }
            const controlloPassword = await bcrypt.compare(password, users[0].password_hash);
            if (!controlloPassword) {
                return res.status(401).json({ error: 'Le credenziali inserite non sono valide. Verifica che i dati inseriti siano corretti' });
            }
            //se tutto ok posso restituire i dati utente e quindi consentire il login firmando il token con JWT_SECRET
            const token = jwt.sign({ id: users[0].id, ruolo: users[0].ruolo }, JWT_SECRET, { expiresIn: '2h' });
            res.json({
                id: users[0].id,
                nome: users[0].nome,
                email: users[0].email,
                ruolo: users[0].ruolo,
                token: token,
                messaggio: 'Login effettuato con successo'
            });

        } catch (error) {
            console.error('Errore durante il login', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }

    //metodo per la registrazione dell'utente
    async registrazione(req, res) {
        const { nome, email, password } = req.body;
        if (!nome || !email || !password) {
            return res.status(400).json({ error: 'Compila tutti i campi!' });
        }
        if (password.length < 8) {
            return res.status(400).json({ error: 'La password deve contenere almeno 8 caratteri' });
        }
        try {
            //genero la versione criptata della password e procedo ad inserire i dati nel db controllando contestualmente che la e-mail non sia già presente nel db
            //se già presente blocco la registrazione dell'utente
            const hashedPassword = await bcrypt.hash(password, 10); //utilizzo 10 come cost factor in quanto è lo standard consigliato dall' OWASP
            await this.db.query('INSERT INTO utenti (nome, email, password_hash) VALUES (?,?,?)', [nome, email, hashedPassword]);
            res.status(201).json({ messaggio: 'Utente registrato con successo!' });
        } catch (error) {
            //qui nel catch controllo se l'esecuzione della query ha generato un errore per valore duplicato =>la mail è già in uso su un altro account
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Email già in uso!' });
            }
            console.error('Errore in fase di registrazione:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }

    //metodo per l'aggiornamento della password
    async aggiornaPassword(req, res) {
        const { passwordInUso, nuovaPassword } = req.body;
        const id = req.utente.id;
        //faccio un nuovo controllo sui dati inviati in caso si sia verificato qualche problema nel passaggio dei dati da client a server
        //quindi controllo che tutti i campi siano stati compilati
        if (!id || !passwordInUso || !nuovaPassword) {
            return res.status(400).json({ error: 'Compilare tutti i campi' });
        }
        //controllo che la password sia di 8 carcatteri minimo
        if (nuovaPassword.length < 8) {
            return res.status(400).json({ error: 'La password deve contenere almeno 8 caratteri' });
        }
        //procedo quindi all'aggiornamento della password utente
        try {
            //recupero l'utente dal db
            const [user] = await this.db.query('SELECT password_hash FROM utenti WHERE id=?', [id]);
            if (user.length === 0) {
                return res.status(404).json({ error: 'Utente non trovato' });
            }
            //quindi verifico che la password in uso inserita sia quella corretta
            var checkPassword = await bcrypt.compare(passwordInUso, user[0].password_hash);
            if (!checkPassword) {
                return res.status(401).json({ error: 'La password attualmente in uso inserita non è corretta' });
            }
            //controllo che la password inserita sia diversa da quella vecchia
            checkPassword = await bcrypt.compare(nuovaPassword, user[0].password_hash);
            if (checkPassword) {
                return res.status(400).json({ error: 'La nuova password non può coincidere con quella attualmente in uso' });
            }
            //se tutti i controlli sono andati a buon fine posso aggiornare la password dell'utente
            const nuovaPasswordHash = await bcrypt.hash(nuovaPassword, 10);
            await this.db.query('UPDATE utenti SET password_hash=? WHERE id=?', [nuovaPasswordHash, id]);
            res.json({ messaggio: 'Password aggiornata con successo' });
        } catch (error) {
            console.error('Errore in fase di aggiornamento password:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }
    // metodo per l'aggiornamento del nome/cognome utente
    async aggiornaNome(req, res) {
        const { nome } = req.body;
        const id = req.utente.id;
        //faccio un controllo che i dati siano stati compilati
        if (!id || !nome) {
            return res.status(400).json({ error: 'Compilare tutti i campi' });
        }
        try {
            //recupero l'utente dal db
            const [user] = await this.db.query('SELECT password_hash FROM utenti WHERE id=?', [id]);
            if (user.length === 0) {
                return res.status(404).json({ error: 'Utente non trovato' });
            }
            //aggiorno il nome e cognome utente        
            await this.db.query('UPDATE utenti SET nome=? WHERE id=?', [nome, id]);
            res.json({ messaggio: 'Nome e cognome aggiornati con successo' });
        } catch (error) {
            console.error('Errore in fase di aggiornamento nome:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }
    //metodo utilizzato per recuperare l'elenco degli utenti per la gestione nel backend admin
    async recuperaUtenti(req, res) {
        try {
            const [users] = await this.db.query('SELECT id,nome,email FROM utenti ORDER BY nome ASC');
            res.json(users);
        } catch (error) {
            console.error('Errore nel recupero degli utenti:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }

    //metodo utilizzato per recuperare le info riguardati un particolare utente per permettere la gestione del tipo di ruolo da parte di un admin
    async recuperaInfoUtenteSelectAdmin(req, res) {
        const {id} = req.params;
        try {
            const [user] = await this.db.query('SELECT id,nome,email,ruolo FROM utenti WHERE id=?', [id]);
            res.json(user[0]);
        } catch (error) {
            console.error('Errore nel recupero del dettaglio utente:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }
    //metodo utilizzato per il cambio ruolo utente da admin a visitatore e viceversa
    //il metodo riceve in input l'id dell'utente e il nuovo ruolo e lo applica all'utente tramite una query di UPDATE
    async aggiornaRuoloUtente(req, res) {
        const {id, nuovoRuolo} = req.body;
        try {
            await this.db.query('UPDATE utenti SET ruolo=? WHERE id=?', [nuovoRuolo, id]);
            res.json({ messaggio: `Ruolo utente aggiornato a ${nuovoRuolo}` });
        } catch (error) {
            console.error('Errore aggiornamento ruolo utente:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }
}

//Controller catalogo
class CatalogoController{
    //costruttore
    constructor(db){
        this.db=db;
    }
    //metodo che mi permete di recuperare tutto il catalogo delle attività/opere relative ad un esperienza
    async getItemEsperienza(req, res){
        try {
            const {id}=req.params;
            const [items]=await this.db.query('SELECT * FROM catalogo WHERE esperienza_id=? ORDER BY id ASC', [id]);
            res.json(items);
        } catch (error) {
            console.error('Errore nel recupero del catalogo:', error);
            res.status(500).json({error:'Ops qualcosa è andato storto'});
        }
    }
    //metodo per l'inserimento in db di un nuovo item al catalogo dell'esperienza
    async inserisciItemCatalogo(req,res){
        try {
            const {id}=req.params;
            const {titolo,descrizione}=req.body;  
            //controllo che tutti i dati siano compilati          
            if(!req.file || !titolo || ! descrizione ){
                return res.status(400).json({error: 'Tutti i campi sono obbligatori'});
            }
            const immagine=req.file.filename;
            await this.db.query(`INSERT INTO catalogo (esperienza_id,titolo,descrizione,immagine) VALUES (?,?,?,?)`,[id,titolo.trim(),descrizione.trim(), immagine]);
            res.status(201).json({messaggio:'Elemento aggiunto al catalogo'});
        } catch (error) {
            console.error('Errore inserimento elemento nel catalogo:', error);
            res.status(500).json({error:'Ops qualcosa è andato storto'});
        }
    }
}
//controller paer la gestione delle prenotazioni
class PrenotazioniController{
    //costruttore
    constructor(db){
        this.db=db;
    }
    //metodo usato per salvare la prenotazione dell'utente nel db
    async salvaPrenotazione(req, res) {
        const idUtente=req.utente.id;
        //controllo tutti i dati ricevuti sono completi prima di inserirli
        const {id_esperienza, data_visita, ora_visita, numero_biglietti}=req.body;
        if(!id_esperienza || !data_visita || !ora_visita || !numero_biglietti){
            return res.status(400).json({error:'Dati prenotazione non validi'});
        }
        try {
            await this.db.query(`INSERT INTO prenotazioni (id_utente,id_esperienza,data_visita,ora_visita,numero_biglietti) VALUES (?,?,?,?,?)`,[idUtente,id_esperienza,data_visita, ora_visita,numero_biglietti]);
            res.status(201).json({messaggio:'Prenotazione confermata!'});
        } catch (error) {
            console.error('Errore salvataggio prenotazione:', error);
            res.status(500).json({error:'Ops qualcosa è andato storto'});
        }
    }
    //metodo per recuperare tutte le prenotazioni di effettuate da un utente da visualizzare nella sua dashboard
    async getPrenotazioniUtente(req, res){
        try {
            const id=req.utente.id;
            const [prenotazioni]=await this.db.query(`SELECT 
                DATE_FORMAT(prenotazioni.data_visita, '%Y-%m-%d') AS data_visita,
                ora_visita,numero_biglietti, titolo, luogo, voto, prenotazioni.id_esperienza
                 FROM prenotazioni LEFT JOIN esperienze ON prenotazioni.id_esperienza=esperienze.id 
                 LEFT JOIN feedback ON feedback.id_utente=prenotazioni.id_utente AND feedback.id_esperienza=prenotazioni.id_esperienza
                 WHERE prenotazioni.id_utente=? ORDER BY data_visita ASC, ora_visita ASC`, [id]);
            res.json(prenotazioni);
        } catch (error) {
            console.error('Errore nel recupero delle prenotazioni:', error);
            res.status(500).json({error:'Ops qualcosa è andato storto'});
        }
    }
    //metodo per recuperare tutte le prenotazioni da visualizzare nella dashboard admin
    async getPrenotazioniAll(req, res){
        try {            
            const [prenotazioni]=await this.db.query(`SELECT 
                DATE_FORMAT(prenotazioni.data_visita, '%Y-%m-%d') AS data_visita,
                ora_visita,numero_biglietti, titolo, prenotazioni.id, nome
                 FROM prenotazioni LEFT JOIN esperienze ON prenotazioni.id_esperienza=esperienze.id  
                 LEFT JOIN utenti ON prenotazioni.id_utente=utenti.id                
                 ORDER BY data_visita ASC, ora_visita ASC`);
            res.json(prenotazioni);
        } catch (error) {
            console.error('Errore nel recupero delle prenotazioni:', error);
            res.status(500).json({error:'Ops qualcosa è andato storto'});
        }
    }
    //metodo per eliminare una prenotazione lato admin. Ricevo in input l'id della prenotazione per cancellarla dal db
    async deletePrenotazione(req, res){
        try {     
            const {id}=req.params;       
            const [result]=await this.db.query(`DELETE FROM prenotazioni WHERE id=?`,[id]);
            if(result.affectedRows===0){
                return res.status(404).json({error:'Prenotazione non trovata'})
            }
            res.json({messaggio:'Prenotazione annullata'});
        } catch (error) {
            console.error('Errore nella cancellazione delle prenotazioni:', error);
            res.status(500).json({error:'Ops qualcosa è andato storto'});
        }
    }
}
//controller per la gestione dei feedback degli utenti
class FeedbackController{
    //costruttore
    constructor(db){
        this.db=db;
    }
    //metodo per il salvataggio del feedback in db
    async salvaFeedback(req, res) {
        const idUtente=req.utente.id;
        const {id_esperienza,voto,commento}=req.body;
        //controllo che i cmapi siano compilati
        if(!id_esperienza || !voto || voto===0){
            return res.status(400).json({error:'Compilare tutti i campi correttamente'});
        }
        try {
            //lascio il commento comunque non obbligatorio
            let comment='';
            if(commento){
                comment=commento;
            }
            await this.db.query('INSERT INTO feedback(id_utente,id_esperienza,voto,commento) VALUES (?,?,?,?)',
                [idUtente,id_esperienza,voto,comment]
            );
            res.status(201).json({messaggio:'Grazie per il tuo feedback!'});
        } catch (error) {
            console.error('Errore salvataggio feedback:', error);
            res.status(500).json({ error: 'Ops qualcosa è andato storto!' });
        }
    }
    //metodo per recuperare i feedback lasciati dagli utenti per un esperienza da visualizzare poi nellal pagina di dettaglio esperienza
    async getFeedbackEsperienza(req, res) {        
        try {
            const {id}=req.params;
            const [feedback]=await this.db.query(`SELECT voto, commento,nome FROM feedback LEFT JOIN utenti
                ON feedback.id_utente=utenti.id WHERE feedback.id_esperienza=? ORDER BY feedback.data_feedback DESC`, [id]);
            res.json(feedback);
        } catch (error) {
            console.error('Errore nel recupero dei feedback:', error);
            res.status(500).json({error:'Ops qualcosa è andato storto'});
        }
    }
}

//cre un istanza per ogni controller
const esperienzeController=new EsperienzeController(db);
const utentiController=new UtentiController(db);
const catalogoController=new CatalogoController(db);
const prenotazioniController=new PrenotazioniController(db);
const feedbackController=new FeedbackController(db);

//--- ROUTES

// per la verifica di funzionamento del server
app.get('/api/status', (req, res) => {
    res.send('Il server è funzionante');
});
//rotte pubbliche accessibili da chiunque non hanno bisogno di controllo del token
app.get('/api/esperienze', (req,res)=>esperienzeController.getEsperienze(req,res));
app.post('/api/login', (req,res)=>utentiController.login(req,res));
app.post('/api/register', (req,res)=>utentiController.registrazione(req,res));
app.get('/api/esperienze/:id', (req,res)=>esperienzeController.getEsperienzaById(req,res));
app.get('/api/esperienze/:id/orari', (req,res)=>esperienzeController.getOrariEsperienza(req,res));
app.get('/api/esperienze/:id/catalogo', (req,res)=>catalogoController.getItemEsperienza(req,res));
app.get('/api/feedback/:id', (req,res)=>feedbackController.getFeedbackEsperienza(req,res));
//rotte protette accessibili solo da un utente che ha fatto il login
app.put('/api/utenti/updatepassword', verificaToken, (req,res)=>utentiController.aggiornaPassword(req,res));
app.put('/api/utenti/updateName', verificaToken, (req,res)=>utentiController.aggiornaNome(req,res));
app.post('/api/prenotazioni', verificaToken, (req,res)=>prenotazioniController.salvaPrenotazione(req,res));
app.get('/api/prenotazioni/mie', verificaToken, (req,res)=>prenotazioniController.getPrenotazioniUtente(req,res));
app.post('/api/feedback', verificaToken, (req,res)=>feedbackController.salvaFeedback(req,res));
//rotte protette accessibili solo da un utente di tipo admin
app.get('/api/utenti/utentiAdminDash', verificaToken, verificaAdmin, (req,res)=>utentiController.recuperaUtenti(req,res));
app.get('/api/utenti/dettaglio/:id', verificaToken, verificaAdmin, (req,res)=>utentiController.recuperaInfoUtenteSelectAdmin(req,res));
app.put('/api/utenti/updateRole', verificaToken, verificaAdmin, (req,res)=>utentiController.aggiornaRuoloUtente(req,res));
app.post('/api/esperienze', verificaToken, verificaAdmin, upload.single('immagine_luogo'), (req,res)=>esperienzeController.creaNuovaEsperienza(req,res));
app.get('/api/luoghi', verificaToken, verificaAdmin, (req,res)=>esperienzeController.getLuoghi(req,res));
app.get('/api/prenotazioni/tutte', verificaToken, verificaAdmin, (req,res)=>prenotazioniController.getPrenotazioniAll(req,res));
app.delete('/api/prenotazioni/delete/:id', verificaToken, verificaAdmin, 
    (req,res)=>prenotazioniController.deletePrenotazione(req,res));
app.put('/api/esperienze/:id', verificaToken, verificaAdmin, upload.single('immagine_luogo'), (req,res)=>esperienzeController.updateEsperienza(req,res));
app.post('/api/esperienze/:id/orari', verificaToken, verificaAdmin, (req,res)=>esperienzeController.salvaOrariEsperienza(req,res));
app.post('/api/esperienze/:id/catalogo', verificaToken, verificaAdmin, upload.single('immagine_catalogo'), (req,res)=>catalogoController.inserisciItemCatalogo(req,res));


//avvio il server
app.listen(PORT, () => {
    console.log(`Server in esecuzione. Porta:${PORT}`);
});