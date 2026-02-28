import express, { Response } from 'express';
import prisma from '../db';
import { authenticateToken, AuthRequest } from '../middleware/jwtAuth';

const router = express.Router();

router.use(authenticateToken);

// CREATE
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { title, content } = req.body;
    const authorId = req.user?.userId;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (!authorId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const post = await prisma.post.create({
      data: { title, content, authorId },
    });

    res.status(201).json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// READ ALL
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const posts = await prisma.post.findMany({
      include: { author: { select: { id: true, username: true, email: true } } },
      orderBy: { id: 'desc' },
    });
    res.json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// READ ONE
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const idParam = req.params.id;
    if (Array.isArray(idParam)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    const id = parseInt(idParam, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }

    const post = await prisma.post.findUnique({
      where: { id },
      include: { author: { select: { id: true, username: true, email: true } } },
    });

    if (!post) return res.status(404).json({ error: 'Post not found' });

    res.json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// UPDATE
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const idParam = req.params.id;
    if (Array.isArray(idParam)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    const id = parseInt(idParam, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }

    const { title, content } = req.body;
    const userId = req.user?.userId;

    const existingPost = await prisma.post.findUnique({ where: { id } });
    if (!existingPost) return res.status(404).json({ error: 'Post not found' });
    if (existingPost.authorId !== userId) {
      return res.status(403).json({ error: 'You are not the owner' });
    }

    const updated = await prisma.post.update({
      where: { id },
      data: { title, content },
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const idParam = req.params.id;
    if (Array.isArray(idParam)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    const id = parseInt(idParam, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }

    const userId = req.user?.userId;

    const existingPost = await prisma.post.findUnique({ where: { id } });
    if (!existingPost) return res.status(404).json({ error: 'Post not found' });
    if (existingPost.authorId !== userId) {
      return res.status(403).json({ error: 'You are not the owner' });
    }

    await prisma.post.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;