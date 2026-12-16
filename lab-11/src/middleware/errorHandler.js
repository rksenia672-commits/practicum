export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Маршрут не найден',
    path: req.originalUrl,
  });
}

export function errorHandler(error, req, res, next) {
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса.' });
  }
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Размер тела запроса превышает допустимый предел.' });
  }

  console.error(error);

  if (error.code === '23503') {
    return res.status(400).json({ error: 'Нельзя выполнить операцию: связанная запись не найдена или используется.' });
  }
  if (error.code === '23505') {
    return res.status(409).json({ error: 'Такая запись уже существует.' });
  }
  if (error.code === '23514' || error.code === '22P02') {
    return res.status(400).json({ error: 'Данные не прошли проверку ограничений базы данных.' });
  }

  return res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
}
