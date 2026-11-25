import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { validationError } from './errors';

export function normalizeBrazilianPhone(input: string): string {
  const raw = input.trim();
  const phone =
    parsePhoneNumberFromString(raw, 'BR') ?? parsePhoneNumberFromString(raw);

  if (!phone || !phone.isValid() || phone.country !== 'BR') {
    throw validationError('Telefone WhatsApp inválido.', [
      { field: 'applicantWhatsapp', message: 'Informe um telefone brasileiro válido.' },
    ]);
  }

  return phone.format('E.164');
}

export function toWhatsAppDigits(e164OrRaw: string): string {
  const digits = e164OrRaw.replace(/\D/g, '');
  if (!digits) {
    throw validationError('Número WhatsApp da ONG inválido.');
  }
  return digits;
}
