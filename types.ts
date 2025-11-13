export type ClientType = 'banco' | 'dupree' | 'natura' | 'auna';

export interface Account {
  // Common fields that might exist across types
  camp: string;
  prod: string;
  dtotal: string;
  mcamp: string;
  dias: string;
  
  // Old fields for banco/dupree/natura (now optional)
  mcap?: string;
  desc?: string;

  // New fields for AUNA (optional)
  mon?: string;
  idd?: string;
  grupo?: string;
  paciente?: string;
  numCuotas?: string | number;
  numTarjeta?: string;
  fechaProceso?: string;
  permanencia?: string;
  obs?: string;
  fecUltPago?: string;
  condonacion?: string;
  marcaProcesadora?: string;
  tramo?: string;
  escaleraDescuento?: string;
  afiliado?: string;
}

export interface Client {
  rz: string;
  doc: string;
  dir: string;
  edad: string;
  sal: string;
  phones: string[];
  cuenta: Account;
}

export type MessageRole = 'system' | 'user' | 'assistant';

export interface Message {
  role: MessageRole;
  content: string;
  breakpoint?: string;
}

export type ContactType = 'Titular' | 'Tercero' | 'No Contactable';

export interface Tipificacion {
  contactType: ContactType;
  result: string;
  observation: string;
  commitments: Commitment[];
}

export interface Commitment {
  amount: string;
  date: string;
  type: string;
  upload: boolean;
}

export interface CallLog extends Omit<Tipificacion, 'commitments'> {
  clientName: string;
}

export interface BreakpointRegex {
    [key: string]: RegExp;
}