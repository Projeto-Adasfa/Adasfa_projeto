import { toWhatsAppDigits } from './phone';

export function buildWhatsAppUrl(params: {
  ngoWhatsapp: string | null | undefined;
  animalName: string;
  requestId: string;
  applicantName: string;
  applicantWhatsapp: string;
  applicantEmail: string;
  city: string;
  neighborhood: string;
  housingType: 'house' | 'apartment';
  hasOtherPets: boolean;
}): string | null {
  if (!params.ngoWhatsapp) return null;

  const digits = toWhatsAppDigits(params.ngoWhatsapp);
  const housingLabel = params.housingType === 'house' ? 'Casa' : 'Apartamento';
  const otherPetsLabel = params.hasOtherPets ? 'Sim' : 'Não';
  const text = [
    '🐾 *NOVA SOLICITAÇÃO DE ADOÇÃO · ADASFA*',
    'Olá, *Tainá Vieira - ADASFA Sergipe*!',
    'Segue uma nova solicitação para avaliação:',
    '',
    `*Protocolo:* ${params.requestId}`,
    `*Animal:* ${params.animalName}`,
    '',
    '*DADOS DO ADOTANTE*',
    `*Nome:* ${params.applicantName}`,
    `*WhatsApp:* ${params.applicantWhatsapp}`,
    `*E-mail:* ${params.applicantEmail}`,
    `*Cidade/UF:* ${params.city}`,
    `*Bairro:* ${params.neighborhood}`,
    '',
    '*LAR E ROTINA*',
    `*Tipo de moradia:* ${housingLabel}`,
    `*Já tem outros pets?* ${otherPetsLabel}`,
    '*Compromisso assumido:*',
    '_Comprometo-me a cuidar com responsabilidade, oferecer alimentação, abrigo, cuidados veterinários e afeto durante toda a vida do animal, sem abandono ou maus-tratos._',
    '',
    '*Status:* Pendente de avaliação',
    'A solicitação foi registrada no sistema. Entrem em contato com a pessoa para dar continuidade à avaliação.',
  ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
