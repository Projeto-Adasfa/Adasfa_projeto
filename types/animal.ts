export interface Animal {
  id: string;
  name: string;
  species: 'cao' | 'gato';
  sex: 'macho' | 'femea';
  size: 'P' | 'M' | 'G';
  age_description: string;
  description: string;
  photo_url: string;
  status: 'available' | 'adopted' | 'treatment';
}