# Crave

**Eat with someone who gets it.**

Crave is a food concierge app concept. You pick your mood, find a local food guide or restaurant that matches it, chat with a guide, and book them to join you.

This is an interactive web version of the Figma prototype. It runs in any browser and works best on a phone.

## What you can do in the demo

- Sign up or log in (any details work), or reset a password with an OTP flow
- Pick your mood for the day
- Browse featured and nearby food guides, recommended restaurants, and search on Explore
- Turn on Veg Mode to hide non-vegetarian places
- Save guides and restaurants to Saved Picks
- Open a guide's profile, unlock a chat, and message them (they reply)
- Book a guide with a calendar and time picker; the price updates as you change the time
- Book a table at a restaurant, or open it in Google Maps
- Rate a guide or restaurant; your review shows up on their page
- Set your spice tolerance and settings on your profile

Everything is sample data. Nothing you type leaves your browser (it is kept in your browser's local storage), and no payments are taken.

## Run it locally

It's plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
