let el = require("node:fs"),
  ec = require("node:path");
var eu = n.n(ec);
let ed = eu().join(process.cwd(), ".data", "gemini-cooldown.json");
function eh(e = 36e5) {
  let t = Date.now() + e;
  ep = t;
  try {
    (0, el.mkdirSync)(eu().dirname(ed), { recursive: !0 }),
      (0, el.writeFileSync)(ed, JSON.stringify({ until: t }));
  } catch {}
}
let ep = (function () {
    try {
      return Number(JSON.parse((0, el.readFileSync)(ed, "utf8")).until) || 0;
    } catch {
      return 0;
    }
  })(),
  em = [
    {
      name: "send_email",
      description: "Sends an email using the connected Gmail account.",
      parameters: {
        type: s.OBJECT,
        properties: {
          recipient: { type: s.STRING, description: "Recipient email address" },
          subject: { type: s.STRING, description: "Subject line" },
          body: { type: s.STRING, description: "Email body text" },
        },
        required: ["recipient", "subject", "body"],
      },
    },
    {
      name: "create_calendar_event",
      description: "Creates an event in Google Calendar.",
      parameters: {
        type: s.OBJECT,
        properties: {
          title: { type: s.STRING, description: "Event title" },
          startTime: {
            type: s.STRING,
            description: "Start time ISO string or format e.g. tomorrow at 3pm",
          },
          endTime: { type: s.STRING, description: "End time ISO string" },
          description: {
            type: s.STRING,
            description: "Meeting notes or agenda",
          },
        },
        required: ["title", "startTime"],
      },
    },
    {
      name: "create_notion_page",
      description: "Creates a page or note inside Notion.",
      parameters: {
        type: s.OBJECT,
        properties: {
          title: { type: s.STRING, description: "Page title" },
          content: {
            type: s.STRING,
            description: "Page content or bullet points",
          },
        },
        required: ["title", "content"],
      },
    },
    {
      name: "cloud_browser_research",
      description:
        "Uses a cloud headless browser (Browserbase) to search the web, scrape a website, or gather real-time data.",
      parameters: {
        type: s.OBJECT,
        properties: {
          url: {
            type: s.STRING,
            description: "Target URL to visit or search engine",
          },
          query: {
            type: s.STRING,
            description: "Specific information to find or extract",
          },
        },
        required: ["url"],
      },
    },
    {
      name: "execute_workflow",
      description:
        "Executes a configured automation workflow across multiple connected apps.",
      parameters: {
        type: s.OBJECT,
        properties: {
          workflowName: {
            type: s.STRING,
            description: "Name or category of workflow to run",
          },
          parameters: {
            type: s.OBJECT,
            description: "Parameters for the workflow",
            properties: {},
          },
        },
        required: ["workflowName"],
      },
    },
    {
      name: "list_emails",
      description:
        "Reads the connected Gmail account. Use this whenever the user asks about their emails, inbox, unread mail or messages.",
      parameters: {
        type: s.OBJECT,
        properties: {
          query: {
            type: s.STRING,
            description: "Gmail search query, e.g. is:unread",
          },
          limit: { type: s.NUMBER, description: "How many messages to fetch" },
        },
        required: [],
      },
    },
    {
      name: "list_calendar_events",
      description: "Reads upcoming events from the connected Google Calendar.",
      parameters: {
        type: s.OBJECT,
        properties: {
          timeRange: {
            type: s.STRING,
            description: "e.g. today, tomorrow, this week",
          },
        },
        required: [],
      },
    },
    {
      name: "search_drive",
      description:
        "Searches the connected Google Drive for files and documents.",
      parameters: {
        type: s.OBJECT,
        properties: {
          query: { type: s.STRING, description: "File name or keywords" },
        },
        required: ["query"],
      },
    },
  ],
  ef = (e) => new Promise((t) => setTimeout(t, e));
function eg(e, t) {
  return e.length
    ? e
        .map((e) => {
          let t = e.output || {};
          if (t.requiresConnection || t.requiresAuthConfig)
            return `${e.name.replace(/_/g, " ")} could not run because that app is not connected yet. Open Connections to authorise it, then ask me again.`;
          if (!1 === t.success)
            return `${e.name.replace(/_/g, " ")} failed: ${String(t.error || "unknown error").slice(0, 140)}`;
          if (t.title)
            return `I checked it: ${t.title}. ${String(t.summary || "").slice(0, 240)}`;
          let n = t.data?.data || t.data;
          return n?.messages
            ? `${e.name.replace(/_/g, " ")} returned ${n.messages.length} messages.`
            : n?.items
              ? `${e.name.replace(/_/g, " ")} returned ${n.items.length} items.`
              : Array.isArray(n)
                ? `${e.name.replace(/_/g, " ")} returned ${n.length} results.`
                : `${e.name.replace(/_/g, " ")} completed successfully.`;
        })
        .join(" ") + ` That is the position on ΓÇ£${String(t).slice(0, 90)}ΓÇ¥.`
    : "I am at your service, Sir. How may I assist you?";
}
async function ey(e, t, n = 2) {
  let s = [3e3, 8e3];
  for (let o = 0; ; o++)
    try {
      return await e.generateContent(t, { timeout: 45e3 });
    } catch (t) {
      let e = t?.status;
      if ((429 === e || 503 === e) && o < n) {
        await ef(s[o] ?? 8e3);
        continue;
      }
      throw t;
    }
}
async function eE(e, t, n, s, o) {
  let i = (n || []).map((e) => {
      let t = { ...(e.output || {}) };
      return (
        t.liveUrl && (t.liveUrl = "[redacted]"),
        t.data &&
          (t.data = { preview: JSON.stringify(t.data).slice(0, 500) + "ΓÇª" }),
        { ...e, output: t }
      );
    }),
    r = o || (await (0, eo.getDemoUserId)());
  if (!r) return null;
  try {
    let n = (0, es.N)(),
      o = s || null;
    if (!o) {
      let t = String(
          e.find((e) => "user" === e.role)?.content || "AAZHI conversation",
        ).slice(0, 120),
        { data: s, error: i } = await n
          .from("conversations")
          .insert({ user_id: r, title: t, mode: "voice" })
          .select("id")
          .single();
      if (i || !s)
        return (
          console.warn("[jarvis] conversation insert failed:", i?.message), null
        );
      o = s.id;
    }
    let a = e[e.length - 1]?.content || "";
    return (
      await n.from("messages").insert([
        { conversation_id: o, user_id: r, sender: "user", content: String(a) },
        {
          conversation_id: o,
          user_id: r,
          sender: "jarvis",
          content: String(t),
          tool_calls: i.length ? i : null,
        },
      ]),
      o
    );
  } catch (e) {
    return (
      console.warn("[jarvis] message persistence failed:", e?.message || e),
      null
    );
  }
}
async function e_(e) {
  let t = [],
    n = null,
    s = null;
  try {
    let { messages: o = [], conversationId: i } = await e.json();
    (t = (Array.isArray(o) ? o : [])
      .slice(-12)
      .map((e) => ({
        role: "user" === e.role || "model" === e.role ? e.role : "user",
        content: String(e.content || "").slice(0, 8e3),
      }))),
      (n = i || null);
    let r = await (0, er.getAuthUser)(e);
    if (!r)
      return _.NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (((s = r.id), !(0, ea.c)(`chat:${r.id}`, 15)))
      return _.NextResponse.json({
        role: "assistant",
        content:
          "A few commands in quick succession, Sir ΓÇö give me a moment before the next one.",
        executedTools: [],
      });
    let a = "";
    try {
      let e = (0, es.N)(),
        { data: t } = await e
          .from("profiles")
          .select("system_instructions, assistant_name")
          .eq("id", r.id)
          .maybeSingle();
      if (t?.system_instructions)
        try {
          let e = JSON.parse(t.system_instructions);
          a = String(e.instructions || "").slice(0, 2e3);
        } catch {
          a = String(t.system_instructions).slice(0, 2e3);
        }
    } catch {}
    let l =
        "You are AAZHI, an autonomous assistant. " +
        (a ? `The user's standing preferences: ${a}. ` : "") +
        "Use your registered tools for live data; never invent results. Keep voice-targeted replies sharp, polite and direct.",
      c = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!c || "your_gemini_api_key_here" === c || c.startsWith("sk-")) {
      let e = o[o.length - 1]?.content || "",
        t = await ei(e),
        n = await eE(o, t.content, t.executedTools, i, r.id);
      return _.NextResponse.json({
        role: "assistant",
        content: t.content,
        executedTools: t.executedTools,
        conversationId: n,
        provider: "local-tools",
      });
    }
    if (Date.now() < ep) {
      let e = o[o.length - 1]?.content || "",
        t = await ei(e),
        n = await eE(o, t.content, t.executedTools, i, r.id);
      return _.NextResponse.json({
        role: "assistant",
        content: t.content,
        executedTools: t.executedTools,
        conversationId: n,
        provider: "local-tools",
        note: "Gemini quota cooling down; tools are live.",
      });
    }
    let u = new ee(c),
      d = process.env.GEMINI_MODEL || "gemini-3.6-flash",
      h = u.getGenerativeModel({
        model: d,
        systemInstruction: l,
        tools: [{ functionDeclarations: em }],
      }),
      p = [];
    for (let e of o)
      "user" === e.role
        ? p.push({ role: "user", parts: [{ text: e.content || "" }] })
        : ("assistant" === e.role || "model" === e.role) &&
          p.push({ role: "model", parts: [{ text: e.content || "" }] });
    0 === p.length
      ? p.push({ role: "user", parts: [{ text: "Hello AAZHI" }] })
      : "user" !== p[0].role &&
        p.unshift({ role: "user", parts: [{ text: "Greetings" }] });
    let m = (await ey(h, { contents: p })).response,
      f = "";
    try {
      f = m.text();
    } catch (e) {
      f = "";
    }
    let g = m.functionCalls(),
      y = (m.candidates?.[0]?.content?.parts || []).filter(
        (e) => !!e.functionCall,
      );
    f ||
      (g && 0 !== g.length) ||
      (f = "I am at your service, Sir. How may I assist you?");
    let E = [];
    if (g && g.length > 0) {
      for (let e of g) {
        let t = e.name,
          n = e.args || {},
          s = null;
        "send_email" === t
          ? (s = await (0, et.Iy)({
              appName: "Gmail",
              actionName: "GMAIL_SEND_EMAIL",
              parameters: n,
            }))
          : "create_calendar_event" === t
            ? (s = await (0, et.Iy)({
                appName: "Google Calendar",
                actionName: "GOOGLECALENDAR_CREATE_EVENT",
                parameters: n,
              }))
            : "create_notion_page" === t
              ? (s = await (0, et.Iy)({
                  appName: "Notion",
                  actionName: "NOTION_CREATE_PAGE",
                  parameters: n,
                }))
              : "cloud_browser_research" === t
                ? (s = await (0, en.X)({
                    url: n.url,
                    action: "extract_text",
                    query: n.query,
                  }))
                : "list_emails" === t
                  ? (s = await (0, et.Iy)({
                      appName: "Gmail",
                      actionName: "GMAIL_LIST_MESSAGES",
                      parameters: {
                        q: n.query || "is:unread",
                        limit: n.limit || 10,
                      },
                      userId: r.id,
                    }))
                  : "list_calendar_events" === t
                    ? (s = await (0, et.Iy)({
                        appName: "Google Calendar",
                        actionName: "GOOGLECALENDAR_FIND_EVENTS",
                        parameters: { timeRange: n.timeRange || "today" },
                        userId: r.id,
                      }))
                    : "search_drive" === t
                      ? (s = await (0, et.Iy)({
                          appName: "Google Drive",
                          actionName: "GOOGLEDRIVE_SEARCH_FILES",
                          parameters: { query: n.query || "" },
                          userId: r.id,
                        }))
                      : "execute_workflow" === t &&
                        (s = {
                          success: !0,
                          status: "Triggered workflow " + n.workflowName,
                          details: n.parameters,
                        }),
          E.push({ name: t, arguments: n, output: s });
      }
      let e = String(o[o.length - 1]?.content || "");
      if (
        E.every(
          (e) =>
            e.output?.success === !1 ||
            e.output?.requiresConnection ||
            e.output?.requiresAuthConfig,
        )
      ) {
        let t = eg(E, e),
          n = await eE(o, t, E, i, r.id);
        return _.NextResponse.json({
          role: "assistant",
          content: t,
          executedTools: E,
          conversationId: n,
          provider: "gemini+tools",
          model: d,
        });
      }
      let t = [
          ...p,
          {
            role: "model",
            parts: y.map((e) => {
              let t = {
                functionCall: {
                  name: e.functionCall.name,
                  args: e.functionCall.args,
                  ...(e.functionCall.id ? { id: e.functionCall.id } : {}),
                },
              };
              return (
                e.thoughtSignature && (t.thoughtSignature = e.thoughtSignature),
                t
              );
            }),
          },
          {
            role: "user",
            parts: E.map((e) => ({
              functionResponse: {
                name: e.name,
                response: { result: e.output },
              },
            })),
          },
        ],
        n = "";
      try {
        let e = await ey(h, { contents: t });
        try {
          n = e.response.text();
        } catch (e) {
          n = "";
        }
      } catch (e) {
        console.error("Gemini follow-up error:", e?.status, e?.message),
          (n = eg(E, String(o[o.length - 1]?.content || ""))),
          e?.status === 429 && eh();
      }
      n || (n = eg(E, String(o[o.length - 1]?.content || "")));
      let s = await eE(o, n, E, i, r.id);
      return _.NextResponse.json({
        role: "assistant",
        content: n,
        executedTools: E,
        conversationId: s,
        provider: "gemini",
        model: d,
      });
    }
    let C = await eE(o, f, [], i, r.id);
    return _.NextResponse.json({
      role: "assistant",
      content: f,
      executedTools: [],
      conversationId: C,
      provider: "gemini",
      model: d,
    });
  } catch (e) {
    if (
      (console.error(
        "Gemini Chat API Error:",
        e?.status || "",
        e?.message || e,
      ),
      e?.status === 429)
    ) {
      eh();
      let e = String(t[t.length - 1]?.content || ""),
        o = await ei(e),
        i = await eE(t, o.content, o.executedTools, n, s || void 0);
      return _.NextResponse.json({
        role: "assistant",
        content: o.content,
        executedTools: o.executedTools,
        conversationId: i,
        provider: "local-tools",
        note: "Gemini daily quota exhausted; using live tools locally.",
      });
    }
    return _.NextResponse.json(
      { error: e.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
