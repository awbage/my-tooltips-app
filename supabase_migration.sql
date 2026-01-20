-- Добавление поля plugin_auth_code в таблицу projects
-- Выполните этот SQL в Supabase SQL Editor

-- Добавляем поле plugin_auth_code, если его еще нет
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS plugin_auth_code TEXT;

-- Создание уникального индекса для кода авторизации
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_plugin_auth_code 
ON projects(plugin_auth_code) 
WHERE plugin_auth_code IS NOT NULL;
