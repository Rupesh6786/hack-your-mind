import { EventEmitter } from 'events';

// Use a global event emitter to handle errors centrally
export const errorEmitter = new EventEmitter();
