-- Cari Soal Yuk (Mabar): posisi terakhir tiap murid. Jalankan sekali di Neon SQL Editor.
alter table room_players add column if not exists pos jsonb;
