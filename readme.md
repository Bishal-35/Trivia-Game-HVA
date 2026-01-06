# Two-Player Trivia Battle Game  
## Planning & Approach Document

### Main Goal  
Build a browser-based two-player trivia game using JavaScript where:

- Two players compete over multiple rounds  
- Each round has a unique category  
- Questions are fetched from The Trivia API  
- Scores are calculated based on difficulty  
- A final winner or draw is declared  

---

### 1. Player Setup & Validation

WHAT  
Collect Player 1 and Player 2 names before starting the game.

Validation rules:
- Names must not be empty
- Names must be unique

HOW  
- Use two input fields for player names  
- On clicking “Start Game”, validate:
  - Both fields are non-empty
  - Names are not identical
- Only proceed to the next screen if validation passes
- Store player names in a central game state object

---

### 2. Screen Management (Game Flow)

WHAT  
The game consists of five screens:
- Player Setup
- Category Selection
- Gameplay
- Round Summary
- Final Result

HOW  
- All screens are defined in HTML upfront
- Visibility is controlled using `display: none/block`
- Only one screen is visible at a time
- Screen transitions are handled via JavaScript
- No page reloads or dynamic HTML injection

---

### 3. Round System

WHAT  
- The game progresses in rounds (Round 1, Round 2, etc.)
- The current round number is displayed during gameplay
- A round ends after exactly 6 questions

HOW  
- Maintain a `round` variable in the game state
- Initialize round = 1 at game start
- Increment the round only after a round completes
- Display the round number dynamically during gameplay

---

### 4. Category Selection

WHAT  
- Players jointly select one category per round
- A category cannot be reused in later rounds
- Game ends automatically when no categories remain

HOW  
- Store all categories in an array
- Maintain a `usedCategories` array
- Filter out used categories when rendering category buttons
- Prevent starting a round without selecting a category
- Visually highlight the selected category
- End the game when all categories are exhausted

---

### 5. API Integration

WHAT  
Fetch questions from The Trivia API.

Per round:
- 2 Easy questions
- 2 Medium questions
- 2 Hard questions

HOW  
- Map UI category names to API category slugs
- Build three API requests using:
  - category
  - difficulty
  - limit = 2
- Use `Promise.all()` to fetch all difficulties in parallel
- Combine results into a single array
- Normalize API data into a consistent internal format

---

### 6. Question Flow & Gameplay

WHAT  
- Display exactly 6 questions per round
- Questions must follow this fixed order:
  - Easy – Player 1
  - Easy – Player 2
  - Medium – Player 1
  - Medium – Player 2
  - Hard – Player 1
  - Hard – Player 2

HOW  
- Maintain `currentQuestionIndex`
- Render one question at a time
- Move to the next question only when “Next” is clicked
- Do not use loops to render all questions at once
- End the round after the sixth question

---

### 7. Turn Management

WHAT  
Indicate whose turn it is for each question.

HOW  
- Maintain `currentPlayerIndex`
- Alternate turns after each question
- Update turn display dynamically inside the question-rendering function
- Keep turn logic independent from button events

---

### 8. Options Rendering & Answer Handling

WHAT  
- Display 4 multiple-choice options
- Allow only one answer per question
- Provide immediate visual feedback

HOW  
- Combine correct and incorrect answers into a single array
- Shuffle options using the Fisher–Yates algorithm
- Render options as buttons dynamically
- On selection:
  - Disable all options
  - Highlight correct answer in green
  - Highlight wrong answer in red
- Enable “Next” button only after an answer is selected

---

### 9. Scoring System

WHAT  
Award points based on question difficulty:
- Easy → 10 points
- Medium → 15 points
- Hard → 20 points

HOW  
- Maintain separate score values for both players
- Determine the active player using `currentPlayerIndex`
- Add points only for correct answers
- Update and display scores live during gameplay

---

### 10. Round Summary

WHAT  
After completing 6 questions:
- Show current scores
- Allow player to continue or end the game

HOW  
- Display a Round Summary screen
- Keep scores persistent across rounds
- Provide buttons for:
  - Next Round
  - End Game
- Automatically disable progression when no categories remain

---

### 11. Final Result

WHAT  
Display the final outcome of the game.

HOW  
- Compare final scores of both players
- Display:
  - Player 1 wins
  - Player 2 wins
  - Draw (if scores are equal)
- Show the Final Result screen only when the game ends

---

