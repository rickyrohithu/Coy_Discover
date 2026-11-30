# Part A — Two features Coy should build

## 1. Crush notes: a private note that travels with every crush

When you add someone as a crush, let the sender attach a short note (around 120 characters) — “We met at the design meetup, I was the one in the red cap” — that is delivered **anonymously** with the add notification and revealed only if the other person adds you back, at the moment of matching.

**Why Coy needs it**

- **It fixes the weakest step in the funnel.** Adding a crush by phone or email is a leap of faith: the recipient gets an anonymous notification with almost no context, so the add-back rate is low. A note gives them a reason to act and a memory to place, without revealing who sent it.
- **It gives new matches an opener.** The hardest part of dating apps is the first message. A note turns “hey” into “oh, you're the red cap from the meetup” — which is exactly the kind of warm start Coy's mutual-match model is designed for.
- **It is privacy-native.** The note is invisible until the add is reciprocal, just like the like itself. It adds personalization without adding an admirers list or a way to fish for information.
- It is also cheap to build: one text column on the crush, revealed by the same mutual check that already powers matching.

## 2. Date check-in: a safety companion for the first meet

Let two matched people plan a date inside the chat, then offer an opt-in “check in” flow: share the date, time and public place with a trusted contact, get a reminder at the end of the date, and trigger a one-tap alert (with location) if the check-in is missed.

**Why Coy needs it**

- **Safety is the biggest reason people — especially women — hesitate to meet a match offline.** Privacy-first positioning creates an expectation of trust; safety is the natural next promise. Right now Coy solves the “who likes whom” secret but not the “is this person safe to meet” question.
- **It extends the product past matching, where retention currently drops.** A match that never becomes a date is a churn risk. A lightweight check-in gives people the confidence to actually meet, which is the outcome the product exists to create.
- **It is opt-in and local by design.** No location is tracked by default, the trusted contact is chosen by the user, and nothing is shared with the match. The feature protects privacy instead of eroding it.
- A small first version — “I'm on a date” with a check-in timer and one emergency contact — is enough to test the need before building live location or native integrations.
