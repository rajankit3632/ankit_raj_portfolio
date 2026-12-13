import crypto from 'crypto';
import type { Request, Response } from 'express';
import { repository } from '../services/repository.ts';
import { contactFormSchema, formatZodError, sanitizePlainText } from '../utils/validation.ts';

export async function submitContactMessage(req: Request, res: Response): Promise<void> {
  try {
    const parsed = contactFormSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    // Silent anti-spam honeypot check: automated bots filling hidden field are discarded
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(201).json({
        success: true,
        id: 'accepted',
        message: 'Your message has been received and saved.',
      });
      return;
    }

    const rawIp = req.ip || req.socket.remoteAddress || 'unknown';
    const ipHash = crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 16);

    const saved = await repository.createContactMessage({
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email.toLowerCase(),
      subject: sanitizePlainText(parsed.data.subject),
      message: sanitizePlainText(parsed.data.message),
      ipHash,
    });

    res.status(201).json({
      success: true,
      id: saved.id,
      message: 'Your message has been received and saved.',
    });
  } catch (error) {
    console.error('[API] Contact submission failed:', error);
    res.status(500).json({ error: 'Failed to submit your message. Please try again later.' });
  }
}

export async function listContactMessages(_req: Request, res: Response): Promise<void> {
  try {
    const messages = await repository.listContactMessages();
    res.json({ messages });
  } catch (error) {
    console.error('[Admin] List messages failed:', error);
    res.status(500).json({ error: 'Failed to load messages.' });
  }
}

export async function markContactMessageRead(req: Request, res: Response): Promise<void> {
  try {
    const read = Boolean(req.body?.read);
    const updated = await repository.markMessageRead(String(req.params.id), read);
    if (!updated) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ message: updated });
  } catch (error) {
    console.error('[Admin] Update message failed:', error);
    res.status(500).json({ error: 'Failed to update message status.' });
  }
}

export async function deleteContactMessage(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await repository.deleteContactMessage(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[Admin] Delete message failed:', error);
    res.status(500).json({ error: 'Failed to delete message.' });
  }
}
