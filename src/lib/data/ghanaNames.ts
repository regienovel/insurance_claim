// Authentic Ghanaian names for insurance claims demo
// Includes Akan day names, Ewe, Ga, Dagbani, and other ethnic group names

export const maleFirstNames: string[] = [
  'Kwame', 'Kofi', 'Yaw', 'Kwesi', 'Kojo', 'Nana', 'Akwasi', 'Ebo',
  'Kwaku', 'Fiifi', 'Papa', 'Kobby', 'Kwadwo', 'Kwabena', 'Opoku',
  'Osei', 'Asamoah', 'Baffour', 'Daasebre', 'Togbe', 'Nii', 'Numo',
  'Tetteh', 'Teye', 'Nartey', 'Lartey', 'Adom', 'Ofori', 'Boateng',
  'Mensah', 'Adu', 'Daniel', 'Emmanuel', 'Samuel', 'Isaac', 'Joseph',
  'Michael', 'Bernard', 'Francis', 'Patrick', 'Stephen', 'Richard',
  'Frederick', 'Solomon', 'Benjamin', 'Augustine', 'Desmond', 'Richmond',
  'Prince', 'Eric', 'Collins', 'Felix', 'Godfred', 'Prosper', 'Bright',
  'Clement', 'Albert', 'Dominic', 'Evans', 'Gideon', 'Kelvin', 'Maxwell',
  'Nelson', 'Oscar', 'Raymond', 'Vincent', 'William', 'Yeboah', 'Abubakari',
  'Abdul-Razak', 'Mohammed', 'Ibrahim', 'Salifu', 'Yakubu', 'Alhassan',
];

export const femaleFirstNames: string[] = [
  'Ama', 'Akua', 'Abena', 'Efua', 'Adwoa', 'Afia', 'Akosua', 'Yaa',
  'Esi', 'Araba', 'Ekua', 'Adjoa', 'Afua', 'Maame', 'Nana', 'Abenaa',
  'Akuah', 'Aba', 'Adoma', 'Dufie', 'Serwaa', 'Birago', 'Konadu',
  'Pokua', 'Achiaa', 'Nyarko', 'Boatemaa', 'Adomaa', 'Mansah', 'Sika',
  'Grace', 'Comfort', 'Patience', 'Mercy', 'Gladys', 'Florence', 'Beatrice',
  'Elizabeth', 'Juliana', 'Millicent', 'Priscilla', 'Gifty', 'Linda',
  'Doris', 'Janet', 'Sandra', 'Rita', 'Lydia', 'Naomi', 'Rebecca',
  'Cynthia', 'Esther', 'Agnes', 'Josephine', 'Patricia', 'Vivian',
  'Harriet', 'Felicia', 'Theresa', 'Margaret', 'Faustina', 'Vida',
  'Emelia', 'Francisca', 'Bernice', 'Evelyn', 'Cecilia', 'Rosemary',
  'Fatima', 'Amina', 'Rashida', 'Zainab', 'Mariam', 'Salamatu',
];

export const lastNames: string[] = [
  'Mensah', 'Asante', 'Osei', 'Boateng', 'Agyemang', 'Frimpong',
  'Owusu', 'Adjei', 'Acheampong', 'Amoah', 'Appiah', 'Bonsu',
  'Darko', 'Edusei', 'Gyamfi', 'Danso', 'Amponsah', 'Antwi',
  'Badu', 'Baah', 'Boakye', 'Donkor', 'Dankwa', 'Fosu',
  'Kyei', 'Koranteng', 'Kumi', 'Marfo', 'Manu', 'Nyame',
  'Ntiamoah', 'Obeng', 'Opoku', 'Ofori', 'Poku', 'Sarpong',
  'Sekyere', 'Takyi', 'Tawiah', 'Yeboah', 'Addai', 'Adomako',
  'Afriyie', 'Akowuah', 'Amankwah', 'Ansah', 'Asare', 'Atta',
  'Awuah', 'Brobbey', 'Duah', 'Essien', 'Hammond', 'Inkoom',
  'Konadu', 'Kumah', 'Larbi', 'Nkrumah', 'Oduro', 'Prempeh',
  'Quaye', 'Tetteh', 'Sackey', 'Nartey', 'Laryea', 'Amuzu',
  'Addo', 'Adu', 'Ankrah', 'Lamptey', 'Dodoo', 'Vanderpuije',
];

/**
 * Returns a random Ghanaian name with first name, last name, and full name.
 * Randomly selects from male or female first names with equal probability.
 */
export function getRandomName(): {
  firstName: string;
  lastName: string;
  fullName: string;
} {
  const isMale = Math.random() < 0.5;
  const firstNameList = isMale ? maleFirstNames : femaleFirstNames;
  const firstName = firstNameList[Math.floor(Math.random() * firstNameList.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

  return {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
  };
}
