# Driftwood Island (live multiplayer)

A cozy 3D island game that runs in any web browser. Everyone who opens your game's address meets on the same island, where they can walk around, chat, dance, play football and tic-tac-toe, explore the forest and find wild animals. Nobody needs an account.

```
driftwood-live/
├── server.js          ← small game server (serves the page + relays players' moves and chat)
├── package.json
└── public/index.html  ← the game itself
```

---

## Option A: put it online for free (Render)

This gives you a link like `https://driftwood-island.onrender.com` that you can send to anyone.

1. **Upload the code to GitHub**
   - Create a free account at github.com, if you don't have one.
   - Click **New repository**, name it `driftwood-island`, and create it.
   - Click **uploading an existing file**, drag in `server.js`, `package.json`, `README.md` and the `public` folder, then click **Commit changes**.

2. **Create the server on Render**
   - Create a free account at render.com and sign in with GitHub.
   - Click **New → Web Service** and pick your `driftwood-island` repository.
   - Fill in:
     - **Runtime:** Node
     - **Build command:** `npm install`
     - **Start command:** `npm start`
     - **Instance type:** Free
   - Click **Create Web Service** and wait 2–3 minutes.

3. **Play.** Render shows your address at the top of the page. Open it, then send the same link to your friends.

**Good to know about the free plan:** the server goes to sleep after about 15 minutes with no players. The next person to open the link waits about 30–60 seconds while it wakes up, and after that it's fast.

To update the game later, replace the files on GitHub and Render redeploys automatically.

## Option B: run it on your own computer

1. Install Node.js (version 18 or newer) from nodejs.org.
2. Open a terminal in this folder and run:
   ```
   npm install
   npm start
   ```
3. Open http://localhost:3000 in your browser.
4. Friends on the **same Wi-Fi** can join at `http://YOUR-COMPUTER-IP:3000`. Find your IP with `ipconfig` on Windows or `ipconfig getifaddr en0` on Mac.

---

## Before you share it publicly

- **Chat is not moderated.** Anyone with the link can join and type messages. Share the link with people you trust, or add a word filter before posting it widely.
- The server allows up to 100 players at once, limits how fast each player can send updates, and caps the size of each message. Change `MAX_PLAYERS` in `server.js` if you need more.
- Each player's name, outfit, coins and gems are saved in their own browser. Nothing is stored on the server, and players disappear when they close the page.
- `/health` on your address shows how many players are online, for example `https://driftwood-island.onrender.com/health`.
