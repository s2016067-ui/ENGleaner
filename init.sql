-- init.sql
-- Run this script in Supabase SQL editor to create the required schema.

create table if not exists words (
  id text primary key,
  word text not null,
  part_of_speech text,
  definition text,
  example text,
  incorrect_descriptions jsonb,
  created_at timestamptz default now()
);

-- Optional: insert preset words as an example. Adjust or remove as needed.
-- INSERT INTO words (id, word, part_of_speech, definition, example, incorrect_descriptions)
-- VALUES ('w1','Ephemeral','Adjective','Lasting for a very short time.','Fashions are ephemeral.', '[]'::jsonb);
