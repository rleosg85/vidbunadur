CREATE TABLE IF NOT EXISTS vid_stat_daily (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0 CHECK(total >= 0),
  PRIMARY KEY (day, event)
);
