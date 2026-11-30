# Part A: Two Core Feature Suggestions

## Feature 1: Notify Crushes via Instagram DM from Coy's Official Account

### What it is
Coy currently lets a user add a crush using a phone number and also provides an option to enter the crush's Instagram ID. However, the Instagram ID is only stored. No action is taken through Instagram, so a crush added with only an Instagram ID is never actually notified.

I propose using that ID to reach the person directly. When a user adds a crush's Instagram ID, the official Coy Instagram account sends that person a DM: *"Someone you know has added you as a crush on the Coy App. Log in to your account to find out if it's mutual at getcoy.com."* The message never reveals who added them. If the recipient signs up and adds the sender back, it becomes a match, exactly as it does today.

### Why it is needed
- **Phone numbers are hard to get.** Most crushes happen in a college, gym, or office setting, and getting someone's number usually means asking them directly, which defeats the purpose of a private, no-risk product. I have had many college crushes whose numbers I could never find, but whose Instagram handles were easy to find. Without a notification, an Instagram-only crush goes nowhere.
- **It makes an existing field useful.** Users already enter Instagram IDs, so this closes the gap between collecting the data and acting on it. It needs no new input from the user.
- **It is more comfortable for users.** Some people, especially women, may not feel comfortable receiving a notification tied to their phone number. An Instagram handle is something people already share publicly, so a DM feels lower-stakes.
- **It gives Coy a built-in growth channel.** Every added crush becomes a possible new user, reached through a platform where the target audience already spends its time, without paid ads.
- **It is more engaging.** A *"someone has a crush on you"* DM from an official account is intriguing and shareable, and it fits the "try to guess who" mechanic.

### Considerations for implementation
Meta's messaging policies restrict unsolicited DMs from business accounts, so the rollout needs to be checked against the Instagram Messaging API rules. The DM should be rate-limited, and recipients should be able to opt out of further messages.

---

## Feature 2: Personality and Compatibility-Based Matching with a Freemium Model

### What it is
Most dating apps rely on swipes, which reduce a decision to how photogenic someone is or how aesthetic their pictures are. I propose a compatibility-first discovery mode. During onboarding, each user fills in a structured profile:
- **About me:** age, profession, career goals, life goals, introvert or extrovert, hobbies and interests.
- **What I'm looking for:** the same attributes, describing the kind of partner they want and their expectations.
- **Relationship intent:** serious dating or casual dating.

The app then calculates a compatibility score from how well each profile fits the other's stated preferences, and shows each user the best-matching profiles first. For example, women are shown compatible male profiles and men are shown compatible female profiles.

### Why it is needed
- **It serves an underserved need.** Many people give as much weight to personality, values, and life goals as to looks. Photo-only swiping gives them no way to filter for that.
- **It makes better matches.** Matching on intent (serious vs. casual), goals, and lifestyle reduces mismatched expectations, so matches are more likely to turn into real conversations.
- **It differentiates Coy.** Coy already stands out with its privacy-first, mutual-interest model. Compatibility-based suggestions add a second reason to choose it over generic swipe apps.
- **It creates a clear revenue path.** A freemium model works naturally here. The experience is fully free for women, while free male accounts see a limited number of recommended profiles. Subscribing unlocks more profiles. The more useful the recommendations are, the more men want to see, which drives subscriptions.
