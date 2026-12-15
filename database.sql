-- Creazione del database del museo e selezione dello stesso per l'utilizzo
CREATE DATABASE museo_db;
USE museo_db;


-- Creazione dell'utente admin per la gestione del database
CREATE USER 'admin_museo'@'localhost' IDENTIFIED BY 'passwordMuseoAdm1!';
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

-- Tabella per i luoghi da visitare e le info per le pronotazioni
CREATE TABLE esperienze(
    id INT AUTO_INCREMENT PRIMARY KEY,
    luogo VARCHAR(100) NOT NULL,
    titolo VARCHAR(150) NOT NULL,
    descrizione TEXT NOT NULL,
    immagine_luogo VARCHAR(255) NOT NULL,
    indirizzo VARCHAR(255) NOT NULL DEFAULT '',
    telefono VARCHAR(30) NOT NULL DEFAULT '';    
    data_creazione TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella per la crezione del catalogo
CREATE TABLE elementi_catalogo(
    id INT AUTO_INCREMENT PRIMARY KEY,
    esperienze_id INT NOT NULL,
    titolo VARCHAR(150) NOT NULL,
    descrizione TEXT NOT NULL,
    url_immagine VARCHAR(255) NOT NULL,
    data_creazione TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (esperienze_id) REFERENCES esperienze(id) ON DELETE CASCADE
);


-- Tabella per la raccolta e gestione delle prenotazioni
CREATE TABLE prenotazioni(
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_utente INT,
    id_esperienza INT,
    data_visita DATE NOT NULL,
    ora_visita TIME NOT NULL,
    numero_biglietti INT NOT NULL DEFAULT 1,
    data_prenotazione DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_utente) REFERENCES utenti(id) ON DELETE CASCADE,
    FOREIGN KEY (id_esperienza) REFERENCES esperienze(id) ON DELETE CASCADE
);

-- Tabella per la raccolta dei feedback dei visitatori
CREATE TABLE feedback(
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_utente INT,
    id_esperienza INT,
    voto INT CHECK (voto >= 1 AND voto <= 5),
    commento TEXT,
    data_feedback DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_utente) REFERENCES utenti(id) ON DELETE CASCADE,
    FOREIGN KEY (id_esperienza) REFERENCES esperienze(id) ON DELETE CASCADE
);
-- Tabella per la raccolta degli orari per periodi delle esperienze
CREATE TABLE esperienze_orari (
    id INT AUTO_INCREMENT PRIMARY KEY,
    esperienza_id INT NOT NULL,
    giorno_settimana TINYINT NOT NULL,
    ora_inizio TIME NOT NULL,
    ora_fine TIME NOT NULL,
    data_inizio_validita DATE NOT NULL,
    data_fine_validita DATE NOT NULL,
    FOREIGN KEY (esperienza_id) REFERENCES esperienze(id) ON DELETE CASCADE
);
-- Tabella per inserire ciò che ogni esperienza ha da offrire
CREATE TABLE catalogo(
    id INT AUTO_INCREMENT PRIMARY KEY,
    esperienza_id INT NOT NULL,
    titolo VARCHAR(150) NOT NULL,
    descrizione TEXT NOT NULL,
    immagine VARCHAR(255) NOT NULL,
    FOREIGN KEY (esperienza_id) REFERENCES esperienze(id) ON DELETE CASCADE
);

