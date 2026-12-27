-- Run once, on an empty database, after schema.sql
INSERT INTO conversations (title) VALUES
  ('בדיחה על תכנות'),
  ('מה זה MCP?'),
  ('רעיון לארוחת ערב');

INSERT INTO messages (conversation_id, role, content) VALUES
  (1, 'user', 'תספר לי בדיחה קצרה על תכנות'),
  (1, 'assistant', 'למה מתכנתים מעדיפים מצב כהה? כי אור מושך באגים!'),
  (2, 'user', 'מה זה MCP?'),
  (2, 'assistant', 'פרוטוקול שמאפשר ל-AI להשתמש בכלים ובמידע חיצוניים.'),
  (3, 'user', 'תן לי רעיון לארוחת ערב מהירה'),
  (3, 'assistant', 'שקשוקה עם לחם טרי וסלט.');