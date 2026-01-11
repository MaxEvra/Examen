import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import {
  getReadingProgress,
  createReadingProgress,
  updateReadingProgress,
  deleteReadingProgress
} from '@/DB/readingProgressDB';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key');

/**
 * GET /api/reading-progress/[bookId]
 * Récupère la progression de l'utilisateur pour un livre spécifique
 */
export async function GET(request, { params }) {
  try {
    const { bookId } = await params;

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

    // Récupérer la progression
    const progress = await getReadingProgress(userId, parseInt(bookId));

    return NextResponse.json({ progress });
  } catch (error) {
    console.error('Erreur GET /api/reading-progress/[bookId]:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/reading-progress/[bookId]
 * Créer une nouvelle progression pour un livre
 */
export async function POST(request, { params }) {
  try {
    const { bookId } = await params;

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

    // Lire le body
    const body = await request.json();
    const { currentNodeId } = body;

    // Vérifier si une progression existe déjà
    const existing = await getReadingProgress(userId, parseInt(bookId));
    if (existing) {
      return NextResponse.json(
        { error: 'Une progression existe déjà pour ce livre' },
        { status: 409 }
      );
    }

    // Créer la nouvelle progression
    const progress = await createReadingProgress(
      userId,
      parseInt(bookId),
      currentNodeId || 'start'
    );

    return NextResponse.json({ progress }, { status: 201 });
  } catch (error) {
    console.error('Erreur POST /api/reading-progress/[bookId]:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/reading-progress/[bookId]
 * Mettre à jour la progression pour un livre
 */
export async function PUT(request, { params }) {
  try {
    const { bookId } = await params;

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

    // Lire le body
    const body = await request.json();
    const {
      currentNodeId,
      sceneId,
      minigameId,
      choiceMade,
      minigameResult,
      timeSpent,
      isEndNode
    } = body;

    // Mettre à jour la progression
    const progress = await updateReadingProgress(userId, parseInt(bookId), {
      currentNodeId,
      sceneId,
      minigameId,
      choiceMade,
      minigameResult,
      timeSpent,
      isEndNode
    });

    return NextResponse.json({ progress });
  } catch (error) {
    console.error('Erreur PUT /api/reading-progress/[bookId]:', error);

    if (error.message === 'Progression not found') {
      return NextResponse.json(
        { error: 'Progression non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/reading-progress/[bookId]
 * Supprimer/réinitialiser la progression pour un livre
 */
export async function DELETE(request, { params }) {
  try {
    const { bookId } = await params;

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

    // Supprimer la progression
    const deletedProgress = await deleteReadingProgress(userId, parseInt(bookId));

    if (!deletedProgress) {
      return NextResponse.json(
        { error: 'Progression non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur DELETE /api/reading-progress/[bookId]:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
