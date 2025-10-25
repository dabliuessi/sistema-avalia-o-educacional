import express from 'express';
import { register, login } from '../controllers/authController.js';
import { createQuestionnaire, listQuestionnaires, getQuestionnaire } from '../controllers/questionnaireController.js';
import { submitResponse, getReport } from '../controllers/responseController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { generatePdfFromReport } from '../services/pdfService.js';
import { supabase } from '../supabaseClient.js';


const router = express.Router();


// auth
router.post('/auth/register', register);
router.post('/auth/login', login);


// questionnaires
router.post('/questionnaires', authenticate, requireRole('professor'), createQuestionnaire);
router.get('/questionnaires', authenticate, listQuestionnaires);
router.get('/questionnaires/:id', authenticate, getQuestionnaire);


// responses
router.post('/responses', authenticate, submitResponse);
router.get('/reports/:responseId', authenticate, getReport);


// download pdf report
router.get('/reports/:responseId/pdf', authenticate, async (req, res) => {
const { responseId } = req.params;
const { data: report, error } = await supabase.from('reports').select('*').eq('response_id', responseId).single();
if (error || !report) return res.status(404).json({ message: 'Relatório não encontrado' });


res.setHeader('Content-disposition', `attachment; filename=relatorio-${responseId}.pdf`);
res.setHeader('Content-type', 'application/pdf');
await generatePdfFromReport(report.content, res);
});


export default router;