# TikTok chat helper

Lets people watching your TikTok LIVE vote on what happens in The Alder Road Outbreak. It is free.

1. Install [Node.js](https://nodejs.org/en/download) (the LTS version).
2. Unzip this folder (right-click, Extract All) somewhere you will find it again.
3. Open `start.bat` on Windows, or `start.command` on a Mac. The first time takes a minute.
4. Type your TikTok name. The game opens in your browser.
5. In the game: Film, Stream mode, TikTok chat, Start stream mode.
6. In TikTok LIVE Studio, add the game's window as a source and go live.

Keep the game's window visible while you stream. Browsers pause pages that are covered or minimised.

**What it does.** It reads the public chat of your own LIVE and passes each message to the game on this computer. It does not ask for your password, cannot post, and does not save or pass on viewers' names.

**If it cannot find your LIVE.** Go live, press Share on your LIVE, Copy link, then paste it into the helper's window and press Enter. Problems are written to `helper-log.txt` in this folder.

**If it will not work at all.** Choose *Count by hand* in Stream mode instead and press 1, 2 or 3 as you read the comments. That needs nothing installed.

**What can go wrong.** TikTok has no official way to read LIVE chat, and its terms do not allow automated reading, so using this is your own choice and risk. This uses [TikTok-Live-Connector](https://github.com/zerodytrash/TikTok-Live-Connector), which is unofficial. If TikTok changes something it can stop working until that project is updated. It also relies on a free third-party service (Euler Stream) with a limit on how often you can connect. If you reach the limit, the helper waits and tries again. A key from them raises the limit: set it as `SIGN_API_KEY`.

`node live.mjs --pretend` sends made-up votes, to check the connection without going live.

Licence: AGPL-3.0, because the library it uses has that licence.
