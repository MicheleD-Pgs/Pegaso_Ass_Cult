const appContainer = document.getElementById('app');

//funzione per il caricamento delle varie 'Pagine'
//L'idea è di aggiungere delle viste parziali all'internodel DOM, per evitare caricamenti delle pagine 
// e alleggerire il carico del server dalla navigazione dell'utente 
async function caricaPagina(pagina) {
    try {
        const response = await fetch(`${pagina}.html`);
        if (!response.ok) {
            throw new Error("Pagina non trovata");
        }
        appContainer.innerHTML = await response.text();
        if (pagina === 'home') {
            caricaEsperienze();                      
        }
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
                document.getElementById('nomeCognomeUpdate').value=utente.nome;
                //aggiungo i listener per i form di aggiornamento nome e password
                document.getElementById('passwordUpdateForm').addEventListener('submit', aggiornaPassword);
                document.getElementById('nomeCognomeUpdateForm').addEventListener('submit', aggiornaNome);
                document.getElementById('experienceRatingForm').addEventListener('submit', salvaFeedback);
                mostraPrenotazioniUtente();
            }else{
                //istruzione inserita per evitare che si forzi l'apertura della dashboard se non si è loggati
                caricaPagina('home');
            }
            
        }
        if (pagina === 'dashboardAdmin') {
            caricaUtentiSelectDashboardAdmin();
            inizializzaFormNuovaEsperienza();
            caricaEsperienzeSelectModifica();
            caricaSelectEsperienze();
            caricaSelectEsprienzePerCatalogo();
            inizilizzaOrariFlatpickr();
            visualizzaTuttePrenotazioniDashAdmin();
        }        
    } catch (error) {
        console.error("Errore: ", error);
        appContainer.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow" role="alert">Ops, qualcosa è andato storto! Errore nel caricamento.<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

//funzione per il caricamento delle esperienze
//questa funzione genera l'elenco delle card in home page che mostrano le esperienze disponibili e ne permettono la prenotazione
async function caricaEsperienze() {
    try {
        //recuper l'elenco delle esperienze
        const response = await fetch('/api/esperienze');
        if (!response.ok) {
            throw new Error("Errore di rete");
        }
        //se è tutto ok procedo quindi con un ciclo a creare una card per ogni mostra
        const esperienze = await response.json();
        let htmlCardSection = `<div class="container my-4"><h2 class="text-center m-4">Visite disponibili</h2><div class="row g-4">`;
        esperienze.forEach(esp => {
            htmlCardSection +=
                `<div class="col-md-6 col-lg-4">
            <div class="card shadow bg-body-tertiary rounded" style="width: 18rem;">
                <div class="card-exibition-image" style="background-image: linear-gradient(to top, rgba(0,0,0,0.85), transparent), url('images/${esp.immagine_luogo}');">
                    <h3>${escapeHtml(esp.luogo)}</h3>                                   
                </div>            
                <div class="card-body">  
                    <h5>${escapeHtml(esp.titolo)}</h5>               
                    <p class="card-text home-card-description">${escapeHtml(esp.descrizione)}</p>                    
                    <div class="text-center">
                        <button type="button" class="btn btn-dark" onclick="generaPaginaDettaglioEsperienza(${esp.id})">Scopri e prenota</button>
                    </div>
                </div>
            </div></div>`;
        });
        htmlCardSection += `</div></div>`;
        document.getElementById('experiencesList').innerHTML = htmlCardSection;
    } catch (error) {
        console.error("Errore nel caricamento delle mostre:", error);
        appContainer.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow" role="alert">Ops, qualcosa è andato storto! Impossibile caricare le mostre in questo momento.<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

//funzioni per la modifica delle esperienze (caricaEsperienzaPerModifica e aggiornaEsperienza)

//funzione utilizzata per riempire i campi del form una volta selezionata un esperienza
async function caricaEsperienzaPerModifica(id) {
    //recuper il form e l'alert tramite id
    const form=document.getElementById('modificaEsperienzaForm');
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    try {
        //recupero i dettagli dell'esperienza tramite id
        const response=await fetch(`/api/esperienze/${id}`);
        if(!response.ok){
            throw new Error("Errore nel recupero delle esperienze");            
        }
        const exp=await response.json();
        //azzero il form così da sono sicuro che si apronto ad accetare i dati dell'esperienza selezionata nei vari input
        form.reset();
        document.getElementById('editPlaceExperience').value=exp.luogo;
        document.getElementById('editTitleExperience').value=exp.titolo;
        document.getElementById('editDescriptionExperience').value=exp.descrizione;
        document.getElementById('editAddressExperience').value=exp.indirizzo;
        document.getElementById('editNumberExperience').value=exp.telefono;
    } catch (error) {
        console.error("Errore nel caricamento delle esperienze:", error);
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow" role="alert">Ops, qualcosa è andato storto! Impossibile caricare le mostre in questo momento.<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;

    }
}

async function caricaEsperienzeSelectModifica() {
    const selectEdit = document.getElementById('editExperienceSelect');
    const formModifica = document.getElementById('modificaEsperienzaForm');
    try {
        const response=await fetch('/api/esperienze');
        if(response.ok){
            const esperienze=await response.json();
            esperienze.forEach(exp=>{
                const opt=document.createElement('option');
                opt.value=exp.id;
                opt.textContent=`${exp.titolo} - ${exp.luogo}`;
                selectEdit.appendChild(opt);
            });
        }
        new TomSelect('#editExperienceSelect',{
            create: false,
            sortField:{
                field: 'text',
                direction: 'asc'
            },
            onChange: function(esperienzaId){
                if(esperienzaId){
                    caricaEsperienzaPerModifica(esperienzaId);
                }else{
                    formModifica.reset();
                }
            }
        });
    } catch (error) {
        console.error('Impossibile caricare le esperienze per la modifica:', error);
    }
    formModifica.addEventListener('submit', aggiornaEsperienza);
}


//funzione utilizzata per inviare i dati del form per l'aggiornamento della modifica all'esperienza nel db
async function aggiornaEsperienza(event) {
    event.preventDefault();
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    const form=document.getElementById('modificaEsperienzaForm');
    const id=document.getElementById('editExperienceSelect').value;
    const datiForm=new FormData(form);
    try {
        const response=await fetch(`/api/esperienze/${id}`,{
            method:'PUT',
            headers: {'Authorization':`Bearer ${datiUtente.token}`},
            body: datiForm
        });
        const dati=await response.json();
        if(response.ok){
            alertDashAdmin.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;            
        }else{
            alertDashAdmin.innerHTML=`<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto.<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}
/*-----------------------------------------*/
/*  FUNZIONI PER LA GESTIONE DEGLI UTENTI  */
/*-----------------------------------------*/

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
            alert.innerHTML = `<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${data.messaggio}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            document.getElementById("registerForm").reset();
        } else {
            alert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${data.error}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Errore di connessione<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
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
            alert.innerHTML = `<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${data.messaggio}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            document.getElementById("loginForm").reset();
            //salvo i dati nella local storage recuperando i dati dell'utente convertendoli in stringa
            const utenteLoggato = {
                id: data.id,
                nome: data.nome,
                email: data.email,
                ruolo: data.ruolo,
                token: data.token
            };
            localStorage.setItem('utenteMuseo', JSON.stringify(utenteLoggato));
            aggiornaBarraNavigazione();
            //dato che l'utente ha effettuato il login carico la sua dashboard
            setTimeout(() => caricaPagina('userDashboard'), 1500);
        } else {
            alert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${data.error}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Errore di connessione<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

//funzione per l'aggiornamento della barra di navigazione
// questa funzione permette di mostrare una barra di navigazione diversa per un tente loggato rispetto ad un semplice visitatore
async function aggiornaBarraNavigazione() {
    const ul=document.getElementById('navBarExpList');
    try{
        const response = await fetch('/api/esperienze');
        if (!response.ok) {
            throw new Error("Errore di rete");
        }        
        ul.innerHTML='';
        //aggiungo anche una dropdown dinamica per accedere facilmente alle esperienze
        const esperienze = await response.json();
        esperienze.forEach(exp=>{
            //è una dropdown base di bootstrap, formata da un ul, quindi genere un oggetto li con collegamento ipertestuale annesso per ogni esperienza
            const li=document.createElement('li');
            const a=document.createElement('a');
            a.className='dropdown-item';
            a.href='#';
            //aggiungo l'evento click per raggiungere la pagina dell'esperienza quando cliccata
            a.addEventListener('click', (e)=>{
                e.preventDefault();
                generaPaginaDettaglioEsperienza(exp.id);
            });            
            a.textContent=exp.titolo;
            li.appendChild(a);
            ul.appendChild(li);
        });
    }catch(error){
        console.error("Errore nel caricamento degli eventi:", error);
        //se non ci sono esperienze metto soltanto un non disponibile
        if(ul){
            ul.innerHTML = `<li><span class="dropdown-item-text text-muted">Non disponibile</span></li>`;
        }
    }
    const utente = localStorage.getItem('utenteMuseo');
    const menuUtente = document.getElementById('menuUtente');
    //controllo se l'utente che visita il sito è loggato o meno
    if (utente) {
        const datiUtente = JSON.parse(utente);
        //controllo che il token sia ancora valido o meno
        if(tokenScaduto(datiUtente.token)){
            localStorage.removeItem('utenteMuseo');
            aggiornaBarraNavigazione();
            return;
        }
        let codiceMenu= `
            <li class="nav-item dropdown"><a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown"
                            aria-expanded="false">Ciao, ${escapeHtml(datiUtente.nome)}</a>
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

/*----------------------------------------------------------*/
/*  FUNZIONI DELLA DASHBOARD UTENTE GENERICO                */
/*----------------------------------------------------------*/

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
        const response=await fetch('/api/utenti/updatepassword', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${datiUtente.token}`},
            body: JSON.stringify({                
                passwordInUso,
                nuovaPassword
            })
        });
        const dati=await response.json();
        if(response.ok){
            dashboardAlert.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            document.getElementById('passwordUpdateForm').reset();
        }else{
            dashboardAlert.innerHTML=`<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    }catch(error){
        dashboardAlert.innerHTML=`<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

//funzione per l'aggiornamento di nome e cognome dell'utente nella dashboard
//è simile a quella di aggiornamento della password con la differenza che c'è solo il controllo che il dato inserito sia diverso da quello attuale
async function aggiornaNome(event){
    event.preventDefault();
    const nome=document.getElementById('nomeCognomeUpdate').value.trim();
    const dashboardAlert=document.getElementById('dashboardAlert');
    const datiUtente = JSON.parse(localStorage.getItem('utenteMuseo'));
    if(nome===datiUtente.nome){
        dashboardAlert.innerHTML=`<div class="alert alert-warning alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Il nome inserito è uguale a quello salvato<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        return;
    }    
    try {
        const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
        const response=await fetch('/api/utenti/updateName', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${datiUtente.token}`},
            body: JSON.stringify({nome})
        });
        const dati=await response.json();
        if(response.ok){
            dashboardAlert.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            //aggiorno i dati nella localstorage
            datiUtente.nome=nome;
            localStorage.setItem('utenteMuseo', JSON.stringify(datiUtente));
            //aggiorno il nome nella navbar ricaricando la funzione di creazione
            aggiornaBarraNavigazione();
            document.getElementById('nomeCognomeUpdateForm').reset();
        }else{
            dashboardAlert.innerHTML=`<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        dashboardAlert.innerHTML=`<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

//funzione utilizzata per visualizzare nella dashboard utente l'elenco delle prenotazioni effettuate in una tabella
async function mostraPrenotazioniUtente() {
    const elencoPrenotazioni=document.getElementById('elencoPrenotazioni');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    let listPrenotazioniHTML=`<table class="table">
        <thead>
            <tr>
            <th scope="col">#</th>
            <th scope="col">Data prenotazione</th>
            <th scope="col">Ora prenotazione</th>
            <th scope="col">Numero biglietti</th>
            <th scope="col">Titolo</th>
            <th scope="col">Luogo</th>
            <th scope="col">Feedback</th>
            </tr>
        </thead><tbody>`;
    try {
        //recupero tutte le prenotazioni e con un forEach le carico visualizzo a video
        const response=await fetch('/api/prenotazioni/mie',{headers: {'Authorization':`Bearer ${datiUtente.token}`}});
        if(!response.ok){
            throw new Error('Errore nel recupero prenotazioni');
        }
        const prenotazioni=await response.json();
        //se non ci sono prenotazioni interrompo l'esecuzione della funzione
        if(prenotazioni.length===0){
            return;
        }
        let i=1;
        //se ci sono prenotazioni genero una riga per ogni prenotazione presente nel db per l'utente
        //se l'utente non ha lasciato un feedback dell'esperienza visualizza com ultimo campo un pulsante per l'inserimento del feedback
        //se lo ha lasciato viene visualizzata la valutazione
        prenotazioni.forEach(pren=>{
            const data=new Date(pren.data_visita).toLocaleDateString('it-IT');
            const ora=pren.ora_visita.slice(0, 5);
            listPrenotazioniHTML+=`<tr><th scope="row">${i}</th>
            <td>${data}</td>
            <td>${ora}</td>
            <td>${pren.numero_biglietti}</td>
            <td>${escapeHtml(pren.titolo)}</td>
            <td>${escapeHtml(pren.luogo)}</td>`;
            if(pren.voto){
                listPrenotazioniHTML+=`<td><wa-rating label="Rating" disabled value="${pren.voto}"></wa-rating></td></tr>`;
            }else{
                //dato che il titolo dell'esperienza potrebbe contenere degli apostrofi che andrebbero poi a creare problemi con l'istruzione successiva, 
                //passo il titolo con un attributo data- e al momento del click lo leggo                
                listPrenotazioniHTML+=`<td><button data-titolo="${escapeHtml(pren.titolo)}" onclick="mostraFormValutazione(${pren.id_esperienza}, this.dataset.titolo)">Valuta</button></td></tr>`;
            }
            i++;
        });   
        listPrenotazioniHTML+=`</tbody></table>`;     
        elencoPrenotazioni.innerHTML=listPrenotazioniHTML;    
    } catch (error) {
        console.error('Errore caricamento prenotazioni:', error);
    }
}
//funzione utilizzata per il salvataggio del feedback sull'esperienza da parte dell'utente
async function salvaFeedback(event) {
    event.preventDefault();
    const dashboardAlert = document.getElementById('dashboardAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    const id_esperienza = document.getElementById('idExperience').value;
    const voto = Number(document.getElementById('rating').value);
    const commento = document.getElementById('commentRating').value;
    //controllo se il valore del voto inserito è presente e superiore al minimo (1) altrimenti blocco l'inserimento in db
    if(!voto || voto<1){
        dashboardAlert.innerHTML = `<div class="alert alert-warning alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Dai una valutazione all'esperienza.
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        return;
    }
    //invio i dati al metodo per il salvataggio in db
    try {
        const response=await fetch(`/api/feedback`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json','Authorization':`Bearer ${datiUtente.token}`},
            body: JSON.stringify({
                id_esperienza: id_esperienza,
                voto: voto,
                commento:commento                
            })
        });
        const dati=await response.json();
        if(response.ok){
            //se tutto va a buon fine aggiorno la tabella delle prenotazioni con il feedback inserito
            dashboardAlert.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`; 
            document.getElementById('experienceRating').classList.add('d-none');  
            mostraPrenotazioniUtente();
        }else{
            dashboardAlert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        dashboardAlert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}
//funzione per mostrare il form per lasciare il feedback nella dashboard utente
//semplicemente azzeraa il form e lo mostra togliendo la classe d-none
function mostraFormValutazione(idEsperienza, titolo){    
    const titoloForm=document.getElementById("experienceTitleRating");
    const formDiv=document.getElementById("experienceRating");
    const form=document.getElementById("experienceRatingForm");
    form.reset();
    document.getElementById('rating').value = 0;
    document.getElementById("idExperience").value=idEsperienza;
    titoloForm.textContent=titolo;
    formDiv.classList.remove('d-none');    
}

/*-----------------------------------------------------------------------------------*/
/*      FUNZIONI PER LA GESTIONE DELLA DASHBOARD ADMIN                               */
/*-----------------------------------------------------------------------------------*/

/*funzione per la gestionde del caricamento degli utenti nella select della dashboard admin
per permettere agli admin di selezionare un utente e poi procedere al cambio ruolo (admin/visitatore)*/
async function caricaUtentiSelectDashboardAdmin() {
    try {   
        //recupero i dati degli utenti
        const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
        const response=await fetch('/api/utenti/utentiAdminDash',{headers:{'Authorization':`Bearer ${datiUtente.token}`}});
        if(!response.ok){
            throw new Error("Impossible caricare gli utenti in questo momento");
        }                     
        const users=await response.json();
        const selectUsers=document.getElementById('usersListAdminDash');
        
        //recuperati i dati utente posso procedere all'inserimento degli utenti nella select
        //gli unici dati non visualizzati sono quelli dell'utente loggato cosicchè non si possa agire sul proprio ruolo
        //in questo modo ho sempre almeno un admin che possa gestire il tutto
        users.forEach(user=>{
            if(user.id!==datiUtente.id){
                const option=document.createElement('option');
                option.value=`${user.id}`;
                option.textContent = `${user.nome} - ${user.email}`;
                selectUsers.appendChild(option);
            }
        });
        //caricati i dati posso inizializzare la select utilizzando il componente esterno TomSelect
        //aggiungendo l'onChange gestisco la selezione dell'utente, la visualizzazione dei dati e la possibilità di cambio ruolo
        new TomSelect("#usersListAdminDash", {
                        create: false,
                        sortField: {
                            field: "text",
                            direction: "asc"
                        },
                        onChange: function(userID){
                            if(userID){
                                mostraDettagliUtenteDashboardAdmin(userID);
                            }else{
                                document.getElementById('userDetailsAdminDash').classList.add('d-none');
                            }
                        }
                    });

    } catch (error) {
        const alertDashAdmin=document.getElementById('dashboardAdminAlert');
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow" role="alert">Ops, qualcosa è andato storto! Impossibile caricare gli utenti in questo momento.
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
    
}

//funzione utilizzata per visualizzare il dettaglio dell'utente selezionato dall'admin in una tabellina sotto la tomselect
async function mostraDettagliUtenteDashboardAdmin(userID) {
    const tabellaDettaglio=document.getElementById('userDetailsAdminDash');
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    try {
        //recupero i dati dell'utente selezionato
        const response=await fetch(`/api/utenti/dettaglio/${userID}`,{headers:{'Authorization':`Bearer ${datiUtente.token}`}});
        if(!response.ok){
            throw new Error('Errore recuper dettaglio utente');
        }
        const utente=await response.json();
        //li inserisco nella tabella del dettaglio
        document.getElementById('nameDetailsAdminDash').textContent=utente.nome;
        document.getElementById('emailDetailsAdminDash').textContent=utente.email;
        document.getElementById('roleDetailsAdminDash').textContent=utente.ruolo;
        const cellaPulsanteAzione=document.getElementById('onUserActionAdminDash');
        //a seconda del tipo di utente il pulsante che appare permette il cambio ruolo da visitatore ad admin e viceversa 
        if(utente.ruolo==='visitatore'){
            cellaPulsanteAzione.innerHTML = `<button class="btn btn-dark btn-sm w-100" onclick="cambiaRuoloUtente(${utente.id}, 'admin')">Rendi admin</button>`
        }else{
            cellaPulsanteAzione.innerHTML = `<button class="btn btn-dark btn-sm w-100" onclick="cambiaRuoloUtente(${utente.id}, 'visitatore')">Rendi visitatore</button>`
        }
        //la tabella del dettaglio è pronta per essere visualizzata quindi rimuovo la classe che la nasconde all'utente
        tabellaDettaglio.classList.remove('d-none');
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops qualcosa è andato storto!
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

/*funzione utilizzata per la gestione del cambio ruolo di un utente da visitatore ad admin e viceversa
La funzione richiama la rotta per il metodo aggiornaRuoloUtente che permette di modificare il ruolo dell'utente */
async function cambiaRuoloUtente(userID, nuovoRuolo) {
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    try {
        //qui richiamo il metodo inviando i dati di id utente e nuovo ruolo
        const response=await fetch('/api/utenti/updateRole', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json','Authorization':`Bearer ${datiUtente.token}`},
            body: JSON.stringify({
                id: userID,
                nuovoRuolo
            })
        });
        const dati=await response.json();
        if(response.ok){
            alertDashAdmin.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            //ricarico la tabella dettaglio dato che il ruolo utente è cambiato
            mostraDettagliUtenteDashboardAdmin(userID);
        }else{
            alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

/*---------------------------------------------------------------------*/
/*      FUNZIONI PER LA GESTIONE DELLE ESPERIENZE LATO ADMIN           */
/*---------------------------------------------------------------------*/

/*
funzione per l'inizializzazione del form id=inserimentoNuovaEsperienzaForm (dashboardAdmin.html) che permette l'inserimento della nuova esperienza.
la funzione si occupa di 3 cose:
1) aggiungere alla checkbox presente nel form un controllo se viene cliccata o meno e quindi effettuare delle modifiche al form
2) caricare i luoghi già esistenti nella select id=placesListNewExperience
3) caricare gli orari nella select id=hoursNewExperience in modo da permettere la selelezione all'utente
*/
async function inizializzaFormNuovaEsperienza() {
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    // punto 1: questa è la parte della funzione che si occupa di gestire il comportamento della checkbox
    const checkbox=document.getElementById('newPlace');
    const divNuovoLuogo=document.getElementById('newPlaceContainer');
    const inputTextNuovoLuogo=document.getElementById('placeNameNewExperience');
    const divSelectLuoghi=document.getElementById('existingPlaceContainer');
    const selectLuoghi=document.getElementById('placesListNewExperience');
    //qui aggiungo il codice che cambierà l'inserimento da un nuovo luogo alla selezione di un luogo già esistente
    checkbox.addEventListener('change', function(){
        //se la checkbox è selezionata significa che l'utente vuole inserire un nuovo luogo
        //quindi nascondo la parte con la select dei luoghi già presenti
        //e visualizzo quella con la textbox in cui inserire il luogo
        //al contrario se non selezionata visualizzo la select e nascondo la textbox
        if(this.checked){
            divNuovoLuogo.classList.remove('d-none');
            divSelectLuoghi.classList.add('d-none');
            inputTextNuovoLuogo.required=true;
            selectLuoghi.required=false;
        }else{
            divNuovoLuogo.classList.add('d-none');
            divSelectLuoghi.classList.remove('d-none');
            inputTextNuovoLuogo.required=false;
            selectLuoghi.required=true;
        }
    });
    // punto 2: il recupero dei luoghi dal db
    //recupero i luoghi dal db tramite chiamata al metodo getLuoghi del controller Esperienze
    //e li carico di conseguenza nella select
    try {
        const response=await fetch('/api/luoghi',{
            headers: {'Authorization': `Bearer ${datiUtente.token}`}
        });
        if(response.ok){
            const luoghi=await response.json();
            luoghi.forEach(luogo=>{
                const opt=document.createElement('option');
                opt.value=luogo.luogo;
                opt.textContent=luogo.luogo;
                selectLuoghi.appendChild(opt);
            });
        }
        //inizializzo quindi la tom select relativa all'elenco dei luoghi
        //impedendo l'aggiunta di nuove opzioni ed visualizzandole in ordine alfabetico
        new TomSelect("#placesListNewExperience",{        
        create: false,
            sortField:{
                field:"text",
                direction:"asc"
            }
        }); 
    } catch (error) {
        console.error("Impossibile caricare i luoghi", error);
    }      
    document.getElementById('inserimentoNuovaEsperienzaForm').addEventListener('submit', inserisciNuovaEsperienza); 
}

async function inserisciNuovaEsperienza(event) {
    event.preventDefault();
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    const formNewExperience=document.getElementById('inserimentoNuovaEsperienzaForm');
    const formData=new FormData(formNewExperience);    
    try {
        //invio i dati del form per l'inserimento in database dell'esperienza
        const response=await fetch('/api/esperienze', {
            method: 'POST',
            headers: {'Authorization':`Bearer ${datiUtente.token}`},
            body: formData
        });
        const dati=await response.json();
        if(response.ok){
            //se tutto va a buon fine ricarico la pagina, in questo modo l'esperienza appena inserità comparirà nelle varie select presenti nella paginasudo 
            await caricaPagina('dashboardAdmin');
            document.getElementById('dashboardAdminAlert').innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;            
            
        }else{
            alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

//creo questo array di appoggio da utilizzare per caricare gli orari con caricaPeriodiModificaEsperienza e visualizzare gli orari con mostraOrariPeriodo
//quando l'utente cambia il periodo nel menù a tendina dei periodi
let orariEsperienza=[];

//funzione utilizzata per caricare  le esperienze nella select del form di modifica dei periodi/orari
async function caricaSelectEsperienze() {
    const selectExp=document.getElementById('editHourExperienceSelect');
    const selectPeriodi=document.getElementById('editPeriodExperienceSelect');
    const divPeriodi=document.getElementById('editPeriodExperienceSelectDiv');
    const formOrari=document.getElementById('modificaPeriodoEsperienzaForm');
    //recupero le esperienze tramite la relativa route
    try {
        const response=await fetch('/api/esperienze');
        //se ci sono esperienze provvedo a caricarle all'interno della select creando gli oggetti option da caricare nella select
        //utilizzando il nome dell'esperienza e il luogo come riferimento per l'utente
        if(response.ok){
            const esperienze=await response.json();
            esperienze.forEach(exp=>{
                const opt=document.createElement('option');
                opt.value=exp.id;
                opt.textContent=`${exp.titolo} - ${exp.luogo}`;
                selectExp.appendChild(opt);
            });
        }
        //caricate le esperienze posso inizializzare la tomselect aggiungendo una funzione per il recupero dei periodi quando viene selezionata un esperienza con l'evento onChange
        new TomSelect('#editHourExperienceSelect',{
            create:false,   //evito che l'amministratore crei altre voci dalla tomselect
            sortField:{field:'text',direction:'asc'},   //ordino i valori nella tomselect in ordine alfabetico
            onChange:function(idEsperienza){    //aggiungo la gestione dell'evento di cambio di selezione dell'esperienza
            if(idEsperienza){
                caricaPeriodiModificaEsperienza(idEsperienza);
            }else{
                divPeriodi.classList.add('d-none');
                formOrari.classList.add('d-none');
            }
            }
        })
    } catch (error) {
        console.error('Errore caricamento esperienze per modifica orari:', error);
    }
    selectPeriodi.addEventListener('change',mostraOrariPeriodo);
    formOrari.addEventListener('submit', salvaOrariPeriodoEsperienza);
}

//quando l'operatore seleziona un esperienza questa funzione permette di recuperare e quindi inserire nella select 
//tutti i periodi presenti per quell'esperienza o avere l'opzione per aggiungerne uno nuovo
async function caricaPeriodiModificaEsperienza(idEsperienza) {
    const selectPeriodi=document.getElementById('editPeriodExperienceSelect');
    const divPeriodi=document.getElementById('editPeriodExperienceSelectDiv');
    const formOrari=document.getElementById('modificaPeriodoEsperienzaForm');
    //evito che il form per l'inserimento degli orari venga visualizzato finchè non viene selezionata un opzione
    formOrari.classList.add('d-none');
    try {
        //recupero l'elenco dei periodi tramite la relativa route
        const response=await fetch(`/api/esperienze/${idEsperienza}/orari`);
        if(!response.ok){
            throw new Error('Errore nel recupero degli orari');
        }
        //se tutto ok procedo ad estrapolare tutti i periodi unici questo perchè nel database salvo una riga per giornata del periodo che ha orari di apertura
        //evito così di visualizzare più volte la stessa opzione
        //Per poter salvare gli orari li concateno come stringa. Così creo valori unici all'interno dell'array
        orariEsperienza=await response.json();
        const periodi=[];
        orariEsperienza.forEach(periodo=>{
            const datePeriodo=`${periodo.data_inizio_validita}&${periodo.data_fine_validita}`;
            if(!periodi.includes(datePeriodo)){
                periodi.push(datePeriodo);
            }
        });
        //quindi carico i vari periodi nella select andando a dividere con split il contenuto di ogni elemento dell'array
        //estrapolando le date di inizio e fine periodo e formattandole per l'output con toLocaleDateString
        selectPeriodi.innerHTML='<option value="">Seleziona un periodo...</option>';
        periodi.forEach(periodo=>{
            const [dataInizio,dataFine]=periodo.split('&');
            const start=new Date(dataInizio).toLocaleDateString('it-IT');
            const end=new Date(dataFine).toLocaleDateString('it-IT');
            const opt=document.createElement('option');
                opt.value=periodo;
                opt.textContent=`${start} - ${end}`;
                selectPeriodi.appendChild(opt);
        });
        //infine per permettere l'inserimento di un nuovo periodo aggiungo un opzione apposita per segnalare al metodo di creazione che è un nuovo periodo segnalato dal valore 'NUOVO'
        const optNewPeriod=document.createElement('option');
        optNewPeriod.value='NUOVO';
        optNewPeriod.textContent=`Aggiungi un nuovo periodo`;
        selectPeriodi.appendChild(optNewPeriod);
        divPeriodi.classList.remove('d-none');
    } catch (error) {
        console.error(error);
    }
}

//funzione richiamata per aggiornare gli orari del periodo selezionato quando l'utente vuole modificare gli orari di un esperienza
async function mostraOrariPeriodo() {
    const periodo=document.getElementById('editPeriodExperienceSelect').value;
    const formOrari=document.getElementById('modificaPeriodoEsperienzaForm');
    //tengo nascosto il form degli orari fintanto che non viene selezionato un periodo dall'elenco a discesa
    if(!periodo){
        formOrari.classList.add('d-none');
        return;
    }
    //per sicurezza azzero il form, avendo scelto di non inserire la riga se l'esporienza è chiusa in quel giorno potrebbero essere visualizzati dei dati errati quando si cambia il periodo
    formOrari.reset();
    formOrari.querySelectorAll('.time-mat, .time-pom').forEach(input=>{
        if(input._flatpickr){
            input._flatpickr.clear();
        }
    })
    //controllo se l'utente vuole inserire degli orari per un nuovo periodo. In quel caso non devo inizializzare i cvampi del form con valori precedenti essendo un nuovo inserimento
    if(periodo!=='NUOVO'){
        //procedo quindi a caricare i valori preesistenti per il periodo selezionato
        const [dataInizio, dataFine]=periodo.split('&');
        document.getElementById('startDateEditExperience').value=dataInizio;
        document.getElementById('endDateEditExperience').value=dataFine;
        //recupero gli orari relativi solo al periodo preso in considerazione con il filter su orariEsperienza
        const orariPeriodo=orariEsperienza.filter(per=>per.data_inizio_validita===dataInizio && per.data_fine_validita===dataFine);
        orariPeriodo.forEach(orari=>{
            //utilizzo lo slice perchè mariaDB salva l'orario come es 09:00:00 gli ultimi 2 zeri però non li posso inserire nel campo come input e quindi li rimuovo salla stringa
            const start=orari.ora_inizio.slice(0,5);
            const end=orari.ora_fine.slice(0,5);
            let fasciaOraria="";
            //a seconda dell'orario di inizio inserisco l'orario nell'input per la mattina o il pomeriggio
            if(start<'13:00'){
                fasciaOraria='mat';
            }else{
                fasciaOraria='pom';
            }
            //con il querySelector rieso a selezionare i campi corretti per l'orario formando la stringa del nome dai vari dati recuperati dal db e vi inserisco il valore orario
            const inputStart=formOrari.querySelector(`[name="edit-${fasciaOraria}-start-${orari.giorno_settimana}"]`);
            const inputEnd=formOrari.querySelector(`[name="edit-${fasciaOraria}-end-${orari.giorno_settimana}"]`);
            //e quindi posso settare gli orari di inizio e fine validità per la selezione degli orari di mattina e pomeriggio
            if(inputStart._flatpickr){
                inputStart._flatpickr.setDate(start);
            }
            if(inputEnd._flatpickr){
                inputEnd._flatpickr.setDate(end);
            }
        })
    }
    //appena pronto visualizzo il form
    formOrari.classList.remove('d-none');
}

//questa funzione permette di salvare nel db il periodo dell'esperienza compilato dall'operatore
async function salvaOrariPeriodoEsperienza(event) {
    event.preventDefault();
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    const idEsperienza=document.getElementById('editHourExperienceSelect').value;
    const periodoScelto=document.getElementById('editPeriodExperienceSelect').value;
    const form=document.getElementById('modificaPeriodoEsperienzaForm');
    const datiInput=Object.fromEntries(new FormData(form));
    //controllo se stiamo facendo un nuovo inserimento o una modifica di periodo
    //se è una modifica devo tenere traccia di quale periodo deve modificare
    if(periodoScelto!=='NUOVO'){
        const [dataInizioOld, dataFineOld]=periodoScelto.split('&');
        datiInput.vecchia_data_inizio=dataInizioOld;
        datiInput.vecchia_data_fine=dataFineOld;
    }
    try {
        const response=await fetch(`/api/esperienze/${idEsperienza}/orari`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json','Authorization':`Bearer ${datiUtente.token}`},
            body: JSON.stringify(datiInput)
        });
        const dati=await response.json();
        if(response.ok){
            alertDashAdmin.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            //aggiorno l'elenco dei periodo nell'elenco a discesa
            caricaPeriodiModificaEsperienza(idEsperienza);
        }else{
            alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto.
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}
//funzione che carica le esperienze nella select relativa alla selezione delle esperienze per l'inserimento di elementi nel catalogo
async function caricaSelectEsprienzePerCatalogo() {
    const selectExp=document.getElementById('addItemExperienceSelect');
    const form=document.getElementById('inserisciItemEsperienzaForm');
    try {
        //recupero tutte le esperienze e con un forEach le carico all'interno della tom select
        const response=await fetch('/api/esperienze');
        const esperienze=await response.json();
        esperienze.forEach(exp=>{
            const opt=document.createElement('option');
            opt.value=exp.id;
            opt.textContent=`${exp.titolo} - ${exp.luogo}`;
            selectExp.appendChild(opt);
        });
        //inizializzo la tomselect aggiungendo nella onChange il cambio di visualizzazione del form di inserimento se viene selezionata un esperienza o meno
        new TomSelect('#addItemExperienceSelect',{
            create:false,
            sortField:{field:'text',direction:'asc'},
            onChange:function(idEsperienza){
            if(idEsperienza){
                form.classList.remove('d-none');
            }else{
                form.classList.add('d-none');
                form.reset();
            }
            }
        })
            
    } catch (error) {
        console.error('Errore caricamento esperienze per catalogo:', error);
    }
    //aggiungo il listener per l'evento submit del form per l'inserimento dell'item a catalogo
    form.addEventListener('submit', inserisciItemCatalogo);
}
//funzione che permette di caricare un elemento a catalogo per l'esperienza selezionata
async function inserisciItemCatalogo(event) {
    event.preventDefault();
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    const idEsperienza=document.getElementById('addItemExperienceSelect').value;    
    const form=document.getElementById('inserisciItemEsperienzaForm');
    const formData=new FormData(form);
    //dopo aver recuperato i dati dal form li trasmetto tramite la realtiva rotta al metodo del controller per il salvataggio nel db
    try {
        const response=await fetch(`/api/esperienze/${idEsperienza}/catalogo`, {
            method: 'POST',
            headers: {'Authorization':`Bearer ${datiUtente.token}`},
            body: formData
        });
        const dati=await response.json();
        if(response.ok){
            alertDashAdmin.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            form.reset();            
        }else{
            alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}


/*---------------------------------------------------------------------*/
/*      FUNZIONI PER LA GESTIONE DELLE PRENOTAZIONI LATO ADMIN         */
/*---------------------------------------------------------------------*/
//funzione per la visualizzazione di tutte le prenotazioni nella dashboard admin
async function visualizzaTuttePrenotazioniDashAdmin() {
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    try {
        let tabellaHTML='';
        //richiamo la rotta per recuperare i dati
        const response=await fetch('/api/prenotazioni/tutte',{
            headers: {'Authorization': `Bearer ${datiUtente.token}`}
        });
        const prenotazioni=await response.json();
        //se c'è almeno una prenotazione questa viene visualizzata a schermo all'interno di una tabella altrimenti mostra un semplice messaggio che non ci sono prenotazioni
        if(prenotazioni.length===0){
            tabellaHTML='<p>Non ci sono prenotazioni</p>';
        }else{
            tabellaHTML=`<table class="table">
                <thead>
                    <tr>
                    <th scope="col">#</th>
                    <th scope="col">Data prenotazione</th>
                    <th scope="col">Ora prenotazione</th>
                    <th scope="col">Numero biglietti</th>
                    <th scope="col">Titolo</th>                    
                    <th scope="col">Utente</th>
                    <th scope="col"></th>
                    </tr>
                </thead><tbody>`;
            let i=1;
            prenotazioni.forEach(pren=>{
            const data=new Date(pren.data_visita).toLocaleDateString('it-IT');
            const ora=pren.ora_visita.slice(0, 5);            
            tabellaHTML+=`<tr><th scope="row">${i}</th>
            <td>${data}</td>
            <td>${ora}</td>
            <td>${pren.numero_biglietti}</td>
            <td>${escapeHtml(pren.titolo)}</td>
            <td>${escapeHtml(pren.nome)}</td>
            <td><button onclick="annullaPrenotazione(${escapeHtml(pren.id)})">Annulla</button></td></tr>`;            
            i++;
            
        });   
        tabellaHTML+=`</tbody></table>`; 
        }     
        const tabellaPren=document.getElementById('tableBookingManager');
        tabellaPren.innerHTML=tabellaHTML;
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}
//funzione che permette ad un admin di annullare una prenotazione 
async function annullaPrenotazione(prenID) {
    const alertDashAdmin=document.getElementById('dashboardAdminAlert');
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    try {        
        const response=await fetch(`/api/prenotazioni/delete/${prenID}`, {
            method: 'DELETE',
            headers: {'Authorization':`Bearer ${datiUtente.token}`}            
        });
        const dati=await response.json();
        if(response.ok){
            alertDashAdmin.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
            //ricarico la tabella dettaglio dato che ho eliminato una prenotazione
            visualizzaTuttePrenotazioniDashAdmin();
        }else{
            alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alertDashAdmin.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

/*-----------------------------------------------------------------------------*/
/*      FUNZIONE PER LA GESTIONE DELLA PAGINA ESPERIENZA PER IL VISITATORE     */
/*------------------------------------------------------------------------------*/
//funzione per la generazione della pagina di dettaglio dell'esperienza
//avendo scelto di inserire nel database solo gli orari di apertura dei giorni della settimana ovviamente può capitare che dei giorni non siano presenti
//perchè giorno di chiusura. Dato che voglio visualizzare lato visitatore tutta la settimana, anche le giornate di chiusura, gestisco la creazione della
//tabella di output per la pagina aiutandomi con una variabile di controllo boleana rigaOraIncompleta che mi permette di chiudere eventuali righe in cui 
//la giornata è aperta solo la mattina o il pomeriggio o le giornate intere di chiusura, creando righe senza orari ma solo con la scritta chiuso
async function generaPaginaDettaglioEsperienza(id) {
    try {
        //recupero le info necessarie alla creazione della pagina dalle varie rotte
        //recupero anche la pagina in cui iniettare il codice
    const [resPage,resFeedback, resExp, resHour, resCat]=await Promise.all([
        fetch('experienceDetail.html'),
        fetch(`/api/feedback/${id}`),
        fetch(`/api/esperienze/${id}`),
        fetch(`/api/esperienze/${id}/orari`),
        fetch(`/api/esperienze/${id}/catalogo`)
    ]);
    appContainer.innerHTML=await resPage.text();
    const exp=await resExp.json();
    const hour=await resHour.json();
    //inizio con la creazione della pagina partendo dalle info dell'esperienza
    let htmlDescrizioneExp=`<div class="col-md-12"><img src="images/${exp.immagine_luogo}" class="img-fluid rounded w-50 mt-4" alt="${escapeHtml(exp.titolo)}"></div>
    <div class="col-md-12 mt-4"><h2>${escapeHtml(exp.titolo)}</h2><p class="mt-3 w-75 text-center mx-auto">${escapeHtml(exp.descrizione)}</p></div>`;
    const experienceDescription=document.getElementById('experienceDescription');
    document.getElementById('experienceParallax').style.backgroundImage=`url('images/${exp.immagine_luogo}')`;
    experienceDescription.innerHTML=htmlDescrizioneExp;
    //procedo quindi alla creazione della parte degli orari
    //per comodità creo un array con i nomi dei giorni. Avendo scelto lunedì come numero 1 lascio l'id 0 vuoto
    const nomiGiorni=['', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
    let htmlOrari="";
    //per la visualizzazione creo un bootstrap carousel con i vari periodi in ogni slide
    if(hour.length>0){
        let period="";//variabile di controllo per verificare quando sto leggendo un nuovo periodo e quindi creare una nuova 'slide' del carousel
        let classActive="active"; //mi serve per selezionare la prima fascia oraria come attiva per la visualizzazione nel carousel
        let rigaOraIncompleta=false; //variabile di controllo per capire se la riga è completa o meno questo perchè quando chiusa l'esperienza non c'è una riga in database
        //quindi inizio a creare la tabella ciclando gli orari raccolti dal db
        let contDay=1;
        hour.forEach(range=>{
            //quando il periodo cambia creo una nuova slide del carousel con una tabella orari relativa          
            if(period!==`${range.data_inizio_validita}&${range.data_fine_validita}`){
                if(period!==""){
                    if(rigaOraIncompleta){
                        htmlOrari+=`<td>Chiuso</td></tr>`;
                        rigaOraIncompleta=false;
                    }
                    while(contDay<=7){
                        htmlOrari+=`<tr><td scope="row">${nomiGiorni[contDay]}</td><td>Chiuso</td><td>Chiuso</td></tr>`;
                        contDay++;
                    }
                    htmlOrari+=`</tbody></table></div>`;
                }
                period=`${range.data_inizio_validita}&${range.data_fine_validita}`;
                contDay=1;
                const inizio=new Date(range.data_inizio_validita).toLocaleDateString('it-IT');
                const fine=new Date(range.data_fine_validita).toLocaleDateString('it-IT');
                htmlOrari+=`<div class="carousel-item ${classActive} text-center"><h4>Periodo dal ${inizio} al ${fine}</h4>`;
                classActive="";                       
                htmlOrari+=`<table class="table w-50 mx-auto mt-4"><thead>
                <tr><th scope="col" class="fs-5">Giorno</th><th scope="col" class="fs-5">Mattina</th><th scope="col" class="fs-5">Pomeriggio</th></tr></thead><tbody>`;
            }    
                //estraggo gli orari rimuovendo gli ultimi 2 zeri dall'orario derivante dal db (da 09:00:00 lo trasformo con lo slice in 09:00)  
                const start= range.ora_inizio.slice(0,5);
                const end= range.ora_fine.slice(0,5);
                const giorno=range.giorno_settimana;                
                if(rigaOraIncompleta && giorno!==contDay-1){
                    htmlOrari+=`<td>Chiuso</td></tr>`;
                    rigaOraIncompleta = false;
                }                 
                while(contDay<giorno){
                    htmlOrari+=`<tr><td scope="row">${nomiGiorni[contDay]}</td><td>Chiuso</td><td>Chiuso</td></tr>`;
                    contDay++;
                }
                //gestisco la creazione della riga a seconda se l'orario è di mattina o pomeriggio
                if(start<'13:00'){
                    contDay=giorno+1;
                    if(rigaOraIncompleta){
                        htmlOrari+=`<td>Chiuso</td></tr>`;
                    }                    
                    htmlOrari+=`<tr><td scope="row">${nomiGiorni[giorno]}</td><td>${start}-${end}</td>`;
                    rigaOraIncompleta=true;
                }else{
                    contDay=giorno+1;
                     if(rigaOraIncompleta){
                        htmlOrari+=`<td>${start}-${end}</td></tr>`;
                        rigaOraIncompleta=false;
                    } else{                   
                        htmlOrari+=`<tr><td scope="row">${nomiGiorni[giorno]}</td><td>Chiuso</td><td>${start}-${end}</td></tr>`;
                    }
                }
                
        });  
        if(rigaOraIncompleta){
            htmlOrari+=`<td>Chiuso</td></tr>`;
        } 
        while(contDay<=7){
            htmlOrari+=`<tr><td scope="row">${nomiGiorni[contDay]}</td><td>Chiuso</td><td>Chiuso</td></tr>`;
            contDay++;
        }
        htmlOrari+=`</tbody></table></div>`;
        const orariCarousel=document.getElementById('hoursCarouselSlides');
        orariCarousel.innerHTML=htmlOrari;     
    }    
    //in questa parte invece gestisco la generazione del codice per la visualizzazione di un eventuale catalogo
    //qui creo un secondo carousel con ogni slide contenente immagine titolo e descrizione dell'item a catalogo relativo all'esperienza
    if(resCat.ok){
        const cat=await resCat.json();
        if(cat.length>0){
            let htmlCat="";
            cat.forEach((item, index)=>{
                const active = index === 0 ? 'active' : '';
                htmlCat+=`<div class="carousel-item ${active}"><div class="catalogue-slide-wrapper">
                <div class="catalogue-slide-bg" style="background-image: url('images/${item.immagine}');"></div>
                <div class="catalogue-slide-content text-center">
                <img src="images/${item.immagine}" class="d-block w-50 mx-auto" alt="${escapeHtml(item.titolo)}">
                <h3>${escapeHtml(item.titolo)}</h3><p>${escapeHtml(item.descrizione)}</p></div></div></div>`;//utilizzo l'immagine del catalogo come sfondo del div sfocandola con il css
            });
            const catCarousel=document.getElementById('catalogeCarouselItems');
            catCarousel.innerHTML=htmlCat;
        }else{
           document.getElementById('catalogueSection').classList.add('d-none');
        }

    }
    const experienceReservation=document.getElementById('experienceReservation');
    experienceReservation.innerHTML=`<button class="btn btn-light btn-lg px-4" onclick="caricaPaginaPrenotazione(${exp.id})">Prenota ora</button>`;
    //in questa parte aggiungo le informazioni di indirizzo e di contatto creando un link per l'apertura di google maps per l'indirizzo ed un numero di telefono cliccabile rimuovendo eventuali spazi così da non creare problemi su cellulare
    let htmlContact=`<div class='mb-3'>
    <strong>Dove siamo: </strong><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(exp.indirizzo)}" 
              target="_blank" rel="noopener noreferrer" class="link-dark">
              ${escapeHtml(exp.indirizzo)}
           </a></div>
           <div class='mb-3'><strong>Contatto: </strong><a href="tel:${escapeHtml(exp.telefono.replace(/\s+/g, ''))}" class="link-dark">
              ${escapeHtml(exp.telefono)}
           </a></div>`; //evito che nel link cliccabile del telefono finiscano spazi indesiderati con il replace, sfrutto un espressione regolare in cui:
           //->\s tolgo tutti gli spazi
           //->+ toglie eventuali spazi doppi otripli perchè indica tutti i caratteri consecutivi
           //->g indica che la sostituzione deve avvenire per tutta la riga, senza toglierebbe solo il primo spazio nella stringa
    const experienceContact=document.getElementById('experienceContacts');
    experienceContact.innerHTML=htmlContact;
    //se ci sono feedback sull'esperienza questi vengono caricati creando una serie di card per ogni valutazione
    if(resFeedback.ok){
        const feedback=await resFeedback.json();
        if(feedback.length>0){
            let feedbackHTML='';
            feedback.forEach(f=>{
                feedbackHTML+=`<div class="card flex-shrink-0" style="width: 18rem;">
                <div class="card-body">
                <h6 class="card-subtitle mb-2 text-body-secondary text-center">${escapeHtml(f.nome)}</h6>  
                    <div class="mt-3"><wa-rating label="Rating" readonly value="${f.voto}" size="xl"></wa-rating></div>      
                    <p class="card-text mt-3 fw-light fst-italic">${escapeHtml(f.commento)}</p>    
                </div>
                </div>`;
            });
            const feedbackCards=document.getElementById('experienceFeedback');
            feedbackCards.innerHTML=feedbackHTML;
        }
    }
    } catch (error) {
        console.error("Errore dettaglio esperienza:", error);
        appContainer.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

/*----------------------------------------------------------------------------------------------*/
/*     FUNZIONI RELATIVE ALLA GESTIONE DELL'INSERIMENTO DELLA PRENOTAZIONE LATO VISITATORE      */
/*----------------------------------------------------------------------------------------------*/

// funzione utilizzata per la creazione del calendario per effettuare la prenotazione dell'esperienza
async function caricaCalendarioPrenotazione(idEsperienza) {
    const response=await fetch(`/api/esperienze/${idEsperienza}/orari`);
    if(!response.ok){
        return;
    }
    //recupero tutti i periodi disponibili per l'esperienza
    const orari=await response.json();
    //uso questa funzione per formattare la data, dato che flatpickr restituisce oggetti date (quindi con giorno, orario ecc..)
    //mentre nel database le date sono salvate nel formato "YY-MM-DD"
    function formattaData(data){
        const anno=data.getFullYear();
        const mese=String(data.getMonth()+1).padStart(2,'0');
        const giorno=String(data.getDate()).padStart(2,'0');
        return `${anno}-${mese}-${giorno}`;
    }
    //funzione che utilizzp per controllare se la data è disponibile o meno
    //nessuna riga ritornata=>data non disponibile
    function fasceOrariePerData(data){
        const dataStr=formattaData(data);
        const giornoDb=data.getDay()===0 ? 7 :data.getDay();
        return orari.filter(hour=>
            dataStr>=hour.data_inizio_validita && dataStr<=hour.data_fine_validita && hour.giorno_settimana===giornoDb);
        
    }
    flatpickr('#bookingCalendar',{
        inline:true, //impostato su vero mostra il calendario sulla pagina senza altra azioni
        locale: 'it',
        minDate: 'today', //faccio partire le date disponibili dalla data di oggi
        enable:[ //mi permette di abilitare le date che sono disponibili con l'uso della funzione fasceOrariePerData
            function(date){
                return fasceOrariePerData(date).length>0
            }
        ],
        onChange: function(selectedDates){  //recupera le fasce orarie relative al giorno selezionato e con creazioneSlotOrari crea i bottoni con gli orari
            if(selectedDates.length>0){
                const fasceOrarie=fasceOrariePerData(selectedDates[0]);
                creazioneSlotOrari(fasceOrarie, formattaData(selectedDates[0]),idEsperienza)
            }
        }
    });
}
//funzione per la creazione dei pulsanti per la selezione dell'orario di ingresso dopo aver selezionato una data disponiblie nella pagina di prenotazione
function creazioneSlotOrari(fasceOrarie, data, idEsperienza) {
    document.getElementById('bookingConfirmDiv').classList.add('d-none');
    const hourContainer=document.getElementById('bookingHour');
    hourContainer.innerHTML='';
    //creo gli orari di ingresso per ogni fascia oraria disponibile
    fasceOrarie.forEach(fascia=>{
        //trasformo gli orari in valori numerici di ora e minuti per semplificare la creazione degli orari di ingresso
        //lavorando come fossero minuti riesco a ciclare più facilmente per la creazione dei pulsanti ogni mezz'ora
        const [oraStart,minutiStart]=fascia.ora_inizio.split(':').map(Number);
        const [oraEnd,minutiEnd]=fascia.ora_fine.split(':').map(Number);
        const oraInizioMinuti=oraStart*60+minutiStart;
        const oraFineMinuti=oraEnd*60+minutiEnd;
        //fatta la conversione in minuti procedo alla creazione di un pulsante per ogni mezz'ora
        //l'ultimo pulsante creato è mezz'ora prima l'orario di chiusura
        for(let min=oraInizioMinuti; min<=oraFineMinuti-30; min+=30){
            //riconverto i minuti in ora dividendo il valore di minuti con 60 e con Math.floor tolgo i decimali, così ho l'ora pulita
            //quindi con padStart faccio in modo che tutte le ore siano composte da due cifre per dare uniformità ai pulsanti generati
            //es se l'ora ricavata dal calcolo è 8 allora aggiunge uno zero trasformandola in 08
            const ora=String(Math.floor(min/60)).padStart(2,'0');
            //per i minuti faccio più o meno la stessa cosa delle ore, ma invece della divisione uso il modulo così lavoro con i minuti restati
            const minuti=String(min%60).padStart(2,'0');
            //creo quindi il pulsante
            const orarioButton=`${ora}:${minuti}`;
            const button=document.createElement('button');
            button.type='button';
            button.className='btn btn-outline-dark';
            button.textContent=orarioButton;
            button.onclick=()=>selezioneSlot(button,idEsperienza, data, orarioButton);
            hourContainer.appendChild(button);
        }
    })
    document.getElementById('bookingHourDiv').classList.remove('d-none');
    
}
//dato che per salvare la prenotazione ho bisogno che l'utente sia loggato, per come è strutturata l'applicazione
//bisognerebbe fare in modo di salvare lo stato dellla prenotazione dopo aver fatto la selezione senza login
//ho deciso di far fare prima il login all'utente prima di procedere con la prenotazione così da risolvere il problema con questa funzione
async function caricaPaginaPrenotazione(idEsperienza) {
    const utente=localStorage.getItem('utenteMuseo');
    //se l'utente non è loggato allora gli faccio fare il login altrimenti procedo con la pagina di prenotazione
    if(!utente){
        await caricaPagina('login');
        document.getElementById('login-alert').innerHTML=`<div class="alert alert-warning alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Devi fare il login per effettuare una prenotazione
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        return;
    }
    const response=await fetch('booking.html');
    appContainer.innerHTML=await response.text();
    caricaCalendarioPrenotazione(idEsperienza);
}
//funzione che gestisce la parte dei pulsanti degli orari nella pagina di prenotazione
function selezioneSlot(button,idEsperienza, data, orario){
    const buttons=document.querySelectorAll('#bookingHour button');
    //ogni volta che viene selezionato un pulsante orario cambio il formato del pulsante
    //metto nello stato di default non cliccato prima tutti i pulsanti
    buttons.forEach(btn=>{
        btn.classList.remove('btn-dark');
        btn.classList.add('btn-outline-dark');
    });
    //e quindi poi cambio la formattazione solo al pulsante prenmuto
    button.classList.add('btn-dark');
    button.classList.remove('btn-outline-dark');
    //quindi creo dinamicamente il pulsante di conferma in modo da passare tutte le info che servono per la prenotazione
    const confirmDiv=document.getElementById('bookingConfirmDiv');    
    confirmDiv.innerHTML=`<button type="button" class="btn btn-dark" 
    onclick="salvaPrenotazione(${idEsperienza},'${data}','${orario}')">Conferma prenotazione</button>`;
    confirmDiv.classList.remove('d-none');
}
//funzione che richiama che permette di passare i dati al metodo per il salvataggio in db
async function salvaPrenotazione(idEsperienza, data, orario) {
    const alert=document.getElementById('bookingAlert');
    const nTicket=document.getElementById('ticketNumber').value;
    const datiUtente=JSON.parse(localStorage.getItem('utenteMuseo'));
    //invio i dati al metodo per il salvataggio in db
    try {
        const response=await fetch(`/api/prenotazioni/`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json','Authorization':`Bearer ${datiUtente.token}`},
            body: JSON.stringify({
                id_esperienza: idEsperienza,
                data_visita: data,
                ora_visita:orario,
                numero_biglietti: nTicket
            })
        });
        const dati=await response.json();
        if(response.ok){
            alert.innerHTML=`<div class="alert alert-success alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.messaggio}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`; 
            document.getElementById('bookingConfirmDiv').classList.add('d-none');  
        }else{
            alert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">${dati.error}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
        }
    } catch (error) {
        alert.innerHTML = `<div class="alert alert-danger alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3 shadow">Ops! Qualcosa è andato storto
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Chiudi"></button></div>`;
    }
}

//funzione di controllo se il token è valido o meno. 
/*facendo dei test mi sono accorto che se riavviavo il progetto in un secondo momento, dopo averlo eseguito, alcune funzionalità non andavano correttamente
questo perchè il token risultava scaduto e non gestivo in alcun modo questa problematica generando errori. 
E' stato necessario implementare questa funzione per gestire il problema, facendo un controllo sulla scadenza del token contenuta nel payload*/
function tokenScaduto(token){
    try {
        //divido il token sui punti con split e prendo l'elemento di indice 1 che è il payload che contiene la data di scadenza che mi serve in questo caso
        //e sostituisco i caratteri - e _ con + e / in quanto il JWT usa il Base64URL e a me serve il Base64
        const contr=token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        //ora che ho il valore in Base64 posso usarlo con atob che mi permette di trasformarlo in testo JSON che posso trasformare in un oggeto js con JSON.parse
        const payload=JSON.parse(atob(contr));
        //col valore exp del payload (la scadenza) posso verificare se il token è scaduto. Essendo exp in secondi devo moltiplicarlo per 1000 per confrontarlo con Date.now() la data attuale che viene espressa in millisecondi
        return payload.exp *1000<Date.now();
    } catch (error) {
        return true;
    }
}
//funzione utilizzata per inizializzare i campi orari di flatpickr. Inizialmente avevo usato input="time" che dava correttamente i range di minuti ma teneva conto dell'orario attuale
//es. se sono le 11:47 quando sto seelzionando gli orari invece di darmi nei minuti le opzioni: 00,15,30,45 mi dava 00,15,30,47. Voglio evitare questo comportamento e quindi utilizzo flatpick dato che lo avevo gia inserito nel progetto
function inizilizzaOrariFlatpickr(){
    flatpickr('.time-mat',{
        enableTime: true,   //attivo la selezione per ore e minuti
        noCalendar: true,   //disabilito il calendario
        dateFormat:'H:i',   //imposto il formato orario come HH:mm
        time_24hr:true,     //imposto il formato orario sulle 24h e non divisione tra am e pm
        minuteIncrement: 15,    //imposto l'incremento dei minuti in step di 15 minuti l'uno
        minTime:'00:00',        //imposto l'orario minimo selezionabile per la mattina
        maxTime:'14:00',        //imposto l'orario massimo selezionabile per la mattina
        //voglio evitare che l'utente inserisca un valore di minuti 'custom' es 33 minuti ma voglio mantenermi sulla selezione dei 15 minuti
        //quindi quando viene caricato il componente disabilito la modifica da tastiera lasciando la sola possibilità di scorrere i minuti tramite frecce
        //anche se utilizzo solo la variabile instance flatpickr richiede comunque 3 argomenti in quest'ordine quindi sono costretto a riempire i primi 2 argomenti anche se non li uso
        onReady: (selectedDates, dateStr, instance) => {    
        if (instance.minuteElement) {
            instance.minuteElement.readOnly = true;
        }
        //evito che venga inserita come ora di inizio dalle 13 in poi per la mattina così non si creano problemi nei controlli per distinguere se l'orario e della mattina o del pomeriggio
        if (instance.input.name.includes('start')) {
            instance.set('maxTime', '12:45');
        }
        }
    });
    flatpickr('.time-pom',{
        enableTime: true,
        noCalendar: true,
        dateFormat:'H:i',
        time_24hr:true,
        minuteIncrement: 15,
        minTime:'13:00',    //l'unica differenza con gli orari della mattina sono l'ora di inizio e di fine
        maxTime:'23:45',
        onReady: (selectedDates, dateStr, instance) => {
        if (instance.minuteElement) {
            instance.minuteElement.readOnly = true;
        }
        }
    });
    /*essendo i campi orari di flatpickr campi di testo e volendo limitare l'inputazione degli orari ai valori preimpostati, così come appena impostati non posso cancellare un orario inputato per errore nel campo una volta inserito
    quindi per ovviare a questo problema (tenendo limitata la scelta, se lasciassi la scelta libera potrei semplicemente aggiungere alle 2 configurazioni allowInput:true),
    aggiungo un listener ai vari campi orari che controlla se vengono premuti i tasti canc o backspace e nel caso azzero il campo*/
    document.querySelectorAll('.time-mat, .time-pom').forEach(input=>{
        input.addEventListener('keydown',(e)=>{
            if(e.key==='Backspace' || e.key==='Delete'){
                if(input._flatpickr){
                    input._flatpickr.clear();
                }
            }
        })
    })
}
//utlizzo questa funzione per gestire l'inserimento dei caratteri speciali, in modo tale che il testo inserito dagli utenti venga interpretato come testo e non codice
function escapeHtml(testo) {
    return String(testo)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}


//controllo della barra di navigazione ogni volta che il sito viene visitato
document.addEventListener('DOMContentLoaded', () => {
    aggiornaBarraNavigazione();
    caricaPagina('home');
});
