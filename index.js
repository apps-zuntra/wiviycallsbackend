const express = require("express");
const cors = require("cors");
const { RtcTokenBuilder, RtcRole } = require("agora-access-token");

const app = express();
app.use(cors());

const APP_ID = "bea54eb350c340ae88c1a0ce7833133a";
const APP_CERTIFICATE = "4d932e4fa1104dee84c90e7f5ecc3dbb";



app.get("/rtc/:channel/:uid", (req, res) => {
  const { channel, uid: uidParam } = req.params;

  // FIX 2: Reject blank channel names.
  if (!channel || channel.trim() === "") {
    return res.status(400).json({ error: "channel name is required" });
  }

  // FIX 3: Parse uid as a base-10 integer and reject 0 / NaN.
  const uid = parseInt(uidParam, 10);
  if (!Number.isInteger(uid) || uid <= 0) {
    return res
      .status(400)
      .json({ error: `uid must be a positive integer, got: "${uidParam}"` });
  }

  const role = RtcRole.PUBLISHER;
  const expirationTimeInSeconds = 3600;
  const privilegeExpireTime =
    Math.floor(Date.now() / 1000) + expirationTimeInSeconds;

  // FIX 4: Catch token-builder errors (bad APP_ID / APP_CERTIFICATE format).
  let token;
  try {
    token = RtcTokenBuilder.buildTokenWithUid(
      APP_ID,
      APP_CERTIFICATE,
      channel,
      uid,
      role,
      privilegeExpireTime
    );
  } catch (err) {
    console.error("Token generation failed:", err);
    return res.status(500).json({ error: "Failed to generate token" });
  }

  console.log(`✅ Token issued  channel=${channel}  uid=${uid}`);
  return res.json({ rtcToken: token });
});

// ── Health-check endpoint (optional but useful) ────────────────────────────
app.get("/ping", (_req, res) => res.json({ status: "ok" }));

app.listen(3000, () => {
  console.log("🚀 Agora token server running on port 3000");
});