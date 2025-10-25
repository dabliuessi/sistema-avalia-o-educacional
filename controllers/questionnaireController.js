import { supabase } from '../supabaseClient.js';
import { v4 as uuidv4 } from 'uuid';


export async function createQuestionnaire(req, res) {
    const { title, role, questions } = req.body; // questions = [{ text, type, options: [..] }, ...]
    if (!title || !role || !questions) return res.status(400).json({ message: 'Campos faltando' });


    try {
        const { data: questionnaire } = await supabase
            .from('questionnaires')
            .insert([{ id: uuidv4(), title, role, created_by: req.user.id }])
            .select()
            .single();


        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            const { data: question } = await supabase
                .from('questions')
                .insert([{ id: uuidv4(), questionnaire_id: questionnaire.id, text: q.text, type: q.type, position: i }])
                .select()
                .single();


            if (q.type === 'multiple' && q.options && q.options.length) {
                for (let j = 0; j < q.options.length; j++) {
                    await supabase.from('options').insert([{ id: uuidv4(), question_id: question.id, text: q.options[j], position: j }]);
                }
            }
        }


        res.json({ message: 'Questionário criado', questionnaire });
    } catch (err) {
        res.status(500).json({ message: 'Erro ao criar questionário', error: err.message });
    }
}


export async function listQuestionnaires(req, res) {
    // list questionnaires available for the user's role
    const role = req.user.role;
    const { data, error } = await supabase
        .from('questionnaires')
        .select('*')
        .eq('role', role);
    if (error) return res.status(500).json({ message: error.message });
    res.json(data);
}


export async function getQuestionnaire(req, res) {
    const { id } = req.params;
    const { data: q, error } = await supabase.from('questionnaires').select('*').eq('id', id).single();
    if (error || !q) return res.status(404).json({ message: 'Questionário não encontrado' });


    const { data: questions } = await supabase.from('questions').select('*').eq('questionnaire_id', id).order('position');
    // fetch options for each multiple question
    const withOptions = await Promise.all(questions.map(async (question) => {
        if (question.type === 'multiple') {
            const { data: options } = await supabase.from('options').select('*').eq('question_id', question.id).order('position');
            return { ...question, options };
        }
        return question;
    }));
    res.json({ ...q, questions: withOptions });
}
