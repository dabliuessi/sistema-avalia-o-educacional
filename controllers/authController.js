import { supabase } from '../supabaseClient.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';


dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;


export async function register(req, res) {
    const { name, email, role } = req.body;
    if (!name || !email || !role) return res.status(400).json({ message: 'Campos faltando' });
    if (!['aluno', 'professor'].includes(role)) return res.status(400).json({ message: 'Role inválido' });


    // create user record in supabase
    const { data, error } = await supabase
        .from('users')
        .insert([{ id: uuidv4(), name, email, role }])
        .select()
        .single();


    if (error) return res.status(400).json({ message: error.message });


    const token = jwt.sign({ id: data.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user: data, token });
}


export async function login(req, res) {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email é obrigatório' });


    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();


    if (error || !user) return res.status(404).json({ message: 'Usuário não encontrado' });


    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user, token });
}