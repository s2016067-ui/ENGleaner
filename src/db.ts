import { Word } from './types';
import { PRESET_WORDS } from './data';
import { supabase } from './supabaseClient';

export async function getWords(): Promise<Word[]> {
  if (!import.meta.env.VITE_SUPABASE_URL) return PRESET_WORDS;

  const { data, error } = await supabase.from('words').select('*');
  if (error || !data) return PRESET_WORDS;

  return data.map((row: any) => ({
    id: row.id,
    word: row.word,
    partOfSpeech: row.part_of_speech,
    definition: row.definition,
    example: row.example,
    incorrectDescriptions: row.incorrect_descriptions || []
  }));
}
