import { EventEmitter } from 'events';

// Este es un emisor de eventos simple para desacoplar el manejo de errores.
// No necesita ser modificado.
export const errorEmitter = new EventEmitter();
