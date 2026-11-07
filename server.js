const express=require('express');
const cors=require('cors');
const mysql=require('mysql2/promise');
const bcrypt =require('bcrypt');
const path = require('path');

const app=express();
const PORT=3000;

//Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

//Creazione di un pool di connessione al db in modo da gestire connessioni multiple
const db=mysql.createPool({
    host: 'localhost',
    user: 'admin_museo',
    password: 'passwordMuseoAdm1!',
    database: 'museo_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});


// Controller mostre
class MostreController{
static async getMostre(req, res){
    try{
        const [rows]=await db.query('SELECT * FROM mostre ORDER BY data_inizio DESC');
        res.json(rows);
    } catch (error){
        console.error('Errore nel recupero di mostre ed eventi:', error);
        res.status(500).json({ error: 'Errore del server'});
    }
}
}


// Controller Utenti
class UtentiController{
    //metodo per l'autenticazione
static async login(req, res){
    const {email, password}=req.body;

    //controllo per verificare che i dati siano inseriti entrambi altrimenti blocco
    if(!email || !password){
        return res.status(400).json({error: 'Compila tutti i campi!'});
    }
    //se i dati sono inseriti cerco l'utente nel db
    try{
        const [users] = await db.query('SELECT * FROM utenti WHERE email = ?', [email]);
    
        //se lo trovo termino l'esecizione altrimenti controllo la correttezza della password
        if(users.length===0){
            return res.status(400).json({error: 'Le credenziali inserite non sono valide. Verifica che i dati inseriti siano corretti'});
        }
        const controlloPassword = await bcrypt.compare(password, users[0].password_hash);
        if(!controlloPassword){
            return res.status(401).json({error: 'Le credenziali inserite non sono valide. Verifica che i dati inseriti siano corretti'});
        }
        //se tutto ok posso restituire i dati utente e quindi consentire il login
        res.json({
            id: users[0].id,
            nome: users[0].nome,
            email: users[0].email,
            ruolo: users[0].ruolo,
            messaggio: 'Login effettuato con successo'
        });      
        
    } catch (error) {
        console.error('Errore durante il login', error);
        res.status(500).json({error: 'Ops qualcosa è andato storto!'});
    }
}

//metodo per la registrazione dell'utente
static async registrazione(req, res){
    const {nome, email, password}=req.body;
    if(!nome || !email || !password){
        return res.status(400).json({error: 'Compila tutti i campi!'});
    }
    try{
        //genero la versione criptata della password e procedo ad inserire i dati nel db controllando contestualmente che la e-mail non sia già presente nel db
        //se già presente blocco la registrazione dell'utente
        const hashedPassword=await bcrypt.hash(password, 10); //utilizzo 10 come const factor in quanto è lo standard consigliato dall' OWASP
        await db.query('INSERT INTO utenti (nome, email, password_hash) VALUES (?,?,?)', [nome, email, hashedPassword]);
        res.status(201).json({messaggio: 'Utente registrato con successo!'});
    } catch (error) {
        //qui nel catch controllo se l'esecuzione della query ha generato un errore per valore duplicato =>la mail è già in uso su un altro account
        if(error.code==='ER_DUP_ENTRY'){
            return res.status(409).json({error: 'Email già in uso!'});
        }
        console.error('Errore in fase di registrazione:', error);
        res.status(500).json({error: 'Ops qualcosa è andato storto!'});
    }
}

}

//--- ROUTES

// per la verifica di funzionamento del server
app.get('/api/status', (req,res)=>{
    res.send('Il server è funzionante');
});

app.get('/api/mostre', MostreController.getMostre);
app.post('/api/login', UtentiController.login);
app.post('/api/register', UtentiController.registrazione);


//avvio il server
app.listen(PORT, ()=>{
    console.log(`Server in esecuzione. Porta:${PORT}`);
});