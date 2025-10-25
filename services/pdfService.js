import PDFDocument from 'pdfkit';
import { supabase } from '../supabaseClient.js';


export async function generatePdfFromReport(reportContent, resStream) {
    const doc = new PDFDocument();
    doc.pipe(resStream);


    doc.fontSize(20).text('Relatório de Avaliação', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(reportContent, { align: 'left' });


    doc.end();
}