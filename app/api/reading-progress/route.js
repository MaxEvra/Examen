import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import {
  getAllUserProgress
} from '@/DB/readingProgressDB';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key');

/**
 * GET /api/reading-progress
 * Récupère toutes les progressions de l'utilisateur connecté
 */
export async function GET(request) {
  try {
    // Vérifier l'authentification
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');

    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const { payload } = await jwtVerify(sessionCookie.value, JWT_SECRET);
    const userId = payload.sub;

    // Récupérer toutes les progressions de l'utilisateur
    const progressList = await getAllUserProgress(userId);

    return NextResponse.json({ progressList });
  } catch (error) {
    console.error('Erreur GET /api/reading-progress:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
