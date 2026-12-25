/** "de" before a name in Catalan: "de Marta", but "d’Anna" and "d’Hèctor". A figure keeps "de". */
export const de = (name: string) => (/^h?[aeiouàèéíïòóúü]/i.test(name) ? `d’${name}` : `de ${name}`);
