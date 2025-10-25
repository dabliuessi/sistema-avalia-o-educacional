import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { supabase } from '../supabaseClient.js';


dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.error('Missing JWT_SECRET in .env');
    process.exit(1);
}


export async function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'Token não fornecido' });
    const parts = authHeader.split(' ');
    if (parts.length !== 2) return res.status(401).json({ message: 'Token inválido' });
    const token = parts[1];
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        // fetch user from supabase to ensure still exists
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', payload.id)
            .single();
        if (error || !user) return res.status(401).json({ message: 'Usuário não encontrado' });
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token inválido ou expirado' });
    }
}


export function requireRole(role) {
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ message: 'Não autenticado' });
        if (req.user.role !== role) return res.status(403).json({ message: 'Acesso negado' });
        next();
    };
}