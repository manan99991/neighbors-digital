/* Neighbors Digital chat: optional AI add-on for assets/chat.js.
   Load this BEFORE chat.js. It defines window.NDChatAI. chat.js asks it for an answer to free-text
   questions; on any error, rate limit, bad reply, placeholder URL or after 8 seconds, ask() resolves
   to null and chat.js shows its built-in answer instead. No cookies, no storage, no personal data sent
   beyond what the visitor typed in the chat. */
(function () {
  if (window.NDChatAI) return;

  // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  // WORKER_URL PLACEHOLDER: replace with the deployed worker URL, e.g.
  // "https://neighbors-digital-chat.<your-subdomain>.workers.dev"
  // While it still contains "REPLACE_WITH", the add-on does nothing and the
  // built-in answers are used.
  var WORKER_URL = "https://neighbors-digital-chat.neighborsdigital.workers.dev/";
  // <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

  var TIMEOUT_MS = 8000;
  var MAX_MESSAGES = 10;
  var MAX_CHARS = 800;
  var SKEY = "ndchat.v1"; // same sessionStorage key chat.js uses for its log
  var cooldownUntil = 0;  // after a rate limit or quota error, skip the worker for a while

  function configured() {
    return /^https:\/\//.test(WORKER_URL) && WORKER_URL.indexOf("REPLACE_WITH") === -1;
  }

  function stripHtml(s) {
    return String(s || "")
      .replace(/<li>/g, "; ")
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Builds the conversation from chat.js's saved log: [[who, html], ...], who is "bot" or "user".
  function historyFromSession() {
    var log = [];
    try { log = (JSON.parse(sessionStorage.getItem(SKEY) || "null") || {}).log || []; } catch (e) { log = []; }
    var out = [];
    for (var i = 0; i < log.length; i++) {
      var who = log[i] && log[i][0], text = stripHtml(log[i] && log[i][1]);
      if (!text || text === "[removed for your safety]") continue;
      out.push({ role: who === "user" ? "user" : "assistant", content: text.slice(0, MAX_CHARS) });
    }
    return out;
  }

  function buildMessages(text, history) {
    var msgs = Array.isArray(history) ? history.slice() : historyFromSession();
    var t = String(text || "").trim().slice(0, MAX_CHARS);
    var last = msgs[msgs.length - 1];
    // chat.js logs the visitor's message before asking, so avoid sending it twice.
    if (!(last && last.role === "user" && stripHtml(last.content) === t)) msgs.push({ role: "user", content: t });
    msgs = msgs.slice(-MAX_MESSAGES).map(function (m) {
      return { role: m.role === "assistant" ? "assistant" : "user", content: stripHtml(m.content).slice(0, MAX_CHARS) };
    });
    return msgs;
  }

  /**
   * Ask the AI worker.
   * @param {string} text visitor's free-text question
   * @param {Array=} history optional [{role, content}] oldest first; defaults to chat.js session log
   * @returns {Promise<string|null>} plain-text reply, or null when the built-in answer should be used
   */
  function ask(text, history) {
    return new Promise(function (resolve) {
      if (!configured() || Date.now() < cooldownUntil || !String(text || "").trim()) return resolve(null);
      if (typeof fetch !== "function") return resolve(null);

      var done = false, ctrl = typeof AbortController === "function" ? new AbortController() : null;
      var timer = setTimeout(function () { finish(null); if (ctrl) try { ctrl.abort(); } catch (e) {} }, TIMEOUT_MS);
      function finish(v) { if (done) return; done = true; clearTimeout(timer); resolve(v); }

      var opts = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: buildMessages(text, history) }),
        credentials: "omit"
      };
      if (ctrl) opts.signal = ctrl.signal;

      fetch(WORKER_URL, opts)
        .then(function (r) {
          if (r.status === 429) cooldownUntil = Date.now() + 2 * 60 * 1000;
          if (r.status === 503) cooldownUntil = Date.now() + 15 * 60 * 1000;
          if (!r.ok) return null;
          return r.json().catch(function () { return null; });
        })
        .then(function (j) {
          var reply = j && typeof j.reply === "string" ? j.reply.trim() : "";
          finish(reply ? reply : null);
        })
        .catch(function () { finish(null); });
    });
  }

  window.NDChatAI = {
    ask: ask,
    enabled: configured,
    workerUrl: WORKER_URL,
    _buildMessages: buildMessages
  };
})();
