import { supabase } from '../supabaseClient.js';
import fetch from 'node-fetch';
import dotenv from 'dotenv';


dotenv.config();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || null;


export async function generateReportForResponse(responseId) {
    // Fetch response, answers and related info from Supabase
    const { data: response } = await supabase.from('responses').select('*').eq('id', responseId).single();
    const { data: user } = await supabase.from('users').select('*').eq('id', response.user_id).single();
    const { data: questionnaire } = await supabase.from('questionnaires').select('*').eq('id', response.questionnaire_id).single();
    const { data: answers } = await supabase.from('answers').select('*').eq('response_id', responseId);


    // Build a prompt from answers
    let prompt = `Gere um relatório analítico e conciso sobre o aluno com base nas respostas abaixo. Incluir: resumo, pontos fortes, pontos a melhorar, recomendações práticas com exemplos. Formato: texto simples (português).\n\n`;
    prompt += `Aluno: ${user.name} (${user.email})\nQuestionário: ${questionnaire.title}\n\nRespostas:\n`;


    for (const a of answers) {
        if (a.open_text) {
            prompt += `- Pergunta ${a.question_id}: ${a.open_text}\n`;
        } else if (a.option_id) {
            // fetch option text
            const { data: option } = await supabase.from('options').select('*').eq('id', a.option_id).single();
            prompt += `- Pergunta ${a.question_id}: ${option?.text || a.option_id}\n`;
        }
    }


    // If GEMINI_API_KEY is present, call the Google Generative API (this is a placeholder - adapt to the real endpoint and request body)
    if (GEMINI_API_KEY) {
        // NOTE: you must adapt request to actual Google Generative API format and endpoint. This is pseudocode to be replaced.
        try {
            const res = await fetch('https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generateText?key=' + GEMINI_API_KEY, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: prompt,
                    temperature: 0.2,
                    maxOutputTokens: 800
                })
            });
            const json = await res.json();
            // The exact structure depends on the API — adjust as needed
            if (json?.candidates && json.candidates[0]) {
                return json.candidates[0].content || JSON.stringify(json);
            }
            return JSON.stringify(json);
        } catch (err) {
            console.error('Erro gerando com Gemini:', err.message);
            // fallback to a simple templated report
        }
    }


    // Fallback simple template if no API key or call failed
    let report = `Relatório para ${user.name} - ${questionnaire.title}\n\nResumo:\n`;
    report += `O aluno respondeu ao questionário fornecido.\n\nPontos fortes:\n- Identificação inicial baseada nas respostas.\n\nPontos a melhorar:\n- Sugestões gerais de melhoria.\n\nRecomendações:\n- Atividades práticas, exercícios e materiais recomendados.\n`;


    return report;
}