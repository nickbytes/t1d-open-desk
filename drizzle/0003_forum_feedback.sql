CREATE TABLE forum_feedback (
  post_id TEXT NOT NULL REFERENCES forum_posts(id),
  actor TEXT NOT NULL,
  value TEXT NOT NULL CHECK(value IN ('helpful','needs-evidence')),
  submitted_at TEXT NOT NULL,
  PRIMARY KEY(post_id,actor)
);
CREATE INDEX forum_feedback_actor_day ON forum_feedback(actor,submitted_at);
CREATE INDEX forum_feedback_day ON forum_feedback(submitted_at);
CREATE INDEX forum_feedback_review ON forum_feedback(value,submitted_at,post_id);
CREATE INDEX forum_pending_actor ON forum_posts(status,submitter);

CREATE TABLE forum_reviews (
  post_id TEXT NOT NULL REFERENCES forum_posts(id),
  reviewer TEXT NOT NULL,
  decision TEXT NOT NULL CHECK(decision IN ('approve','reject','abstain')),
  reviewed_at TEXT NOT NULL,
  PRIMARY KEY(post_id,reviewer)
);
CREATE INDEX forum_reviews_day ON forum_reviews(reviewed_at);
CREATE INDEX forum_reviews_actor_day ON forum_reviews(reviewer,reviewed_at);
CREATE TRIGGER forum_resolve_review AFTER INSERT ON forum_reviews BEGIN
  UPDATE forum_posts SET status='rejected',reviewed_at=NEW.reviewed_at,body='',sources='[]',
    title=CASE WHEN kind='question' THEN '[removed]' ELSE NULL END
    WHERE NEW.decision='reject' AND id=NEW.post_id AND status='pending';
  UPDATE forum_posts SET status='approved',reviewed_at=NEW.reviewed_at
    WHERE NEW.decision='approve' AND id=NEW.post_id AND status='pending'
    AND (thread_id IS NULL OR EXISTS(SELECT 1 FROM forum_posts root WHERE root.id=forum_posts.thread_id AND root.status='approved'))
    AND (SELECT count(*) FROM forum_reviews WHERE post_id=NEW.post_id AND decision='approve')>=2;
END;
