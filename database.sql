/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.14-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: museo_db
-- ------------------------------------------------------
-- Server version	10.11.14-MariaDB-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `museo_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `museo_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;

USE `museo_db`;

-- Creazione dell'utente admin per la gestione del database
CREATE USER IF NOT EXISTS 'admin_museo'@'localhost' IDENTIFIED BY 'passwordMuseoAdm1!';
-- Aggiungo tutti i permessi (scrittura, lettura, ecc..) all'intero database e ricarico la cache con le nuove regole di sicurezza
GRANT ALL PRIVILEGES ON museo_db.* TO 'admin_museo'@'localhost';
FLUSH PRIVILEGES;
--
-- Table structure for table `catalogo`
--

DROP TABLE IF EXISTS `catalogo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `catalogo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `esperienza_id` int(11) NOT NULL,
  `titolo` varchar(150) NOT NULL,
  `descrizione` text NOT NULL,
  `immagine` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `esperienza_id` (`esperienza_id`),
  CONSTRAINT `catalogo_ibfk_1` FOREIGN KEY (`esperienza_id`) REFERENCES `esperienze` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `catalogo`
--

LOCK TABLES `catalogo` WRITE;
/*!40000 ALTER TABLE `catalogo` DISABLE KEYS */;
INSERT INTO `catalogo` VALUES
(1,1,'Collezione d\'armi del Principe Guglielmo Romanazzi Carducci','Fra il patrimonio culturale-artistico del Comune di Putignano, spicca la collezione d\'armi del Principe Guglielmo Romanazzi Carducci. \r\nAppassionato di caccia, sport e duelli, il Principe diede avvio a una collezione di splendidi pezzi, oggi esposti nella Sala delle Armi del Museo Civico Romanazzi Carducci. \r\nPer esperti, appassionati e tutti i curiosi ci sarà l’occasione di approfondire questa splendida raccolta.','immagine_catalogo-1797326926713.jpg'),
(2,1,'La sala gialla','La sala gialla è l\'ambiente più affascinante dell\'intero edificio, grazie ai suoi arredi d\'epoca che riflettono la moda e il gusto del tempo. Tutti i mobili sono stati oggetto di un recentissimo restauro (2015) che li ha riportati al loro antico splendore. Anche in questa sala, la volta è riccamente decorata con un soggetto mitologico.','immagine_catalogo-1797343635283.jpg'),
(3,1,'Giuseppe Albano','Il Museo accoglie la Collezione civica Giuseppe Albano (1899-1967), scultore putignanese, attivo tra la Puglia e Firenze.','immagine_catalogo-1797890202759.jpg');
/*!40000 ALTER TABLE `catalogo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `esperienze`
--

DROP TABLE IF EXISTS `esperienze`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `esperienze` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `luogo` varchar(100) NOT NULL,
  `titolo` varchar(150) NOT NULL,
  `descrizione` text NOT NULL,
  `immagine_luogo` varchar(255) NOT NULL,
  `data_creazione` timestamp NULL DEFAULT current_timestamp(),
  `indirizzo` varchar(255) NOT NULL DEFAULT '',
  `telefono` varchar(30) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `esperienze`
--

LOCK TABLES `esperienze` WRITE;
/*!40000 ALTER TABLE `esperienze` DISABLE KEYS */;
INSERT INTO `esperienze` VALUES
(1,'Museo Romanazzi Carducci','Visita al museo','Il Museo Principe Guglielmo Romanazzi Carducci di Santo Mauro, aperto al pubblico il 4 febbraio 2017, costituisce uno dei monumenti più significativi del patrimonio artistico della Puglia, prestigioso esempio di palazzo storico ottocentesco con un piano nobile che conserva ancora integro l’arredo originale. Il percorso di visita si estende per una ventina di ambienti tra mobili d’epoca, preziosi suppellettili e dipinti del XVII-XX secolo.','immagine_luogo-1795958313564.jpg','2026-11-20 09:39:07','Piazza Plebiscito, 16, 70017 Putignano BA','080 236 7269'),
(2,'Cittadella del Carnevale di Putignano','Visite guidate alla Cittadella','La Nuova Cittadella del Carnevale è sita nella periferia della città di Putignano. Ospita 5 hangar imponenti, solo le porte sono larghe 12 metri ed altrettanto alte. Questi luoghi sono vissuti quotidianamente dai Maestri Cartapestai e centinaia di collaboratori.  Qui l’immaginazione è in grado di esprimersi senza alcun limite, con le mani sapienti dei Maestri Cartapestai si realizzano i Giganti di Cartapesta. Infatti sono vere e proprie opere uniche, macchine sceniche automatiche alte quanto un palazzo di 5 piani, rivestite di uno strato sottile di carta.','immagine_luogo-1796852158769.jpg','2026-12-06 11:34:12','Viale Cristoforo Colombo, 122, 70017 Putignano BA','+39 375 545 35 15'),
(3,'Grotte del Trullo','Visita guidata alle Grotte','La Grotta del Trullo, conosciuta anche come Grotta di Putignano, è forse la grotta carsica più suggestiva del territorio pugliese.\r\nLe dimensioni modeste e l’incredibile quantità di stalagmiti e stalattiti rendono la Grotta un vero e proprio gioiello di bellezza millenaria.\r\nÈ l’unica grotta protetta da un trullo ed è la prima grotta aperta al turismo in Puglia.\r\nImmergiti nell‘esplorazione dell’unica grotta al mondo custodita da un Trullo Monumentale, per un suggestivo mondo sotterraneo pieno di segreti e curiosità.\r\nIl nostro staff è composto da guide esperte e simpatiche: vi accompagneranno in una emozionante esplorazione della natura nella splendida cornice della Puglia.','immagine_luogo-1797868743179.jpg','2026-12-14 11:56:56','SS 172 tratto Putignano-Turi, 70017 Putignano BA','+39 080 491 2113');
/*!40000 ALTER TABLE `esperienze` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `esperienze_orari`
--

DROP TABLE IF EXISTS `esperienze_orari`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `esperienze_orari` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `esperienza_id` int(11) NOT NULL,
  `giorno_settimana` tinyint(4) NOT NULL,
  `ora_inizio` time NOT NULL,
  `ora_fine` time NOT NULL,
  `data_inizio_validita` date NOT NULL,
  `data_fine_validita` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `esperienza_id` (`esperienza_id`),
  CONSTRAINT `esperienze_orari_ibfk_1` FOREIGN KEY (`esperienza_id`) REFERENCES `esperienze` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `esperienze_orari`
--

LOCK TABLES `esperienze_orari` WRITE;
/*!40000 ALTER TABLE `esperienze_orari` DISABLE KEYS */;
INSERT INTO `esperienze_orari` VALUES
(1,1,1,'09:00:00','13:00:00','2026-11-01','2030-12-20'),
(2,1,1,'16:00:00','19:00:00','2026-11-01','2030-12-20'),
(3,1,3,'09:00:00','13:00:00','2026-11-01','2030-12-20'),
(4,1,3,'16:00:00','19:00:00','2026-11-01','2030-12-20'),
(5,1,4,'09:00:00','13:00:00','2026-11-01','2030-12-20'),
(6,1,4,'16:00:00','20:30:00','2026-11-01','2030-12-20'),
(7,1,5,'09:00:00','13:00:00','2026-11-01','2030-12-20'),
(8,1,5,'16:00:00','20:30:00','2026-11-01','2030-12-20'),
(9,1,6,'09:00:00','13:00:00','2026-11-01','2030-12-20'),
(10,1,6,'16:00:00','20:30:00','2026-11-01','2030-12-20'),
(11,1,7,'16:00:00','20:30:00','2026-11-01','2030-12-20'),
(12,2,1,'10:00:00','12:00:00','2027-01-01','2027-12-31'),
(13,2,1,'15:00:00','17:00:00','2027-01-01','2027-12-31'),
(14,2,2,'10:00:00','12:00:00','2027-01-01','2027-12-31'),
(15,2,2,'15:00:00','18:00:00','2027-01-01','2027-12-31'),
(16,2,5,'09:00:00','13:00:00','2027-01-01','2027-12-31'),
(17,2,6,'09:00:00','11:00:00','2027-01-01','2027-12-31'),
(18,2,1,'08:00:00','12:00:00','2028-01-01','2028-12-31'),
(19,2,1,'15:00:00','18:00:00','2028-01-01','2028-12-31'),
(20,2,3,'09:00:00','13:00:00','2028-01-01','2028-12-31'),
(21,2,3,'16:00:00','18:00:00','2028-01-01','2028-12-31'),
(22,2,6,'08:00:00','13:00:00','2028-01-01','2028-12-31'),
(23,2,6,'14:00:00','18:00:00','2028-01-01','2028-12-31'),
(24,3,1,'10:00:00','12:00:00','2026-10-01','2027-05-31'),
(25,3,1,'14:30:00','16:30:00','2026-10-01','2027-05-31'),
(26,3,2,'10:00:00','12:00:00','2026-10-01','2027-05-31'),
(27,3,2,'14:30:00','16:30:00','2026-10-01','2027-05-31'),
(28,3,3,'10:00:00','12:00:00','2026-10-01','2027-05-31'),
(29,3,3,'14:30:00','16:30:00','2026-10-01','2027-05-31'),
(30,3,4,'10:00:00','12:00:00','2026-10-01','2027-05-31'),
(31,3,4,'14:30:00','16:30:00','2026-10-01','2027-05-31'),
(32,3,5,'10:00:00','12:00:00','2026-10-01','2027-05-31'),
(33,3,5,'14:30:00','16:30:00','2026-10-01','2027-05-31'),
(34,3,6,'10:00:00','12:00:00','2026-10-01','2027-05-31'),
(35,3,6,'14:30:00','16:30:00','2026-10-01','2027-05-31'),
(36,3,7,'10:00:00','12:00:00','2026-10-01','2027-05-31'),
(37,3,7,'14:30:00','16:30:00','2026-10-01','2027-05-31'),
(38,3,1,'10:00:00','12:00:00','2027-06-01','2027-09-30'),
(39,3,1,'14:30:00','17:30:00','2027-06-01','2027-09-30'),
(40,3,2,'10:00:00','12:00:00','2027-06-01','2027-09-30'),
(41,3,2,'14:30:00','17:30:00','2027-06-01','2027-09-30'),
(42,3,3,'10:00:00','12:00:00','2027-06-01','2027-09-30'),
(43,3,3,'14:30:00','17:30:00','2027-06-01','2027-09-30'),
(44,3,4,'10:00:00','12:00:00','2027-06-01','2027-09-30'),
(45,3,4,'14:30:00','17:30:00','2027-06-01','2027-09-30'),
(46,3,5,'10:00:00','12:00:00','2027-06-01','2027-09-30'),
(47,3,5,'14:30:00','17:30:00','2027-06-01','2027-09-30'),
(48,3,6,'10:00:00','12:00:00','2027-06-01','2027-09-30'),
(49,3,6,'14:30:00','17:30:00','2027-06-01','2027-09-30'),
(50,3,7,'10:00:00','12:00:00','2027-06-01','2027-09-30'),
(51,3,7,'14:30:00','17:30:00','2027-06-01','2027-09-30');
/*!40000 ALTER TABLE `esperienze_orari` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_utente` int(11) DEFAULT NULL,
  `id_esperienza` int(11) DEFAULT NULL,
  `voto` int(11) DEFAULT NULL CHECK (`voto` >= 1 and `voto` <= 5),
  `commento` text DEFAULT NULL,
  `data_feedback` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_feedback` (`id_utente`,`id_esperienza`),
  KEY `id_esperienza` (`id_esperienza`),
  CONSTRAINT `feedback_ibfk_1` FOREIGN KEY (`id_utente`) REFERENCES `utenti` (`id`) ON DELETE CASCADE,
  CONSTRAINT `feedback_ibfk_2` FOREIGN KEY (`id_esperienza`) REFERENCES `esperienze` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback`
--

LOCK TABLES `feedback` WRITE;
/*!40000 ALTER TABLE `feedback` DISABLE KEYS */;
INSERT INTO `feedback` VALUES
(1,5,1,5,'Davvero una bellissima esperienza!','2026-12-05 10:59:44'),
(2,5,2,4,'','2026-12-28 13:55:59');
/*!40000 ALTER TABLE `feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prenotazioni`
--

DROP TABLE IF EXISTS `prenotazioni`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `prenotazioni` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_utente` int(11) DEFAULT NULL,
  `id_esperienza` int(11) DEFAULT NULL,
  `data_visita` date NOT NULL,
  `ora_visita` time NOT NULL,
  `numero_biglietti` int(11) NOT NULL DEFAULT 1,
  `data_prenotazione` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `id_utente` (`id_utente`),
  KEY `id_esperienza` (`id_esperienza`),
  CONSTRAINT `prenotazioni_ibfk_1` FOREIGN KEY (`id_utente`) REFERENCES `utenti` (`id`) ON DELETE CASCADE,
  CONSTRAINT `prenotazioni_ibfk_2` FOREIGN KEY (`id_esperienza`) REFERENCES `esperienze` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_biglietti` CHECK (`numero_biglietti` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prenotazioni`
--

LOCK TABLES `prenotazioni` WRITE;
/*!40000 ALTER TABLE `prenotazioni` DISABLE KEYS */;
INSERT INTO `prenotazioni` VALUES
(1,5,1,'2026-12-12','10:00:00',1,'2026-12-05 10:48:31'),
(3,5,3,'2027-01-08','10:30:00',2,'2026-12-27 10:52:56'),
(4,5,2,'2027-01-02','09:00:00',2,'2026-12-28 13:53:52');
/*!40000 ALTER TABLE `prenotazioni` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `utenti`
--

DROP TABLE IF EXISTS `utenti`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `utenti` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `ruolo` enum('admin','visitatore') DEFAULT 'visitatore',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `utenti`
--

LOCK TABLES `utenti` WRITE;
/*!40000 ALTER TABLE `utenti` DISABLE KEYS */;
INSERT INTO `utenti` VALUES
(3,'Giulia Bianchi','giulia@email.it','$2b$10$jhhjtCg1qeH8T4sdVgyTRe/..U..I8UBW1Z/6FS1ilBGZXj2SMEGi','admin'),
(4,'Mario Rossi','inventato@inventato.it','$2b$10$PdhTzgX5eCig6AIOmAdH5uGGE87WJWKy4r1azEzU9W/TuqgrH4KjG','visitatore'),
(5,'Mario Rossini','test@test.it','$2b$10$/FC67PhjP3sW6GzObR39ZeWYB9d04Eeqe2iA22LKQFxemxurRxzym','admin'),
(7,'Luigi Bernardi','test2@test.it','$2b$10$J3sHPcTxdbsW8eukboq5vuHqHzZsbxW1gUj.Y2oCmuvUcMQ2rWuvm','visitatore');
/*!40000 ALTER TABLE `utenti` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-29 12:37:54
