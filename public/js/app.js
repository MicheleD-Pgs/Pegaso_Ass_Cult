const appContainer = document.getElementById('app');

//funzione per il caricamento delle varie 'Pagine'
//L'idea è di aggiungere delle viste parziali all'internodel DOM, per evitare caricamenti delle pagine 
// e alleggerire il carico del server dalla navigazione dell'utente 
async function caricaPagina(pagina) {
    if (pagina === 'home') {
        caricaMostre();
        return;
    }

    try {
        const response = await fetch(`${pagina}.html`);
        if (!response.ok) {
            throw new Error("Pagina non trovata");
        }
        appContainer.innerHTML = await response.text();
        if (pagina === 'register') {
            document.getElementById("registerForm").addEventListener('submit', gestisciRegistrazione);
        }
        if (pagina === 'login') {
            document.getElementById("loginForm").addEventListener('submit', gestisciLogin);
        }
        if (pagina === 'userDashboard') {
            //nel caricamento della dashboard carico nell'input text del nome/cognome carico già l'attuale nome/cognome usato nella registrazione che ho salvato nella local storage
            const datiUtente=localStorage.getItem('utenteMuseo');
            if(datiUtente){
                const utente=JSON.parse(datiUtente);
                document.getElementById('nomeCognomeUpdate').value=datiUtente.nome;
                //aggiungo i listener per i form di aggiornamento nome e password
                document.getElementById('passwordUpdateForm').addEventListener('submit', aggiornaPassword);
                document.getElementById('nomeCognomeUpdateForm').addEventListener('submit', aggiornaNome);
            }else{
                //istruzione inserita per evitare che si forzi l'apertura della dashboard se non si è loggati
                caricaPagina('home');
            }
        }
        if (pagina === 'dashboardAdmin') {
            caricaUtentiSelectDashboardAdmin();
        }
    } catch (error) {
        console.error("Errore: ", error);
        appContainer.innerHTML = `<div class="alert alert-danger" role="alert">Ops, qualcosa è andato storto! Errore nel caricamento.</div>`;
    }
}

//funzione per il caricamento delle mostre
//questa funzione genera l'elenco delle card in home page che mostrano le mostre disponibili e ne permettono la prenotazione
async function caricaMostre() {
    try {
        //recuper l'elenco delle mostre
        const response = await fetch('/api/mostre');
        if (!response.ok) {
            throw new Error("Errore di rete");
        }
        //se è tutto ok procedo quindi con un ciclo a creare una card per ogni mostra
        const mostre = await response.json();
        let htmlCardSection = `<h2 class="text-center m-4">Mostre da esplorare</h2><div class="row g-4">`;
        mostre.forEach(mostra => {
            const dataInizio = new Date(mostra.data_inizio).toLocaleDateString('it-IT');
            const dataFine = new Date(mostra.data_fine).toLocaleDateString('it-IT');
            htmlCardSection +=
                `<div class="col-md-6 col-lg-4">
            <div class="card shadow bg-body-tertiary rounded" style="width: 18rem;">
                <div class="card-exibition-image" style="background-image: linear-gradient(to top, rgba(0,0,0,0.85), transparent), url('images/${mostra.immagine_url}');">
                    <h3>${mostra.titolo}</h3>                
                </div>            
                <div class="card-body">                
                    <p class="card-text">${mostra.descrizione}</p>
                    <p>Data inizio: ${dataInizio}</p>
                    <p>Data fine: ${dataFine}</p>
                    <div class="text-center">
                        <button type="button" class="btn btn-dark">Prenota ora</button>
                    </div>
                </div>
            </div></div>`;
        });
        htmlCardSection += `</div>`;
        appContainer.innerHTML = htmlCardSection;
    } catch (error) {
        console.error("Errore nel caricamento delle mostre:", error);
        appContainer.innerHTML = `<div class="alert alert-danger" role="alert">Ops, qualcosa è andato storto! Impossibile caricare le mostre in questo momento.</div>`;
    }
}

//Funzione per la gestione della registrazione degli utenti
async function gestisciRegistrazione(event) {
    //blocco il comportamento di default del pulsante di submit per utilizzare la logica della funzione
    event.preventDefault();
    //recupero quindi i dati in input dell'utente
    const nome = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const alert = document.getElementById("register-alert");

    try {
        // richiamo il metodo registrazione del controller utenti inviando i dati del form
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, password })
        });
        const data = await response.json();
        //a seconda dell'esito ricevuto avviso l'utente con un alert
        if (response.ok) {
            alert.innerHTML = `<div class="alert alert-success">${data.messaggio}</div>`;
            document.getElementById("registerForm").reset();
        } else {
            alert.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
        }
    } catch (error) {
        alert.innerHTML = `<div class="alert alert-danger">Errore di connessione</div>`;
    }
}

//funzione per la gestione del login dell'utente
async function gestisciLogin(event) {
    //blocco il comportamento di default del pulsante di submit per utilizzare la logica della funzione
    event.preventDefault();
    //recupero quindi i dati
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const alert = document.getElementById("login-alert");
    try {
        // richiamo il metodo login del controller utenti inviando i dati del form
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        //a seconda dell'esito ricevuto avviso l'utente con un alert
        if (response.ok) {
            alert.innerHTML = `<div class="alert alert-success">${data.messaggio}</div>`;
            document.getElementById("loginForm").reset();
            //salvo i dati nella local storage recuperando i dati dell'utente convertendoli in stringa
            const utenteLoggato = {
                id: data.id,
                nome: data.nome,
                email: data.email,
                ruolo: data.ruolo
            };
            localStorage.setItem('utenteMuseo', JSON.stringify(utenteLoggato));
            aggiornaBarraNavigazione();
            //dato che l'utente ha effettuato il login carico la sua dashboard
            setTimeout(() => caricaPagina('userDashboard'), 1500);
        } else {
            alert.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
        }
    } catch (error) {
        alert.innerHTML = `<div class="alert alert-danger">Errore di connessione</div>`;
    }
}

//funzione per l'aggiornamento della barra di navigazione
// questa funzione permette di mostrare una barra di navigazione diversa per un tente loggato rispetto ad un semplice visitatore
function aggiornaBarraNavigazione() {
    const utente = localStorage.getItem('utenteMuseo');
    const menuUtente = document.getElementById('menuUtente');
    //controllo se l'utente che visita il sito è loggato o meno
    if (utente) {
        const datiUtente = JSON.parse(utente);
        let codiceMenu= `
            <li class="nav-item dropdown"><a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown"
                            aria-expanded="false">Ciao, ${datiUtente.nome}</a>
                            <ul class="dropdown-menu">
                            <li><a class="dropdown-item" href="#" onclick="caricaPagina('userDashboard')">Dashboard</a></li>`;
        //se l'utente è anche un admin dò la possibilità di accedere alla dashboard di gestione del museo
        if(datiUtente.ruolo==='admin'){
            codiceMenu+=`<li><a class="dropdown-item" href="#" onclick="caricaPagina('dashboardAdmin')">Dashboard museo</a></li>`;
        }
        codiceMenu+=`<li><a href="#" class="nav-link px-2 text-body-secondary" onclick="effettuaLogout()">Esci</a></li></ul></li>`;
        menuUtente.innerHTML=codiceMenu;
    } else {
        menuUtente.innerHTML = `
            <li class="nav-item"><a href="#" class="nav-link px-2 text-body-secondary" onclick="caricaPagina('register')">Registrati</a></li>
            <li class="nav-item"><a href="#" class="nav-link px-2 text-body-secondary" onclick="caricaPagina('login')">Accedi</a></li>`;
    }
}

//funzione per il logout
function effettuaLogout() {
    //provvedo a svuotare la local storage ed aggiornare la barra di navigazione. Torno alla home page
    localStorage.removeItem('utenteMuseo');
    aggiornaBarraNavigazione();
    caricaPagina('home');
}

//funzione per l'aggiornamento della password utente nella dashboard
async function aggiornaPassword(event) {
    event.preventDefault();
    const passwordInUso=document.getElementById('oldPasswordUpdate').value;
    const nuovaPassword=document.getElementById('newPasswordUpdate').value;
    const nuovaPassword2=document.getElementById('newPasswordUpdate2').value;
    const alertMessage=document.getElementById('newPassword2Alert');
    const dashboardAlert=document.getElementById('dashboardAlert');
    //cancello eventuali messaggi precedenti
    alertMessage.innerHTML="";
    //controllo se effettivamente l'utente ha inserito la stessa password in entrambi i campi con la nuova password
    if(nuovaPassword!==nuovaPassword2){
        alertMessage.innerHTML="Le nuova password e la conferma devono coincidere";
        return;
    }
    //controllo che la password vecchia non sia uguale a quella nuova
    if(nuovaPassword===passwordInUso){
        alertMessage.innerHTML="La nuova password deve essere diversa da quella in uso";
        return;
    }
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    //se tutto va bene invio i dati al controller per l'aggiornamento in db
    try{
        const response=await fetch('api/utenti/updatepassword', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                id: datiUtente.id,
                passwordInUso,
                nuovaPassword
            })
        });
        const dati=await response.json();
        if(response.ok){
            dashboardAlert.innerHTML=`<div class="alert alert-success">${dati.messaggio}</div>`;
            document.getElementById('passwordUpdateForm').reset();
        }else{
            dashboardAlert.innerHTML=`<div class="alert alert-danger">${dati.error}</div>`;
        }
    }catch(error){
        dashboardAlert.innerHTML=`<div class="alert alert-danger">Ops! Qualcosa è andato storto</div>`;
    }
}

//funzione per l'aggiornamento di nome e cognome dell'utente nella dashboard
//funzione simile a quella di aggiornamento della password con la differenza che c'è solo il controllo che il dato inserito sia diverso da quello attuale
async function aggiornaNome(event){
    event.preventDefault();
    const nome=document.getElementById('nomeCognomeUpdate').value.trim();
    const dashboardAlert=document.getElementById('dashboardAlert');
    const datiUtente = JSON.parse(localStorage.getItem('utenteMuseo'));
    if(nome===datiUtente.nome){
        dashboardAlert.innerHTML=`<div class="alert alert-warning">Il nome inserito è uguale a quello salvato</div>`;
        return;
    }    
    try {
        const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
        const response=await fetch('api/utenti/updateName', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                id: datiUtente.id,
                nome
            })
        });
        const dati=await response.json();
        if(response.ok){
            dashboardAlert.innerHTML=`<div class="alert alert-success">${dati.messaggio}</div>`;
            datiUtente.nome=nome;
            localStorage.setItem('utenteMuseo', JSON.stringify(datiUtente));
            aggiornaBarraNavigazione();
            document.getElementById('nomeCognomeUpdateForm').reset();
        }else{
            dashboardAlert.innerHTML=`<div class="alert alert-danger">${dati.error}</div>`;
        }
    } catch (error) {
        dashboardAlert.innerHTML=`<div class="alert alert-danger">Ops! Qualcosa è andato storto</div>`;
    }
}

async function caricaUtentiSelectDashboardAdmin() {
    try {        
        const response=await fetch('/api/utenti/utentiAdminDash');
        if(!response.ok){
            throw new Error("Impossible caricare gli utenti in questo momento");
        }             
        const users=await response.json();
        const selectUsers=document.getElementById('usersListAdminDash');
        const datiUtente=localStorage.getItem('utenteMuseo');
        users.forEach(user=>{
            if(user.id!==datiUtente.id){
                const option=document.createElement('option');
                option.value=`${user.id}`;
                option.textContent = `${user.nome} - ${user.email}`;
                selectUsers.appendChild(option);
            }
        });
        new TomSelect("#usersListAdminDash", {
                        create: false,
                        sortField: {
                            field: "text",
                            direction: "asc"
                        }
                    });

    } catch (error) {
        const alertDashAdmin=document.getElementById('dashboardAdminAlert');
        alertDashAdmin.innerHTML = `<div class="alert alert-danger" role="alert">Ops, qualcosa è andato storto! Impossibile caricare gli utenti in questo momento.</div>`;
    }
    
}

//controllo della barra di navigazione ogni volta che il sito viene visitato
document.addEventListener('DOMContentLoaded', () => {
    aggiornaBarraNavigazione();
    caricaPagina('home');
});

document.addEventListener('DOMContentLoaded', caricaMostre);