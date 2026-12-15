import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { ...cors, 'Content-Type': 'application/json' } })
  try {
    const auth = req.headers.get('Authorization') || ''
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) return new Response(JSON.stringify({ error: 'Sign in required' }), { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } })
    const body = await req.json()
    const question = String(body.question || '').trim().slice(0, 1500)
    const grade = String(body.grade || 'learner').slice(0, 40)
    const board = String(body.board || '').slice(0, 40)
    if (!question) return new Response(JSON.stringify({ error: 'Please enter a question.' }), { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } })
    const prompt = `You are LearnSpace, a safe, encouraging educational tutor. Explain clearly at the learner's level. Do not request personal information. Grade/level: ${grade}. Board: ${board}. Question: ${question}`
    let answer = ''
    const geminiKey = Deno.env.get('GEMINI_API_KEY')
    if (geminiKey) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 700, temperature: 0.5 } }) })
      if (r.ok) { const j = await r.json(); answer = j.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '' }
    }
    const groqKey = Deno.env.get('GROQ_API_KEY')
    if (!answer && groqKey) {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: 'You are a safe, encouraging educational tutor. Do not request personal information.' }, { role: 'user', content: prompt }], max_tokens: 700 }) })
      if (r.ok) { const j = await r.json(); answer = j.choices?.[0]?.message?.content || '' }
    }
    if (!answer) return new Response(JSON.stringify({ error: 'AI is not configured or providers are unavailable. Add a Gemini or Groq API key as a Supabase secret.' }), { status: 503, headers: { ...cors, 'Content-Type': 'application/json' } })
    return new Response(JSON.stringify({ answer }), { headers: { ...cors, 'Content-Type': 'application/json' } })
  } catch (_e) { return new Response(JSON.stringify({ error: 'Unexpected server error.' }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }) }
})
