#!/usr/bin/env node
/*
 * server.js — Interfaccia WEB per aggiornare Giri in Bici.
 *
 * Uso (dalla cartella principale del progetto):
 *     node JS/gestionale/server.js                  apre http://localhost:3000
 *     node JS/gestionale/server.js --porta=4000     un'altra porta
 *     node JS/gestionale/server.js --prova          mostra le anteprime ma non scrive nulla
 *     node JS/gestionale/server.js --senza-browser  non apre il browser da solo
 *
 */
"use strict";

require("./server/avvio/principale");
