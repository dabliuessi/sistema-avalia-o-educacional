import { supabase } from '../supabaseClient.js';
import { v4 as uuidv4 } from 'uuid';
import { generateReportForResponse } from '../services/aiService.js';


export async function submitResponse(req, res) {
    // body: { questionnaire_id, answers: [{ question_id, option_id?, open_text? }] }
    const { questionnaire_id, answers } = req.body;
    if (!questionnaire_id || !answers) return res.status(400).json({ message: 'Campos faltando' });


    try {
        const { data: response } = await supabase
            .from('responses')
            .insert([{ id: uuidv4(), questionnaire_id, user_id: req.user.id }])
            .select()
            .single();


        for (const ans of answers) {
            await supabase.from('answers').insert([{ id: uuidv4(), response_id: response.id, question_id: ans.question_id, option_id: ans.option_id || null, open_text: ans.open_text || null }]);
        }


        // generate AI report (this function will call Gemini or other LLM)
        const reportContent = await generateReportForResponse(response.id);


        // save report
        await supabase.from('reports').insert([{ id: uuidv4(), response_id: response.id, content: reportContent }]);


        res.json({ message: 'Resposta enviada', response_id: response.id, report: reportContent });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


export async function getReport(req, res) {
    const { responseId } = req.params;
    const { data: report, error } = await supabase.from('reports').select('*').eq('response_id', responseId).single();
    if (error || !report) return res.status(404).json({ message: 'Relatório não encontrado' });
    res.json(report);
}