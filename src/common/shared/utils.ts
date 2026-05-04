export function cleanCharacterSpecial(
    value: string | null | undefined,
  ): string {
    if (typeof value !== 'string') return ''; 
    return value.replace(/\D/g, ''); 
  }