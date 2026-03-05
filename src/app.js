const express = require('express');
const Handlebars = require('handlebars');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Simulated server-side state you DON'T want users to read ----
const serverState = {
  secrets: {
    apiKey: 'sk_live_EXAMPLE_123',
    featureFlags: { beta: true, darkMode: false },
  },
  internalNotes: 'Only for staff'
};

// ---- SAFE endpoint: trusted template + untrusted data (locals) ----
// Handlebars escapes {{ }} output by default.
app.get('/safe', (req, res) => {
  const name = req.query.name || 'world';
  const trustedTemplate = `<h1>Hello, {{user.name}}</h1>`;
  const tpl = Handlebars.compile(trustedTemplate); // trusted source
  const html = tpl({ user: { name } }); // untrusted data

  res.type('html').send(html);
});

// ---- UNSAFE endpoint: untrusted template source (SSTI) ----
// DANGER: Compiles attacker-controlled Handlebars template strings.
app.post('/render-unsafe', (req, res) => {
  const { template } = req.body; // <-- Attacker controls this string
  try {
    const tpl = Handlebars.compile(template); // Compiles untrusted source
    // Context includes some sensitive data the template author should not see
    const context = {
      user: { name: 'Alice' },
      secrets: serverState.secrets,                 // internal
      meta: { env: process.env.NODE_ENV || 'dev' }, // internal-ish
    };
    const html = tpl(context);
    res.type('html').send(html);
  } catch (e) {
    res.status(400).send('Template error: ' + e.message);
  }
});

// Root page with quick links
app.get('/', (_, res) => {
  res.type('html').send(`
    <h2>Demo</h2>
    <p>Safe: <a href="/safe?name=<script>alert(1)</script>">/safe?name=&lt;script&gt;...&lt;/script&gt;</a> (will be escaped)</p>
    <p>Unsafe: POST a Handlebars template to <code>/render-unsafe</code> (JSON: {"template": "..."})</p>
  `);
});

app.listen(3000, () => console.log('Listening on http://localhost:3000'));
