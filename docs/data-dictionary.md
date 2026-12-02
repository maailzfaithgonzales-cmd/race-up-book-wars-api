# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-02, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | ; PK | Unique ID for this answer row. |
| `player_id` | integer | no |  | UNIQUE (uq_one_answer_per_player_question); ; FK REFERENCES players(player_id) ON DELETE CASCADE | Which player submitted this answer. Part of the unique constraint so a player answers each question once. |
| `question_id` | integer | no |  | UNIQUE (uq_one_answer_per_player_question); ; FK REFERENCES questions(question_id) ON DELETE CASCADE | Which question was answered. Part of the unique constraint so a player answers each question once. |
| `choice_index` | integer | no |  |  | The zero-based index of the choice the player picked. |
| `is_correct` | boolean | no |  |  | Whether the chosen choice was the correct answer. Never leaked to players in API responses. |
| `answered_at` | timestamp with time zone | no | `now()` |  | When the answer was submitted, measured by the server. |

### `book_effects`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `book_effect_id` | integer | no | auto number | ; PK | Unique ID for this book effect. |
| `effect_type` | character varying(50) | no |  |  | The kind of shelf effect (e.g., mystery book, bonus, penalty). |
| `effect_value` | integer | no |  |  | How many shelf positions the effect moves the player. |

### `exp_transactions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `transaction_id` | integer | no | auto number | ; PK | Unique ID for this EXP award transaction. |
| `user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT | Which user received the EXP. |
| `session_id` | integer | no |  | ; FK REFERENCES game_sessions(session_id) ON DELETE RESTRICT | Which game session this EXP was awarded for. |
| `host_user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT | Which host awarded the EXP. |
| `exp_amount` | integer | no |  | CHECK (ck_exp_amount_positive) | How many EXP points were awarded. Must be positive. |
| `awarded_at` | timestamp with time zone | no | `now()` |  | When the EXP was awarded. |

### `game_sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | ; PK | Unique ID for this game session. |
| `host_user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT | Which host created and runs this game. |
| `set_id` | integer | no |  | ; FK REFERENCES question_sets(set_id) ON DELETE RESTRICT | Which question set this game uses. |
| `status` | character varying(20) | no | `'WAITING'` | ; CHECK (ck_sessions_status_valid) | Game status: WAITING, PLAYING, or ENDED. |
| `created_at` | timestamp with time zone | no | `now()` |  | When the session was created. |
| `started_at` | timestamp with time zone | yes |  |  | When the host started the game (set to now on WAITING→PLAYING). |
| `time_limit_sec` | integer | no | `30` | ; CHECK (ck_sessions_time_limit_positive) | Overall game timer in seconds. |
| `ended_at` | timestamp with time zone | yes |  |  | When the host ended the game (set to now on PLAYING→ENDED). |
| `join_code` | character varying(6) | no |  | UNIQUE (game_sessions_join_code_key); CHECK (ck_sessions_join_code_six_digits);  | Six-digit join code players use to join. Never starts with 0. |
| `max_players` | integer | no | `30` | ; CHECK (ck_sessions_max_players_positive) | Maximum number of players who can join. |
| `current_position` | integer | no | `0` |  | The current 1-based question position. 0 in WAITING, 1 when PLAYING starts. |
| `question_started_at` | timestamp with time zone | yes |  |  | When the current question started, used to measure answer time. Reset on each question advance. |

### `leaderboard`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `entry_id` | integer | no | auto number | PK;  | Unique ID for this leaderboard entry. |
| `player_id` | integer | no |  | UNIQUE (leaderboard_player_id_key); FK REFERENCES players(player_id) ON DELETE CASCADE;  | Which player this entry is for. One entry per player per session. |
| `score` | integer | no | `0` |  | The player's final score (shelf_position). |
| `rank_position` | integer | no |  | CHECK (ck_leaderboard_rank_positive);  | The player's rank. Ties share a rank (1, 1, 3...). |
| `achieved_at` | timestamp with time zone | no | `now()` |  | When this leaderboard entry was recorded. |

### `player_question_progress`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `progress_id` | integer | no | auto number | ; PK | Unique ID for this progress row. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON DELETE CASCADE; UNIQUE (uq_one_progress_per_player_question) | Which player this progress is for. Part of the unique constraint. |
| `question_id` | integer | no |  | ; FK REFERENCES questions(question_id) ON DELETE CASCADE; UNIQUE (uq_one_progress_per_player_question) | Which question this progress is for. Part of the unique constraint. |
| `status` | character varying(20) | no | `'PENDING'` |  | Whether the player's answer was correct, wrong, or still pending. |
| `attempts` | integer | no | `0` |  | How many times the player attempted this question (always 1 due to unique constraint). |
| `completed_at` | timestamp with time zone | yes |  |  | When the player answered correctly (null if wrong or not answered). |

### `players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `player_id` | integer | no | auto number | ; PK | Unique ID for this player seat. |
| `session_id` | integer | no |  | UNIQUE (uq_player_nickname); ; FK REFERENCES game_sessions(session_id) ON DELETE CASCADE; UNIQUE (uq_one_seat) | Which game session this seat is in. Part of both unique constraints. |
| `user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT; UNIQUE (uq_one_seat) | Which account owns this seat. Part of the one-seat-per-account constraint. |
| `nickname` | character varying(50) | no |  | UNIQUE (uq_player_nickname);  | The display name the player chose. Unique within a session. |
| `player_token_hash` | character varying(255) | yes |  |  | Reserved for future token-based rejoin (not currently used). |
| `token_expires_at` | timestamp with time zone | yes |  |  | Reserved for future token-based rejoin (not currently used). |
| `shelf_position` | integer | no | `0` | ; CHECK (ck_players_shelf_not_negative) | The player's score. Starts at 0, increases by 1 per correct answer. Cannot be negative. |
| `ranking` | integer | yes |  | CHECK (ck_players_ranking_positive) | The player's final rank in the game. Set when the game ends. |
| `session_output` | json | yes |  |  | JSON blob with per-player game results (final shelf, ranking, status). |
| `joined_at` | timestamp with time zone | no | `now()` |  | When the player joined the session. |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `set_id` | integer | no | auto number | ; PK | Unique ID for this question set. |
| `title` | character varying(150) | no |  |  | The human-readable name of the question set. |
| `description` | text | yes |  |  | Optional longer description of the set. |
| `subject` | character varying(100) | no |  |  | The subject area (e.g., English, Math, Science). |
| `grade_level` | character varying(50) | no |  |  | The school grade level (e.g., Grade 7). |
| `host_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT | Which host created this question set. |
| `cover_file` | character varying(100) | yes |  |  | Optional filename of the uploaded cover image. |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | ; PK | Unique ID for this question. |
| `set_id` | integer | no |  | ; FK REFERENCES question_sets(set_id) ON DELETE CASCADE | Which question set this question belongs to. |
| `text` | text | no |  |  | The question text. |
| `type` | character varying(30) | no |  |  | The question type (e.g., MULTIPLE_CHOICE). |
| `choices` | json | no |  |  | JSON array of answer choice texts. |
| `correct_index` | integer | no |  |  | Zero-based index of the correct choice in the choices array. |
| `time_limit_sec` | integer | no |  |  | Time limit for answering this question in seconds. |
| `difficulty` | character varying(20) | yes | `'MEDIUM'` |  | Difficulty level (EASY, MEDIUM, HARD). |

### `retry_pool`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `pool_id` | integer | no | auto number | ; PK | Unique ID for this retry pool entry. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON DELETE CASCADE | Which player this retry is for. |
| `question_id` | integer | no |  | ; FK REFERENCES questions(question_id) ON DELETE CASCADE | Which question this retry is for. |
| `added_at` | timestamp with time zone | no | `now()` |  | When this question was added to the retry pool. |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | ; PK | Unique ID for this account. |
| `nickname` | character varying(50) | yes |  | UNIQUE (game_users_nickname_key) | Reserved from Week 11 (not currently used). |
| `password_hash` | character varying(60) | yes |  |  | Bcrypt hash of the account password. Never returned in API responses. |
| `role` | character varying(20) | no | `'PLAYER'` | CHECK (ck_users_role_valid);  | Account role: PLAYER, HOST, or ADMIN. |
| `total_exp` | integer | no | `0` | ; CHECK (ck_game_users_exp_not_negative) | Total EXP points the account has earned. |
| `created_at` | timestamp with time zone | no | `now()` |  | When the account was created. |
| `school_id` | character varying(20) | yes |  | UNIQUE (game_users_school_id_key) | The player's school ID. Used for login. |
| `full_name` | character varying(100) | yes |  |  | The player's full name. |
| `email` | character varying(255) | yes |  | UNIQUE (users_email_key) | The player's email address. |
