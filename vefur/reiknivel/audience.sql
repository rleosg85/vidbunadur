CREATE TABLE IF NOT EXISTS vid_audience_daily (
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  bucket TEXT NOT NULL,
  amount INTEGER NOT NULL,
  PRIMARY KEY (day, kind, bucket)
) WITHOUT ROWID;
