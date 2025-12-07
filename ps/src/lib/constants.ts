export const GENRES = [
  { value: 'programming', label: 'Программирование' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'database', label: 'Базы данных' },
  { value: 'mobile', label: 'Мобильная разработка' },
  { value: 'data-science', label: 'Data Science' },
  { value: 'devops', label: 'DevOps' },
  { value: 'design', label: 'Дизайн' },
  { value: 'testing', label: 'Тестирование' },
  { value: 'ai', label: 'Искусственный интеллект' },
  { value: 'security', label: 'Кибербезопасность' },
  { value: 'cloud', label: 'Облачные технологии' }
] as const

export const DIFFICULTIES = [
  { value: 'beginner', label: 'Начинающий' },
  { value: 'intermediate', label: 'Средний' },
  { value: 'advanced', label: 'Продвинутый' },
  { value: 'expert', label: 'Эксперт' }
] as const

export const LANGUAGES = [
  { value: 'russian', label: 'Русский' },
  { value: 'english', label: 'Английский' },
  { value: 'german', label: 'Немецкий' },
  { value: 'french', label: 'Французский' }
] as const

export const getGenreDisplayName = (genre: string) => {
  const found = GENRES.find(g => g.value === genre)
  return found?.label || genre
}

export const getDifficultyDisplayName = (difficulty: string) => {
  const found = DIFFICULTIES.find(d => d.value === difficulty)
  return found?.label || difficulty
}

export const getLanguageDisplayName = (language: string) => {
  const found = LANGUAGES.find(l => l.value === language)
  return found?.label || language
}