const ADMIN = 8035403656;
const CHANNELS = ["aniblaze_uzb", "aniblaze_uzfandub", "mymemoris2025"];
const DB = "https://qysyqsgjbjrnqihqoeva.supabase.co/rest/v1/bot_videos";

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const tg = (method, body) => fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json());

    if (url.pathname === "/setup" && env.WEBHOOK_SECRET && url.searchParams.get("key") === env.WEBHOOK_SECRET) {
      const r = await tg("setWebhook", { url: url.origin + "/", secret_token: env.WEBHOOK_SECRET });
      return new Response(r.ok ? "Bot ulandi!" : "Xato: " + r.description, { headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    if (req.method !== "POST" || !env.WEBHOOK_SECRET || req.headers.get("x-telegram-bot-api-secret-token") !== env.WEBHOOK_SECRET)
      return new Response("ANIBLAZE bot");

    const db = async (query, init = {}) => {
      const r = await fetch(DB + query, { ...init, headers: { apikey: env.SUPABASE_KEY, "content-type": "application/json", ...init.headers } });
      if (!r.ok) throw new Error(await r.text());
      return init.method ? null : r.json();
    };
    const update = await req.json();
    const cb = update.callback_query, m = update.message;
    const chat = cb ? cb.message?.chat.id : m?.chat.id;
    if (!chat) return new Response("ok");
    const say = (text, rows) => tg("sendMessage", { chat_id: chat, text, reply_markup: rows && { inline_keyboard: rows } });
    const all = () => db("?select=id,anime,number&order=anime,number&limit=1000");
    const menu = async (find = "") => {
      const list = (await all()).filter(x => x.anime.toLowerCase().includes(find.toLowerCase()));
      const names = [...new Map(list.map(x => [x.anime, x.id]))].slice(0, 90);
      return names.length ? say("Anime tanlang:", names.map(([n, id]) => [{ text: n, callback_data: "a:" + id }])) : say("Hozircha anime topilmadi.");
    };

    try {
      const user = (cb ? cb.from : m.from)?.id;
      const check = () => Promise.all(CHANNELS.map(c => tg("getChatMember", { chat_id: "@" + c, user_id: user })));
      if (user !== ADMIN) {
        const joined = (await check()).every(r => r.ok && (["creator", "administrator", "member"].includes(r.result.status) || r.result.is_member === true));
        if (!joined) {
          if (cb) await tg("answerCallbackQuery", { callback_query_id: cb.id });
          await say("Botdan foydalanish uchun kanallarga obuna bo‘ling, keyin «Tekshirish» ni bosing.",
            [...CHANNELS.map(c => [{ text: "➕ @" + c, url: "https://t.me/" + c }]), [{ text: "✅ Tekshirish", callback_data: "chk" }]]);
          return new Response("ok");
        }
      }
      if (cb?.data === "chk") {
        await tg("answerCallbackQuery", { callback_query_id: cb.id });
        await menu();
      } else if (m?.text === "/tekshir" && user === ADMIN) {
        const res = await check();
        await say(res.map((r, i) => "@" + CHANNELS[i] + ": " + (r.ok && r.result.status !== "left" ? "✅" : "❌ botni admin qiling")).join("\n"));
      } else if (cb) {
        await tg("answerCallbackQuery", { callback_query_id: cb.id });
        const [type, id] = cb.data.split(":");
        const [v] = await db(`?id=eq.${Number(id)}`);
        if (!v) await say("Topilmadi.");
        else if (type === "v") await tg("sendVideo", { chat_id: chat, video: v.file_id, caption: `${v.anime}, ${v.number}-qism` });
        else {
          const eps = (await all()).filter(x => x.anime === v.anime).slice(0, 90);
          const rows = [];
          eps.forEach((x, i) => { if (i % 3 === 0) rows.push([]); rows.at(-1).push({ text: x.number + "-qism", callback_data: "v:" + x.id }); });
          await say(v.anime, rows);
        }
      } else if (m.video && m.from.id === ADMIN) {
        const p = (m.caption || "").match(/^(.+)\|\s*(\d{1,5})\s*$/);
        if (!p || !p[1].trim() || +p[2] < 1) await say("Videoga izoh yozing: Anime nomi | 1");
        else {
          await db("?on_conflict=anime,number", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify({ anime: p[1].trim(), number: +p[2], file_id: m.video.file_id }) });
          await say(`Saqlandi: ${p[1].trim()}, ${+p[2]}-qism`);
        }
      } else if (m.text?.startsWith("/del ") && m.from.id === ADMIN) {
        const p = m.text.slice(5).match(/^(.+)\|\s*(\d{1,5})\s*$/);
        if (!p) await say("Shunday yozing: /del Anime nomi | 1");
        else {
          await db(`?anime=eq.${encodeURIComponent(p[1].trim())}&number=eq.${+p[2]}`, { method: "DELETE" });
          await say("O‘chirildi (agar shunday qism bo‘lgan bo‘lsa).");
        }
      } else if (m.text === "/start") {
        await say("ANIBLAZE botiga xush kelibsiz! Anime nomini yozing yoki tanlang.");
        await menu();
      } else if (m.text) await menu(m.text.trim());
    } catch (e) {
      console.error(e);
      const who = (cb ? cb.from : m.from)?.id;
      const info = String(e.message).replace(/sb_\w+|\d+:[\w-]{30,}/g, "[yashirildi]").slice(0, 300);
      await say(who === ADMIN ? "Xato sababi: " + info : "Xatolik yuz berdi. Keyinroq urinib ko‘ring.");
    }
    return new Response("ok");
  }
};
