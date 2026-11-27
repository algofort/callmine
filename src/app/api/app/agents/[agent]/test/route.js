import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { gateClient, handler } from '@/lib/guards';
import { systemPrompt, greeting } from '@/lib/services/agent-conversation';
import { defaultAiProvider } from '@/lib/services/ai';
import { acquireKey, releaseKey, synthesize } from '@/lib/services/elevenlabs';

// Preview budgets are per user, shared across agents. Expire idle entries.
const budgets = globalThis.__calloraPreviewBudgets ??= new Map();
export const POST = handler(async (request, { params }) => {
    const gate = await gateClient({ permission: 'agents.view', routeName: 'client.agents.test' });
    if (gate.response) return gate.response;
    const fail = (message, status = 422) => NextResponse.json({ message }, { status });
    if (Number(request.headers.get('content-length') || 0) > 12000) return fail('Request too large.', 413);
    const { agent: id } = await params;
    if (!/^\d+$/.test(id)) return fail('Agent unavailable.', 404);
    const agent = await prisma.agent.findFirst({ where: { id: BigInt(id), client_id: BigInt(gate.clientId), deleted_at: null }, include: { voices: true } });
    if (!agent) return fail('Agent unavailable.', 404);
    const input = await request.json().catch(() => null);
    if (!input || typeof input.message !== 'string' || !input.message.trim() || input.message.length > 500) return fail('Enter a message of up to 500 characters.');
    const now = Date.now();
    for (const [key, budget] of budgets) if (now - budget.started > 3600000) budgets.delete(key);
    const key = `${gate.clientId}:${gate.user.id}`;
    let budget = budgets.get(key);
    if (!budget || now - budget.started >= 600000) { budget = { started: now, turns: 0, busy: false, history: [] }; budgets.set(key, budget); }
    if (budget.busy) return fail('Wait for the current reply.', 429);
    if (budget.turns >= 5) return fail('Five test replies used. Try again after 10 minutes.', 429);
    budget.busy = true;
    budget.turns++;
    try {
        const provider = await defaultAiProvider();
        if (!provider) return fail('Ask your administrator to configure OpenAI.');
        if (input.reset === true || budget.agent !== id) { budget.history = []; budget.agent = id; }
        const prompt = `${await systemPrompt(agent)}\nKeep this browser test reply under 35 words.\n${budget.history.join('\n')}\nCaller: ${input.message.trim()}\nAgent:`;
        const result = await provider.complete(prompt, { model: ['gpt-4o-mini', 'gpt-4o'].includes(agent.llm_model) ? agent.llm_model : 'gpt-4o-mini', max_tokens: 90, temperature: Number(agent.temperature), timeout: 20 });
        const end = String(result.text).includes('[END_CALL]');
        const text = String(result.text || '').replaceAll('[END_CALL]', '').trim().slice(0, 500);
        if (!text) return fail('The provider returned an empty reply.');
        budget.history.push(`Caller: ${input.message.trim()}`, `Agent: ${text}`);
        let audio = null, warning = null;
        if (input.voice === true) {
            if (!agent.voices?.external_id) warning = 'Select an ElevenLabs voice in the agent settings to hear replies.';
            else {
                const voiceKey = await acquireKey();
                if (!voiceKey) warning = 'No available ElevenLabs voice slot. Check the key pool.';
                else try {
                    const bytes = await synthesize(text, agent.voices.external_id, voiceKey, { output_format: 'mp3_22050_32' });
                    if (bytes) audio = `data:audio/mpeg;base64,${bytes.toString('base64')}`;
                    else warning = 'Voice generation failed. The text reply is available.';
                } finally { await releaseKey(voiceKey); }
            }
        }
        return NextResponse.json({ text, audio, warning, end, tokens: result.tokens_used, remaining: 5 - budget.turns, greeting: greeting(agent) }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch { return fail('AI test failed. Check provider balance and model access, then retry.'); }
    finally { budget.busy = false; }
});
