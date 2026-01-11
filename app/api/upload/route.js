import { NextResponse } from 'next/server';
import { writeFile, unlink, access } from 'fs/promises';
import path from 'path';
import * as characterDB from '@/DB/characterDB';

// Upload d'une image pour une partie de personnage (skin, face, pants, shirt, hat)
export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const partKey = formData.get('partKey');

    if (!file) {
      return NextResponse.json({ message: 'No file uploaded.' }, { status: 400 });
    }

    if (!partKey || !['skin', 'hairs', 'eyes', 'mouth', 'shirts', 'pants'].includes(partKey)) {
      return NextResponse.json({ message: 'Invalid part key provided.' }, { status: 400 });
    }

    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: 'File size exceeds 5MB limit.' }, { status: 400 });
    }

    const fileType = file.type;
    if (fileType !== 'image/jpeg' && fileType !== 'image/png') {
      return NextResponse.json({ message: 'Only JPEG and PNG images are allowed.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = file.name.replace(/\s/g, '_');
    const uploadPath = path.join(process.cwd(), 'public', 'images', partKey, filename);

    await writeFile(uploadPath, buffer);

    const imageUrl = `/images/${partKey}/${filename}`;
    return NextResponse.json({ message: 'File uploaded successfully!', imageUrl });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ message: 'File upload failed.' }, { status: 500 });
  }
}

// Suppression d'une image uploadée + nettoyage de la référence en DB
export async function DELETE(req) {
  const { imageUrl, partKey } = await req.json();

  if (!imageUrl || !partKey) {
    return NextResponse.json({ message: 'Image URL and part key are required.' }, { status: 400 });
  }

  if (!imageUrl.startsWith(`/images/${partKey}/`)) {
    return NextResponse.json({ message: 'Invalid image URL for the given part key.' }, { status: 400 });
  }

  const filePath = path.join(process.cwd(), 'public', imageUrl);

  try {
    await access(filePath);
    await unlink(filePath);

    await characterDB.clearCharacterPartUrlAndIndex({ partKey, imageUrl });

    return NextResponse.json({ message: 'Image deleted successfully!' }, { status: 200 });
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.warn(`File not found at ${filePath}. Proceeding with DB update.`);
      await characterDB.clearCharacterPartUrlAndIndex({ partKey, imageUrl });
      return NextResponse.json({ message: 'Image not found, but DB reference cleared.' }, { status: 200 });
    }

    console.error('Error deleting image or updating DB:', error);
    return NextResponse.json({ message: 'Failed to delete image.' }, { status: 500 });
  }
}