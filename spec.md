# Game Night Invitation

## Current State
New project with authorization component selected.

## Requested Changes (Diff)

### Add
- Romantic game night invitation website with animated envelope, floating balloons, and interactive poll
- Backend: store poll submissions (name + 3 answers), retrieve all submissions for admin view
- Frontend: balloon animation on load, envelope open animation, letter content, poll questions with selectable cards, thank-you message after submit
- Admin view (login-protected): list of all submissions with answers

### Modify
- Nothing existing to modify

### Remove
- Nothing

## Implementation Plan
1. Backend: `submitResponse(name, game, voiceChat, time)` - saves response; `getResponses()` - returns all responses (admin only)
2. Frontend invitation page: floating balloons, envelope animation, letter reveal, 3 poll questions, submit button, thank-you state
3. Admin page (behind login): shows all saved responses in a simple list
