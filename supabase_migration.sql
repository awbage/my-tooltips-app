-- Создание таблицы для хранения кодов авторизации плагина
-- Выполните этот SQL в Supabase SQL Editor

CREATE TABLE IF NOT EXISTS plugin_auth_codes (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  auth_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Создание индекса для быстрого поиска по user_id
CREATE INDEX IF NOT EXISTS idx_plugin_auth_codes_user_id ON plugin_auth_codes(user_id);

-- Создание индекса для быстрого поиска по auth_code
CREATE INDEX IF NOT EXISTS idx_plugin_auth_codes_auth_code ON plugin_auth_codes(auth_code);

-- Включение RLS (Row Level Security)
ALTER TABLE plugin_auth_codes ENABLE ROW LEVEL SECURITY;

-- Политика: пользователи могут читать только свои коды
CREATE POLICY "Users can read their own auth codes"
  ON plugin_auth_codes
  FOR SELECT
  USING (auth.uid() = user_id);

-- Политика: пользователи могут создавать только свои коды
CREATE POLICY "Users can insert their own auth codes"
  ON plugin_auth_codes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Политика: пользователи могут обновлять только свои коды
CREATE POLICY "Users can update their own auth codes"
  ON plugin_auth_codes
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггер для автоматического обновления updated_at
CREATE TRIGGER update_plugin_auth_codes_updated_at
  BEFORE UPDATE ON plugin_auth_codes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
