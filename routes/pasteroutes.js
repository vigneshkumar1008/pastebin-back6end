const express = require("express");
const crypto = require("crypto");
const Paste = require("../models/Paste");
const { getNow } = require("../utils/time");

const router = express.Router();


router.post("/pastes", async (req, res) => {
    const { content, ttl_seconds, max_views } = req.body;

    if (!content || typeof content !== "string") {
        return res.status(400).json({ error: "Invalid content" });
    }

    if (ttl_seconds && (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)) {
        return res.status(400).json({ error: "Invalid ttl_seconds" });
    }

    if (max_views && (!Number.isInteger(max_views) || max_views < 1)) {
        return res.status(400).json({ error: "Invalid max_views" });
    }

    const now = getNow(req);
    const id = crypto.randomBytes(6).toString("hex");

    const expires_at = ttl_seconds
        ? new Date(now.getTime() + ttl_seconds * 1000)
        : null;

    await Paste.create({
        id,
        content,
        created_at: now,
        expires_at,
        max_views: max_views ?? null,
        remaining_views: max_views ?? null,
    });

    res.json({
        id,
        url: `${process.env.BASE_URL}/p/${id}`,
    });
});


router.get("/pastes/:id", async (req, res) => {
    const paste = await Paste.findByPk(req.params.id);
    if (!paste) return res.status(404).json({ error: "Not found" });

    const now = getNow(req);

    if (paste.expires_at && now > paste.expires_at) {
        return res.status(404).json({ error: "Expired" });
    }

    if (paste.remaining_views !== null) {
        if (paste.remaining_views <= 0) {
            return res.status(404).json({ error: "View limit exceeded" });
        }
        paste.remaining_views -= 1;
        await paste.save();
    }

    res.json({
        content: paste.content,
        remaining_views: paste.remaining_views,
        expires_at: paste.expires_at,
    });
});


router.get("/view/:id", async (req, res) => {
    const paste = await Paste.findByPk(req.params.id);
    if (!paste) return res.status(404).send("Not found");

    const now = getNow(req);

    if (paste.expires_at && now > paste.expires_at) {
        return res.status(404).send("Expired");
    }

    if (paste.remaining_views !== null) {
        if (paste.remaining_views <= 0) {
            return res.status(404).send("View limit exceeded");
        }
        paste.remaining_views -= 1;
        await paste.save();
    }

    const safeContent = paste.content.replace(/</g, "&lt;");

    res.send(`
    <html>
      <body>
        <pre>${safeContent}</pre>
      </body>
    </html>
  `);
});

module.exports = router;
