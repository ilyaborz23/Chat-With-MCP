INSERT INTO conversations (title) VALUES ('בדיחה על תכנות');

INSERT INTO messages (conversation_id, role, content) VALUES
  (1, 'user', 'תספר לי בדיחה קצרה על תכנות'),
  (1, 'assistant', 'למה מתכנתים מעדיפים מצב כהה? כי אור מושך באגים!');