-- Creazione del database del museo e selezione dello stesso per l'utilizzo
CREATE DATABASE museo_db;
USE museo_db;


-- Creazione dell'utente admin per la gestione del database
CREATE USER 'admin_museo'@'localhost' IDENTIFIED BY 'passwordMuseoAdm1!'
-- Aggiungo tutti i permessi (scrittura, lettura, ecc..) all'intero database e ricarico la cache con le nuove regole di sicurezza
GRANT ALL PRIVILEGES ON museo_db.* TO 'admin_museo'@'localhost';
FLUSH PRIVILEGES;


-- Creazione delle tabelle del db

-- Tabella degli utenti con ruoli diversi per operatori e visitatori
CREATE TABLE utenti(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    ruolo ENUM('admin', 'visitatore') DEFAULT 'visitatore'
);

-- Tabella delle mostre ed eventi del museo
CREATE TABLE mostre(
    id INT AUTO_INCREMENT PRIMARY KEY,
    titolo VARCHAR(150) NOT NULL,
    descrizione TEXT,
    data_inizio DATE,
    data_fine DATE,
    posti_max INT NOT NULL
);

-- Tabella per la raccolta e gestione delle prenotazioni
CREATE TABLE prenotazioni(
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_utente INT,
    id_mostra INT,
    data_prenotazione DATETIME DEFAULT CURRENT_TIMESTAMP,
    numero_biglietti INT NOT NULL,
    FOREIGN KEY (id_utente) REFERENCES utenti(id) ON DELETE CASCADE,
    FOREIGN KEY (id_mostra) REFERENCES mostre(id) ON DELETE CASCADE
);

-- Tabella per la raccolta dei feedback dei visitatori
CREATE TABLE feedback(
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_utente INT,
    id_mostra INT,
    voto INT CHECK (voto >= 1 AND voto <= 5),
    commento TEXT,
    data_feedback DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_utente) REFERENCES utenti(id) ON DELETE CASCADE,
    FOREIGN KEY (id_mostra) REFERENCES mostre(id) ON DELETE CASCADE
);